// GET /api/promo?code=RAVE15
// Tells the site whether a discount code from a link is live, and what it's worth, so the site can
// show "RAVE15: 15% off, applied at checkout". The code itself is applied by /api/checkout.

import { cleanCode, findPromo, queryParam } from './_promo.js';
import { findCrew } from './_crew.js';
import { firstName } from './_klaviyo.js';
import { FOUNDING } from '../src/data/preorder.js';
import { CREW_OFF } from '../src/data/crew.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ valid: false });
  }
  const key = process.env.STRIPE_SECRET_KEY;
  const code = cleanCode(queryParam(req, 'code'));
  if (!key || !code) return res.status(200).json({ valid: false });
  res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=600');
  // Founding Crew codes and one-time gift codes work any time. Other codes are paused while the founding offer runs.
  const crew = await findCrew(code, key).catch(() => null);
  if (crew) return res.status(200).json({ valid: true, crew: true, code: crew.code, label: `$${CREW_OFF} off every roll from ${firstName(crew.name) || 'the Founding Crew'}`, from: firstName(crew.name) });
  const found = await findPromo(code, key).catch(() => null);
  const promo = found && (!FOUNDING || found.gift) ? found : null;
  if (!promo) return res.status(200).json({ valid: false });
  return res.status(200).json({ valid: true, code: promo.code, label: promo.label + (promo.gift ? ' (one-time gift)' : ''), gift: promo.gift });
}
