// POST /api/order  { session_id }   called from the thank-you page
// GET  /api/order                    the daily catch-up (vercel.json cron): any paid order from the last 3 days
//                                    that hasn't reached Klaviyo yet is sent now, in case a buyer closed the tab
//                                    before the thank-you page loaded.
//
// For each paid order, once (the payment is marked klaviyo_sent afterwards):
// - "Placed Order" on the buyer's profile: drives the order confirmation email and the packing alert to you
//   (everything OK Capsule needs: name, address, each pouch and how many rolls)
// - "Crew Code Used" on the Crew member's profile when their code was used: drives "someone used your code"
// The order is always looked up in Stripe here, so nothing the browser sends is trusted.
// Needs STRIPE_SECRET_KEY and KLAVIYO_PRIVATE_KEY.

import { kEvent, kAlert, firstName } from './_klaviyo.js';
import { findCrew, dashPath } from './_crew.js';
import { foundingNumber } from './_founding.js';
import { DELIVERY, FOUNDING } from '../src/data/preorder.js';
import { CREW_RATE, HOLD_DAYS } from '../src/data/crew.js';

const ORIGIN = 'https://www.bluehournights.com';

async function stripe(key, path, form) {
  const r = await fetch('https://api.stripe.com/v1/' + path, {
    method: form ? 'POST' : 'GET',
    headers: { Authorization: `Bearer ${key}`, ...(form ? { 'Content-Type': 'application/x-www-form-urlencoded' } : {}) },
    body: form || undefined,
  });
  return { ok: r.ok, data: await r.json().catch(() => ({})) };
}

function readBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') { try { return JSON.parse(req.body); } catch (e) { return {}; } }
  return {};
}

const money = (cents) => '$' + (cents / 100).toFixed(2);

// Everything the emails need, from a paid Checkout session (payment_intent expanded).
export function orderFacts(s) {
  const m = s.metadata || {};
  const pi = s.payment_intent && typeof s.payment_intent === 'object' ? s.payment_intent : {};
  const ship = (s.collected_information && s.collected_information.shipping_details) || s.shipping_details || {};
  const a = ship.address || {};
  const cd = s.customer_details || {};
  const pouches = Object.keys(m).filter((k) => /^pouch_\d+$/.test(k)).sort().map((k) => m[k]);
  const rolls = Math.max(1, parseInt(m.rolls, 10) || 1);
  const address = [a.line1, a.line2, [a.city, a.state, a.postal_code].filter(Boolean).join(' '), a.country].filter(Boolean);
  const ref = 'BH-' + String(pi.id || s.id).slice(-8).toUpperCase();
  const pack = [
    `Order ${ref} (${new Date((s.created || 0) * 1000).toISOString().slice(0, 10)})`,
    `Ship to: ${ship.name || cd.name || ''}`,
    ...address.map((l) => '  ' + l),
    cd.phone ? `Phone: ${cd.phone}` : '',
    `Email: ${cd.email || ''}`,
    'Pack:',
    ...pouches.map((p) => '  ' + p),
  ].filter(Boolean).join('\n');
  return {
    ref,
    email: (cd.email || '').toLowerCase(),
    name: ship.name || cd.name || '',
    first: firstName(cd.name || ship.name),
    rolls,
    total: (s.amount_total || 0) / 100,
    totalText: money(s.amount_total || 0),
    discountText: s.total_details && s.total_details.amount_discount ? money(s.total_details.amount_discount) : '',
    priceEach: m.price_each ? '$' + m.price_each : '',
    pouches,
    pouchesText: pouches.join('\n'),
    founding: m.founding === 'yes' || m.preorder === 'yes',
    crewCode: m.crew_code || '',
    ship: { name: ship.name || '', line1: a.line1 || '', line2: a.line2 || '', city: a.city || '', state: a.state || '', zip: a.postal_code || '', country: a.country || '' },
    shipText: [ship.name, ...address].filter(Boolean).join(', '),
    pack,
    piId: pi.id || '',
    sent: !!(pi.metadata && pi.metadata.klaviyo_sent),
    paid: s.payment_status === 'paid',
    sessionId: s.id,
    created: new Date((s.created || 0) * 1000).toISOString(),
    source: m.source_last || '',
  };
}

