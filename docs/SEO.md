# SEO plan

How Blue Hour gets found by "blue hour people" on Google: party people (clubs, raves, festivals, concerts) and
overnight workers (nurses, bartenders, security, warehouse, hospitality). Last updated 29 Nov 2026.

Every post and page still follows docs/CLAIMS.md. SEO never overrides it.

## The two problems to solve

**1. "Blue Hour" on its own belongs to photographers.** Searching "blue hour" or even site:bluehournights.com
returns photography guides, bands and bars. Google has to learn that this Blue Hour is a supplement brand.
What fixes it:
- Organization and WebSite structured data on the homepage (done), naming "Blue Hour Nights" and
  "Blue Hour supplements" as other names.
- Linking the official Instagram and TikTok to the site (add the URLs to `SOCIALS` in `src/data/seo.js`) and
  putting bluehournights.com in both bios.
- Saying "Blue Hour supplements" or "Blue Hour pouches" (not just "Blue Hour") in bios, Crew posts, event cards
  and anywhere someone else writes about us.
- Mentions and links from other sites (see Links below). These do the most work.

**2. The obvious keyword is off-limits.** "Night out recovery supplement" and "festival recovery supplement"
search results are full of hangover products (DHM, milk thistle, "before you drink"). We can't use that
wording and shouldn't try to outrank them on it. We win on the searches around the night instead: sleep after a
show, ringing ears, festival packing, getting back to normal on Monday, night-shift sleep, and plain-English
ingredient questions. People find the Journal there, then meet the product in the box under each post.

## What was fixed on the site (Nov 2026)

- **Canonical tags were wrong on every page except the homepage.** They pointed to `/shop.html`, `/blog/x.html`
  and so on, but Vercel redirects those to `/shop`, and the sitemap lists `/shop`. Google got two different
  "main" addresses for every page. Now they all point to the clean address.
- **/google-preview** shows every page as a Google result (phone and computer), built from the real tags on each
  deploy, with warnings for titles or descriptions that are too long, too short, duplicated or missing. Check it
  after adding a post. It's hidden from Google.

- Homepage title now says what we sell: "Blue Hour | Nightly Supplement Pouches for Late Nights". The old title
  ("One nightly pouch for big nights") had no words anyone searches for. Description trimmed to fit Google (~155
  characters), still without NAC next to "out late".
- Shop: title and description shortened so they don't get cut off. Product data fixed: it said **PreOrder**,
  which was wrong since we sell straight orders; now **InStock**. Added delivery time, the no-change-of-mind
  return policy (linked to /refunds), a SKU, a category and breadcrumbs. These are what Google needs to show price
  and "free shipping" in search and the free Shopping listings.
- Journal: better title, and Blog structured data listing every post.
- Posts: breadcrumbs now start at Home; posts link to "More from the Journal" in the same category first, so
  topics link to each other; posts say which category and blog they belong to.
- The product box under every post no longer names NAC. Five posts talk about alcohol, and CLAIMS.md says NAC
  never sits next to drinking.
- /up-early (paid-ad page that repeats the homepage) and /tried (QR page) are now noindex and out of the
  sitemap. One list controls this: `NOINDEX` in `src/data/seo.js`.
- /festival title now matches what people search: "Festival Supplement Kit: 3 Rolls for the Weekend".
- Every indexable page tells Google it may show large image previews and full snippets.

## Things only Saif can do (once each)

1. **Google Search Console.** Add bluehournights.com as a Domain property, verify it with the TXT record at IONOS,
   then submit `https://www.bluehournights.com/sitemap-index.xml`. Without this we can't see what people search
   to find us, and new posts get found slower.
2. **Bing Webmaster Tools.** Sign in and import from Search Console (two clicks). Bing also feeds ChatGPT search
   and DuckDuckGo.
3. **Check the domain redirect.** In Vercel > Domains, `bluehournights.com` should redirect (308) to
   `www.bluehournights.com`. Every canonical tag points to www.
4. **Send the Instagram/TikTok URLs** so they go in `SOCIALS`.
5. **Optional: Google Merchant Center free listings.** The product data now supports it. Supplements are allowed
   but get reviewed; check the policy before applying.
6. When real reviews exist (with permission), they can go in the product data as a star rating. Never before.

## Content plan

