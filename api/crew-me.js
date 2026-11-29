// /me?c=CODE&t=TOKEN  (rewritten here from /me in vercel.json)
// An ambassador's own Founding Crew dashboard. The link is private to them: the token is signed (see dashToken in
// _crew.js), and they get it in their welcome email once you've approved them.
// Every visit reads Stripe fresh, so a sale shows up the moment the order is paid. It only ever shows their own
// sales, and never who bought: just the date, the rolls and what they earned.
// POST to the same link with paypal=... saves the PayPal email they want to be paid at (Stripe promo code metadata).

import { stripe, listCrew, listCrewOrders, ledger, dashOk } from './_crew.js';
import { CREW_OFF, CREW_RATE, FIRST_BONUS, BOOST_AT, BOOST_RATE, FREE_ROLL_AT, HOLD_AFTER_SHIP_DAYS, HOLD_DAYS, REPEAT_DAYS, cleanCrewCode } from '../src/data/crew.js';
import { SHIP_BY, SHIP_BY_FULL, PREORDER } from '../src/data/preorder.js';

const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const usd = (cents) => '$' + (cents % 100 ? (cents / 100).toFixed(2) : String(cents / 100));
const when = (t) => new Date(t).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'America/Los_Angeles' });
const cleanPaypal = (s) => {
  const v = String(s == null ? '' : s).trim().toLowerCase().slice(0, 120);
  return /^[^\s@<>"']+@[^\s@<>"']+\.[a-z]{2,}$/.test(v) ? v : '';
};

// Plain-language status for each sale. Never says anything about the buyer.
function statusOf(o) {
  if (o.status === 'earned') return { cls: 'ok', text: 'Cleared' };
  if (o.status === 'held') {
    const m = /Counts from (\d{4}-\d{2}-\d{2})/.exec(o.why || '');
    return { cls: 'wait', text: m ? 'Clears ' + when(Date.parse(m[1] + 'T12:00:00Z')) : 'Pending' };
  }
  if (/Refunded|Disputed/.test(o.why)) return { cls: 'void', text: 'Refunded, not counted' };
  if (/own order/.test(o.why)) return { cls: 'void', text: 'Your own order, not counted' };
  if (/Same buyer/.test(o.why)) return { cls: 'void', text: `Same buyer within ${REPEAT_DAYS} days` };
  return { cls: 'void', text: 'Not counted' };
}

const bar = (done, goal) => {
  const pct = Math.min(100, Math.round((done / goal) * 100));
  return `<div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="${goal}" aria-valuenow="${Math.min(done, goal)}"><i style="width:${pct}%"></i></div>`;
};

function page(c, origin, self, flash) {
  const first = (c.name || '').trim().split(/\s+/)[0] || 'there';
  const live = c.orders.filter((o) => o.status !== 'void');
  const sold = live.reduce((a, o) => a + o.rolls, 0);
  const total = c.earnedCents + c.heldCents;
  const ready = Math.max(0, c.owedCents);
  const share = `${origin}/?code=${encodeURIComponent(c.code)}`;
  const shareShort = share.replace(/^https?:\/\//, '');
  const message = `One pouch after a night out, then sleep. My code ${c.code} gets you $${CREW_OFF} off every Blue Hour roll: ${share}`;
  const paypalSet = !!c.paypalSet;

  const rows = c.orders.slice().reverse().map((o) => {
    const st = statusOf(o);
    return `<li class="${st.cls}"><div><b>${o.rolls} roll${o.rolls > 1 ? 's' : ''}</b><small>${when(o.at)}</small></div>
      <div class="r"><b>${o.status === 'void' ? '$0' : '+' + usd(o.commissionCents)}</b><small>${esc(st.text)}${o.bonus && o.status !== 'void' ? `, includes $${FIRST_BONUS} first-sale bonus` : ''}</small></div></li>`;
  }).join('');

  const freeLine = c.freeRoll === 'sent' ? 'Your free roll is on its way.'
    : c.freeRoll === 'due' ? "You've earned it. We'll be in touch to send it."
    : sold >= FREE_ROLL_AT ? 'Unlocked once those sales clear.'
    : `${FREE_ROLL_AT - sold} more roll${FREE_ROLL_AT - sold === 1 ? '' : 's'} to go.`;
  const boostLine = sold >= BOOST_AT ? `You're on $${BOOST_RATE} a roll once those clear.` : `${BOOST_AT - sold} more roll${BOOST_AT - sold === 1 ? '' : 's'} to go.`;
  const holdDays = PREORDER ? `${HOLD_AFTER_SHIP_DAYS} days after the rolls ship (by ${SHIP_BY})` : `${HOLD_DAYS} days after the order`;

  const heroSub = total
    ? `<b>${usd(ready)}</b> is ready for your next payout and <b>${usd(c.heldCents)}</b> clears soon.`
    : `Share your link. Every roll your friends buy earns you <b>$${CREW_RATE}</b>, and your first one pays <b>$${CREW_RATE + FIRST_BONUS}</b>.`;

  const steps = [
    { done: paypalSet, id: 'paypal', t: 'Add your PayPal', s: 'So we know where to send your money.' },
    { done: sold > 0, id: 'share', t: 'Share your link', s: 'Send it to the people you go out with.' },
    { done: sold > 0, id: 'sale', t: 'Get your first sale', s: `It pays $${CREW_RATE + FIRST_BONUS}.` },
  ];
  const allDone = steps.every((s) => s.done);
  const checklist = allDone ? '' : `<section class="card">
    <h2>Get set up</h2>
    <ol class="steps">${steps.map((s, i) => `<li data-step="${s.id}" class="${s.done ? 'done' : ''}"><span class="dot">${s.done ? '&#10003;' : i + 1}</span><div><b>${s.t}</b><small>${s.s}</small></div></li>`).join('')}</ol>
  </section>`;

  const paypalCard = `<section class="card" id="paypal">
    <h2>Get paid</h2>
    ${flash === 'saved' ? '<p class="note ok">Saved. Payouts go to this PayPal.</p>' : flash === 'bad' ? '<p class="note bad">That doesn\'t look like an email address. Try again.</p>' : flash === 'fail' ? '<p class="note bad">Couldn\'t save just now. Try again in a minute.</p>' : ''}
    <div class="pp-saved" ${paypalSet ? '' : 'hidden'}>
      <p class="big2">PayPal</p><p class="pp-email">${esc(c.paypal)}</p>
      <button type="button" class="ghost" data-edit>Change</button>
    </div>
    <form method="post" action="${esc(self)}" class="pp-form" ${paypalSet ? 'hidden' : ''}>
      <label for="pp">The email on your PayPal account</label>
      <div class="row"><input id="pp" name="paypal" type="email" inputmode="email" autocomplete="email" required placeholder="you@email.com" value="${esc(paypalSet ? c.paypal : '')}"><button type="submit">Save</button></div>
      <p class="hint">We pay at the start of each month, once a sale has cleared.</p>
    </form>
  </section>`;

  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="robots" content="noindex,nofollow"><meta name="referrer" content="no-referrer"><meta name="theme-color" content="#0B1F9E">
<title>Your Founding Crew dashboard | Blue Hour</title><link rel="icon" href="/favicon.png">
<style>
@font-face{font-family:Poppins;font-weight:400;font-display:swap;src:url(/fonts/poppins-400.woff2) format('woff2')}
@font-face{font-family:Poppins;font-weight:600;font-display:swap;src:url(/fonts/poppins-600.woff2) format('woff2')}
@font-face{font-family:Poppins;font-weight:800;font-display:swap;src:url(/fonts/poppins-800.woff2) format('woff2')}
@font-face{font-family:Poppins;font-weight:800;font-style:italic;font-display:swap;src:url(/fonts/poppins-800-italic.woff2) format('woff2')}
:root{--deep:#0B1F9E;--cobalt:#1436D8;--dawn:#62B8FF;--pale:#A9D8FF;--first:#D7F0FF;--ink:#141A3C;--mist:#F2F8FF;--soft:#4B5272;--line:#D9E2F2;--green:#0B7A3B;--red:#A3122E}
*{box-sizing:border-box}html{-webkit-text-size-adjust:100%}[hidden]{display:none!important}
body{margin:0;font:400 16px/1.5 Poppins,-apple-system,Arial,sans-serif;color:var(--ink);background:var(--mist)}
.sky{background:linear-gradient(180deg,#081673 0%,var(--deep) 38%,var(--cobalt) 78%,#2A74FF 100%);color:#fff;padding:max(22px,env(safe-area-inset-top)) 22px 64px}
.top{display:flex;justify-content:space-between;align-items:center;max-width:620px;margin:0 auto}
.top img{height:22px;width:auto}.tag{font-size:13px;font-weight:600;color:var(--pale)}
.hero{max-width:620px;margin:34px auto 0}
.hi{margin:0;font-weight:600;font-size:18px;color:var(--pale)}
.big{margin:4px 0 0;font-weight:800;font-style:italic;font-size:clamp(76px,24vw,128px);line-height:.9;letter-spacing:-.06em;color:#fff}
.big span{font-size:.5em;vertical-align:.62em;margin-right:.04em;font-style:normal;color:var(--dawn)}
.sub{margin:12px 0 0;font-size:15px;color:#E6F3FF;max-width:30em}.sub b{color:#fff;font-weight:600}
main{max-width:620px;margin:-38px auto 0;padding:0 16px max(40px,env(safe-area-inset-bottom));display:grid;grid-template-columns:minmax(0,1fr);gap:14px}
.card{background:#fff;border-radius:22px;padding:20px;box-shadow:0 10px 30px rgba(11,31,158,.10)}
h2{margin:0 0 14px;font-weight:600;font-size:15px;color:var(--soft)}
button{font:600 15px Poppins,Arial,sans-serif;border:0;border-radius:12px;background:var(--ink);color:#fff;padding:12px 16px;cursor:pointer;min-height:46px}
button.blue{background:var(--cobalt)}button.ghost{background:var(--mist);color:var(--ink)}
button:focus-visible,input:focus-visible,summary:focus-visible{outline:3px solid var(--dawn);outline-offset:2px}
.steps{list-style:none;margin:0;padding:0;display:grid;gap:12px}
.steps li{display:flex;gap:12px;align-items:center}
.steps .dot{flex:none;width:32px;height:32px;border-radius:50%;display:grid;place-items:center;font-weight:800;font-size:14px;background:var(--first);color:var(--cobalt)}
.steps li.done .dot{background:var(--green);color:#fff}
.steps li.done b{text-decoration:line-through;color:var(--soft);font-weight:400}
.steps b{display:block;font-weight:600}.steps small{display:block;font-size:13.5px;color:var(--soft)}
.code strong{display:block;font-weight:800;font-size:44px;letter-spacing:.02em;line-height:1;color:var(--cobalt)}
.code p{margin:6px 0 0;font-size:14.5px;color:var(--soft)}
.btns{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:16px}
.link{margin-top:10px;font-size:13.5px;color:var(--soft);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.msg{margin-top:16px;background:var(--mist);border-radius:14px;padding:14px}
.msg p{margin:0 0 10px;font-size:14.5px}.msg small{display:block;font-size:12.5px;color:var(--soft);margin-bottom:6px;font-weight:600}
.big2{margin:0;font-size:13px;color:var(--soft);font-weight:600}.pp-email{margin:2px 0 12px;font-weight:600;font-size:17px;word-break:break-all}
label{display:block;font-size:14px;font-weight:600;margin-bottom:8px}
.row{display:flex;gap:8px}.row input{flex:1;min-width:0}
input{font:400 16px Poppins,Arial,sans-serif;border:1.5px solid var(--line);border-radius:12px;padding:11px 14px;min-height:46px;color:var(--ink);background:#fff}
.hint{margin:8px 0 0;font-size:13.5px;color:var(--soft)}
.note{margin:0 0 12px;border-radius:12px;padding:10px 14px;font-size:14px;font-weight:600}.note.ok{background:#E3F6EA;color:var(--green)}.note.bad{background:#FFE1E6;color:var(--red)}
.nums{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
.nums div{background:#fff;border-radius:16px;padding:14px 12px;box-shadow:0 6px 18px rgba(11,31,158,.07)}
.nums b{display:block;font-weight:800;font-size:24px;letter-spacing:-.03em;line-height:1.1}.nums small{font-size:12.5px;color:var(--soft)}
.goal+.goal{margin-top:16px}
.goal p{margin:0;display:flex;justify-content:space-between;gap:10px;font-size:15px}.goal p b{font-weight:600}.goal p span{color:var(--soft);font-size:14px}
.goal em{display:block;font-style:normal;font-size:13.5px;color:var(--soft);margin-top:6px}
.bar{height:10px;border-radius:99px;background:var(--first);margin-top:8px;overflow:hidden}
.bar i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,var(--cobalt),var(--dawn))}
.sales{list-style:none;margin:0;padding:0}
.sales li{display:flex;justify-content:space-between;gap:12px;padding:12px 0;border-top:1px solid var(--line)}
.sales li:first-child{border-top:0;padding-top:2px}
.sales b{display:block;font-weight:600}.sales small{display:block;font-size:13px;color:var(--soft)}
.sales .r{text-align:right}.sales li.ok .r b{color:var(--green)}.sales li.wait .r b{color:var(--cobalt)}.sales li.void b{color:#8A90AD;font-weight:400}
.key{display:flex;flex-wrap:wrap;gap:6px 14px;margin:14px 0 0;font-size:12.5px;color:var(--soft)}
.key i{display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:5px;vertical-align:0}
.empty{margin:0;color:var(--soft);font-size:15px}
.calc output{display:block;font-weight:800;font-size:40px;letter-spacing:-.03em;line-height:1;color:var(--cobalt)}
.calc p{margin:0 0 4px;font-size:15px}.calc small{display:block;font-size:13.5px;color:var(--soft);margin-top:6px}
input[type=range]{width:100%;margin:18px 0 6px;padding:0;border:0;min-height:30px;accent-color:var(--cobalt)}
details{border-top:1px solid var(--line);padding:12px 0}details:first-of-type{border-top:0;padding-top:0}
summary{cursor:pointer;font-weight:600;font-size:15px;list-style:none;display:flex;justify-content:space-between;gap:10px}
summary::-webkit-details-marker{display:none}summary::after{content:'+';color:var(--cobalt);font-weight:800}details[open] summary::after{content:'\\2013'}
details p{margin:8px 0 0;font-size:14.5px;color:var(--soft)}details a{color:var(--cobalt)}
.paused{background:#FFE1E6;color:#7A0E23;border-radius:16px;padding:14px 16px;font-weight:600;font-size:15px;margin:0}
.stamp{text-align:center;font-size:13px;color:var(--soft);margin:4px 0 0}
.toast{position:fixed;left:50%;bottom:max(20px,env(safe-area-inset-bottom));transform:translate(-50%,120px);background:var(--ink);color:#fff;border-radius:12px;padding:12px 18px;font-weight:600;font-size:14.5px;transition:transform .25s,opacity .25s;z-index:9;opacity:0;pointer-events:none}
.toast.on{transform:translate(-50%,0);opacity:1}
@media (max-width:380px){.nums{grid-template-columns:1fr 1fr}.nums div:last-child{grid-column:span 2}}
@media (prefers-reduced-motion:no-preference){.bar i{animation:grow 1.1s cubic-bezier(.19,1,.22,1) both}@keyframes grow{from{width:0}}}
</style></head><body>
<header class="sky">
  <div class="top"><img src="/images/logo-white.webp" alt="Blue Hour"><span class="tag">Founding Crew</span></div>
  <div class="hero">
    <p class="hi">Hey ${esc(first)}, you've earned</p>
    <p class="big"><span>$</span>${esc(total % 100 ? (total / 100).toFixed(2) : String(total / 100))}</p>
    <p class="sub">${heroSub}</p>
  </div>
</header>
<main>
  ${c.active ? '' : '<p class="paused">Your code is paused right now, so it won\'t work at checkout. Email us if you think that\'s a mistake.</p>'}
  ${checklist}
  <section class="card code">
    <h2>Your code</h2>
    <strong>${esc(c.code)}</strong>
    <p>Friends get $${CREW_OFF} off every roll. Your link saves the code for them, so they don't type anything.</p>
    <div class="btns"><button type="button" class="blue" data-share>Share</button><button type="button" data-copy="${esc(share)}" data-done="Link copied">Copy link</button></div>
    <p class="link">${esc(shareShort)}</p>
    <div class="msg"><small>A message you can send</small><p>${esc(message)}</p><button type="button" class="ghost" data-copy="${esc(message)}" data-done="Message copied">Copy message</button></div>
  </section>
  ${paypalCard}
  <section class="nums" aria-label="Your numbers">
    <div><b>${sold}</b><small>Rolls sold</small></div>
    <div><b>${usd(ready)}</b><small>Next payout</small></div>
    <div><b>${usd(c.paidCents)}</b><small>Paid to you</small></div>
  </section>
  <section class="card">
    <h2>Your sales</h2>
    ${rows ? `<ul class="sales">${rows}</ul><p class="key"><span><i style="background:var(--green)"></i>Cleared: in your next payout</span><span><i style="background:var(--cobalt)"></i>Waiting to clear</span><span><i style="background:#8A90AD"></i>Not counted</span></p>` : `<p class="empty">No sales yet. When a friend orders with your code, it shows up here straight away.</p>`}
  </section>
  <section class="card">
    <h2>What you're working toward</h2>
    <div class="goal"><p><b>A free roll for you</b><span>${Math.min(sold, FREE_ROLL_AT)} of ${FREE_ROLL_AT}</span></p>${bar(sold, FREE_ROLL_AT)}<em>${esc(freeLine)}</em></div>
    <div class="goal"><p><b>$${BOOST_RATE} a roll</b><span>${Math.min(sold, BOOST_AT)} of ${BOOST_AT}</span></p>${bar(sold, BOOST_AT)}<em>${esc(boostLine)} Every roll after ${BOOST_AT} pays $${BOOST_RATE}.</em></div>
  </section>
  <section class="card calc">
    <h2>What could you earn?</h2>
    <p>If your friends buy <b data-n>10</b> rolls, you earn</p>
    <output data-out>$110</output>
    <input type="range" min="1" max="40" value="10" data-range aria-label="Number of rolls">
    <small data-extra>Plus a free roll for you.</small>
  </section>
  <section class="card">
    <h2>Questions</h2>
    <details><summary>When do I get paid?</summary><p>A sale clears ${esc(holdDays)}. That wait is for refunds, so a cancelled order never comes out of your pay. Once it clears, we send it by PayPal at the start of the next month.</p></details>
    <details><summary>What doesn't count?</summary><p>Your own orders, refunded orders, and the same buyer again within ${REPEAT_DAYS} days. Everything else with your code counts.</p></details>
    <details><summary>How should I post about it?</summary><p>Say #ad or "my code" so people know you earn from it. Talk about your routine and your nights, not about curing or fixing anything. Keep it to adults, 21+.</p></details>
    <details><summary>Something looks wrong</summary><p>Email <a href="mailto:hello@bluehournights.com">hello@bluehournights.com</a> and we'll sort it out. Keep this page's link to yourself: it's private to you.</p></details>
  </section>
  <p class="stamp">Updated ${new Date().toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: 'America/Los_Angeles' })} Pacific. Refresh to see new sales.</p>
</main>
<div class="toast" role="status" aria-live="polite"></div>
<script>
(function(){
  var toast=document.querySelector('.toast'),tt;
  function say(t){toast.textContent=t;toast.classList.add('on');clearTimeout(tt);tt=setTimeout(function(){toast.classList.remove('on')},1800)}
  function shared(){try{localStorage.setItem('bh-shared-${esc(c.code)}','1')}catch(e){}var s=document.querySelector('[data-step=share]');if(s&&!s.classList.contains('done')){s.classList.add('done');s.querySelector('.dot').innerHTML='&#10003;'}}
  try{if(localStorage.getItem('bh-shared-${esc(c.code)}'))shared()}catch(e){}
  function copy(t,done){if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(t).then(function(){say(done);shared()},function(){prompt('Copy this',t)})}else{prompt('Copy this',t)}}
  document.querySelectorAll('[data-copy]').forEach(function(b){b.addEventListener('click',function(){copy(b.getAttribute('data-copy'),b.getAttribute('data-done')||'Copied')})});
  var sb=document.querySelector('[data-share]'),msg=${JSON.stringify(message).replace(/</g, '\\u003c')},url=${JSON.stringify(share).replace(/</g, '\\u003c')};
  sb.addEventListener('click',function(){if(navigator.share){navigator.share({text:msg}).then(shared,function(){})}else{copy(msg,'Message copied')}});
  var ed=document.querySelector('[data-edit]');if(ed)ed.addEventListener('click',function(){document.querySelector('.pp-saved').hidden=true;var f=document.querySelector('.pp-form');f.hidden=false;f.querySelector('input').focus()});
  var r=document.querySelector('[data-range]'),out=document.querySelector('[data-out]'),n=document.querySelector('[data-n]'),ex=document.querySelector('[data-extra]');
  function earn(k){return (k?${FIRST_BONUS}:0)+Math.min(k,${BOOST_AT})*${CREW_RATE}+Math.max(0,k-${BOOST_AT})*${BOOST_RATE}}
  function upd(){var k=+r.value;n.textContent=k;out.textContent='$'+earn(k);ex.textContent=k>=${FREE_ROLL_AT}?'Plus a free roll for you.'+(k>${BOOST_AT}?' Rolls after ${BOOST_AT} pay $${BOOST_RATE} each.':''):(${FREE_ROLL_AT}-k)+' more and you get a free roll too.'}
  r.addEventListener('input',upd);upd();
  if(location.search.indexOf('saved=')>-1&&history.replaceState){history.replaceState(null,'',location.pathname+location.search.replace(/&saved=[a-z]+/,''))}
})();
</script>
</body></html>`;
}

const notFound = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>Link not found | Blue Hour</title><style>@font-face{font-family:Poppins;font-weight:800;src:url(/fonts/poppins-800.woff2) format('woff2')}body{margin:0;min-height:100vh;display:grid;place-items:center;font:400 16px/1.5 Poppins,Arial,sans-serif;background:linear-gradient(180deg,#0B1F9E,#1436D8);color:#fff;padding:24px;text-align:center}h1{font-weight:800;font-size:32px;margin:0 0 8px}a{color:#A9D8FF}</style></head>
<body><div><h1>This link doesn't work</h1><p>Use the dashboard link we sent you, or email <a href="mailto:hello@bluehournights.com">hello@bluehournights.com</a> for a new one.</p></div></body></html>`;

function readForm(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') {
    try { return JSON.parse(req.body); } catch (e) { return Object.fromEntries(new URLSearchParams(req.body)); }
  }
  return {};
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'private, no-store');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  const q = req.query || {};
  const code = cleanCrewCode(q.c);
  if (!code || !dashOk(code, q.t)) return res.status(404).send(notFound);
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) return res.status(503).send(notFound);
  const self = `/me?c=${encodeURIComponent(code)}&t=${encodeURIComponent(String(q.t))}`;
  try {
    const crews = await listCrew(key);
    const mine = crews.filter((c) => c.code === code);
    if (!mine.length) return res.status(404).send(notFound);

    if (req.method === 'POST') {
      const paypal = cleanPaypal(readForm(req).paypal);
      if (!paypal) { res.setHeader('Location', self + '&saved=bad#paypal'); return res.status(303).end(); }
      const r = await stripe(key, 'promotion_codes/' + mine[0].id, { method: 'POST', params: new URLSearchParams({ 'metadata[paypal]': paypal, 'metadata[paypal_set]': '1' }) });
      if (!r.ok) console.error('Saving PayPal failed:', r.status, r.d && r.d.error && r.d.error.message);
      res.setHeader('Location', self + (r.ok ? '&saved=saved' : '&saved=fail') + '#paypal');
      return res.status(303).end();
    }

    const orders = await listCrewOrders(key);
    const [row] = ledger(mine, orders, { shipByFull: SHIP_BY_FULL });
    const proto = (req.headers['x-forwarded-proto'] || 'https').split(',')[0];
    const origin = `${proto}://${req.headers['x-forwarded-host'] || req.headers.host}`;
    const flash = ['saved', 'bad', 'fail'].includes(q.saved) ? q.saved : '';
    return res.status(200).send(page(row, origin, self, flash));
  } catch (e) {
    console.error('Crew dashboard failed:', e);
    return res.status(502).send(notFound.replace("This link doesn't work", 'Back in a minute').replace(/Use the dashboard.*?new one\./, 'We couldn\'t load your numbers just now. Refresh in a minute.'));
  }
}

export { page };
