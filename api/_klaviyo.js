// Sends events to Klaviyo. Every customer and Crew email is a Klaviyo flow triggered by one of these
// (the flows themselves are listed in docs/EMAILS.md):
//   Applied to Founding Crew   api/crew.js         -> "application received" to the applicant, alert to you
//   Joined Founding Crew       api/crew-admin.js   -> welcome email with their code, share link and dashboard
//   Founding Crew Not Now      api/crew-admin.js   -> a kind "not this round" email
//   Placed Order               api/order.js        -> order confirmation to the buyer, packing alert to you
//   Crew Code Used             api/order.js        -> "someone used your code" to the Crew member
// Needs KLAVIYO_PRIVATE_KEY with write access to Events and Profiles.

const REV = '2024-10-15';

const clean = (o) => Object.fromEntries(Object.entries(o || {}).filter(([, v]) => v !== undefined && v !== null && v !== ''));

// profile: { email } or { id }, plus optional first_name, last_name, properties.
export async function kEvent(key, { metric, profile, props, value, uniqueId, time }) {
  if (!key || !metric || !profile || (!profile.email && !profile.id)) return false;
  const { id, properties, ...who } = profile;
  const attrs = clean(who);
  if (properties && Object.keys(clean(properties)).length) attrs.properties = clean(properties);
  const body = {
    data: {
      type: 'event',
      attributes: clean({
        properties: clean(props),
        metric: { data: { type: 'metric', attributes: { name: metric } } },
        profile: { data: id ? { type: 'profile', id, attributes: attrs } : { type: 'profile', attributes: attrs } },
        value: typeof value === 'number' ? value : undefined,
        unique_id: uniqueId,
        time,
      }),
    },
  };
  const r = await fetch('https://a.klaviyo.com/api/events/', {
    method: 'POST',
    headers: {
      Authorization: `Klaviyo-API-Key ${key}`,
      accept: 'application/json',
      'content-type': 'application/json',
      revision: REV,
    },
    body: JSON.stringify(body),
  });
  if (!r.ok) console.error(`Klaviyo event "${metric}" failed:`, r.status, (await r.text().catch(() => '')).slice(0, 300));
  return r.ok;
}

export const firstName = (name) => String(name || '').trim().split(/\s+/)[0].slice(0, 40);