Order matters more than count. One solid post a week beats ten thin ones. Each post: one clear search question as
the title, a direct answer in the first two lines, sources linked, a `## FAQ` section (it becomes FAQ data
automatically), and links to two or three related posts.

Search volumes below are not measured yet. Check them in Search Console after a month, or a free keyword tool
(Google Keyword Planner, Ahrefs free keyword generator), before writing.

### Cluster 1: Night shift (first 3 posts live, Nov 2026)

Half the ICP and zero posts. Big health sites (Cleveland Clinic, Sleep Foundation) own the broad "night shift
sleep tips" searches, so go after the specific ones.

| Post | Search it answers | Notes |
|---|---|---|
| ✅ How to sleep during the day after a night shift | "how to sleep after night shift", "sleeping during the day" | The pillar post. /blog/how-to-sleep-after-a-night-shift |
| ✅ What to eat before bed after a night shift | "what to eat after night shift before bed" | /blog/what-to-eat-after-a-night-shift |
| ✅ Night shift essentials | "night shift essentials", "night shift nurse essentials" | Also gift searches (Christmas). /blog/night-shift-essentials |
| How to switch back to days after a run of nights | "how to switch from night shift to day shift" | Pair with the existing weekend reset post |
| Closing shift to bed: how bartenders and servers wind down | "how to unwind after work at 2am" | Hospitality workers are both halves of the ICP |
| Vitamin D and night shifts | "vitamin d night shift" | Honest: Blue Hour has no vitamin D. Trust builder |

### Cluster 2: Nights out, without the drinking angle

Already strong (concert sleep, hearing, hydration, rave checklist, festival recovery). Add:

| Post | Search it answers | Notes |
|---|---|---|
| How to sleep after clubbing (or a rave) | "how to sleep after clubbing", "can't sleep after rave" | Or retitle the concert post to cover both; don't make two posts compete |
| Multi-day festival packing list (camping edition) | "festival packing list", "festival camping checklist" | Different from the club-night rave checklist |
| What to eat at a festival | "what to eat at a festival", "festival food tips" | |
| How to prepare your body for a festival | "how to prepare for a festival" | Publish 6+ weeks before season |
| Event guides: EDC Las Vegas, Coachella, Ultra, Electric Forest | "EDC packing list", "Coachella survival guide" | Huge seasonal searches. Publish 6–8 weeks before each (Ultra: late Jan; Coachella: Feb; EDC: March) |
| Post-festival blues | "post festival blues" | High interest, but it touches mood and comedowns. Write with DanceSafe-style care or skip |

### Cluster 3: Ingredient questions (people search these right before buying)

Existing: NAC, glycine, magnesium (x2), zinc + magnesium. Add, only for capsules on the menu:

| Post | Search it answers |
|---|---|
| Does B12 at night keep you up? | "b12 before bed", "can i take b12 at night" (our pouch is taken at night, so buyers will wonder) |
| Taking vitamin C at night | "is it ok to take vitamin c at night" |
| L-theanine: what it is and who should skip it | "l-theanine for sleep", "l-theanine and magnesium" |
| Is it OK to take supplements on an empty stomach at night? | "take supplements before bed empty stomach" |

### Cluster 4: Comparisons (planned in the brand brief)

Facts only: ingredients, doses, price per night, testing. Never repeat a competitor's hangover claims as ours.

- Blue Hour vs Happy Tuesdays vs offdays vs Capsulyte: what's in each
- Best supplements for festival season (honest roundup with Blue Hour included and labelled as ours)
- Magnesium glycinate vs magnesium L-threonate

## Links from other sites

Google barely trusts a new domain until other sites point to it. Cheapest first:
- Every event welcome-pack partner: a "Welcome packs by Blue Hour" link on their event page.
- Founding Crew creators: bluehournights.com in bios and Linktrees.
- Festival and rave sites that review supplement brands (EDM Identity has reviewed several). Offer a roll
  for an honest review.
- DanceSafe review of safety wording (already planned) is worth a mention if they'll give one.
- Reddit answers (r/aves, r/festivals, r/nightshift, r/nursing) as the founder, disclosed, no links (per
  MARKETING-FUNNEL.md). They build the brand name people later search for.

## Check monthly

In Search Console: impressions and clicks per post, the searches each post shows up for, and pages with
impressions but few clicks (fix their titles first).