async function sendOrder(skey, kkey, s) {
  const o = orderFacts(s);
  if (!o.paid || !o.piId || !o.email) return 'unpaid';
  if (o.sent) return 'already_sent';
  const number = o.founding ? await foundingNumber(skey, o.sessionId).catch(() => null) : null;
  const crew = o.crewCode ? await findCrew(o.crewCode, skey).catch(() => null) : null;

  const ok = await kEvent(kkey, {
    metric: 'Placed Order',
    uniqueId: o.sessionId,
    time: o.created,
    value: o.total,
    profile: {
      email: o.email,
      first_name: o.first || undefined,
      properties: { last_order_ref: o.ref, last_order_at: o.created, customer: true, ...(o.crewCode ? { referred_by_code: o.crewCode } : {}) },
    },
    props: {
      OrderId: o.ref,
      order_ref: o.ref,
      rolls: o.rolls,
      nights: o.rolls * 30,
      total: o.totalText,
      price_each: o.priceEach,
      discount: o.discountText,
      pouches: o.pouches,
      pouches_text: o.pouchesText,
      founding_number: number ? '#' + String(number).padStart(3, '0') : '',
      founding: o.founding,
      crew_code: o.crewCode,
      crew_first_name: crew ? firstName(crew.name) : '',
      delivery: DELIVERY,
      ship_name: o.ship.name,
      ship_line1: o.ship.line1,
      ship_line2: o.ship.line2,
      ship_city: o.ship.city,
      ship_state: o.ship.state,
      ship_zip: o.ship.zip,
      ship_country: o.ship.country,
      ship_text: o.shipText,
      pack_for_ok_capsule: o.pack,
      stripe_url: `https://dashboard.stripe.com/payments/${o.piId}`,
      source: o.source,
      reorder_url: `${ORIGIN}/build`,
      crew_url: `${ORIGIN}/crew`,
    },
  });
  if (!ok) return 'klaviyo_error';

  await kAlert(kkey, 'BH Alert New Order', {
    order_ref: o.ref, rolls: o.rolls, total: o.totalText, customer_email: o.email, customer_name: o.ship.name || o.first,
    founding_number: number ? '#' + String(number).padStart(3, '0') : '', crew_code: o.crewCode,
    pouches: o.pouches, ship_text: o.shipText, pack_for_ok_capsule: o.pack,
    stripe_url: `https://dashboard.stripe.com/payments/${o.piId}`,
  }, o.sessionId + '-alert');

  if (crew && crew.email) {
    await kEvent(kkey, {
      metric: 'Crew Code Used',
      uniqueId: o.sessionId + '-crew',
      time: o.created,
      profile: { email: crew.email, first_name: firstName(crew.name) || undefined },
      props: {
        code: crew.code,
        rolls: o.rolls,
        buyer_first_name: o.first,
        commission_estimate: '$' + o.rolls * CREW_RATE,
        hold_days: HOLD_DAYS,
        dashboard_url: ORIGIN + dashPath(crew.code),
        founding: FOUNDING,
      },
    }).catch(() => false);
  }

  await stripe(skey, `payment_intents/${o.piId}`, new URLSearchParams({ 'metadata[klaviyo_sent]': new Date().toISOString() }));
  return 'sent';
}

export default async function handler(req, res) {
  const skey = process.env.STRIPE_SECRET_KEY;
  const kkey = process.env.KLAVIYO_PRIVATE_KEY;
  if (!skey || !kkey) return res.status(503).json({ error: 'not_configured' });

  try {
    if (req.method === 'POST') {
      const id = readBody(req).session_id;
      if (typeof id !== 'string' || !/^cs_[A-Za-z0-9_]{10,250}$/.test(id)) return res.status(400).json({ error: 'bad_session' });
      const s = await stripe(skey, `checkout/sessions/${id}?expand[]=payment_intent`);
      if (!s.ok) return res.status(404).json({ error: 'not_found' });
      return res.status(200).json({ result: await sendOrder(skey, kkey, s.data) });
    }
    if (req.method === 'GET') {
      // Catch-up. Safe to run any time: orders already sent are skipped.
      const since = Math.floor(Date.now() / 1000) - 3 * 86400;
      const q = new URLSearchParams({ limit: '100', status: 'complete', 'created[gte]': String(since) });
      q.append('expand[]', 'data.payment_intent');
      const list = await stripe(skey, 'checkout/sessions?' + q);
      if (!list.ok) return res.status(502).json({ error: 'stripe_error' });
      const results = {};
      for (const s of list.data.data || []) {
        const r = await sendOrder(skey, kkey, s);
        results[r] = (results[r] || 0) + 1;
      }
      return res.status(200).json({ results });
    }
    res.setHeader('Allow', 'GET, POST');
    return res.status(405).json({ error: 'method_not_allowed' });
  } catch (e) {
    console.error('Order to Klaviyo failed:', e);
    return res.status(502).json({ error: 'unreachable' });
  }
}
