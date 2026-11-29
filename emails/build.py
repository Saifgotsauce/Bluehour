"""Blue Hour email templates for Klaviyo.

Every customer and Crew email lives here as code, so the wording is versioned with the site.
Run: python3 emails/build.py  -> writes emails/out/<name>.html (one per template) and emails/out/index.json.
The templates are then created/updated in Klaviyo (template ids are recorded in docs/EMAILS.md).

Copy rules (docs/CLAIMS.md): no hangover, alcohol, drug, cure or detox words. Structure/function claims only.
"""
import json, os, textwrap

SITE = 'https://www.bluehournights.com'
IMG = SITE + '/email'
DEEP, COBALT, INK, SOFT, MIST, LINE, DAWN = '#0B1F9E', '#1436D8', '#141A3C', '#4B5272', '#F2F8FF', '#D9E2F2', '#62B8FF'
FONT = "'Poppins','Helvetica Neue',Arial,sans-serif"

FDA = ('*These statements have not been evaluated by the Food and Drug Administration. '
       'This product is not intended to diagnose, treat, cure, or prevent any disease.')


def btn(href, label, ghost=False):
    bg, fg, bd = ('#FFFFFF', INK, INK) if ghost else (COBALT, '#FFFFFF', COBALT)
    return (f'<table role="presentation" cellpadding="0" cellspacing="0" style="margin:22px 0 6px"><tr>'
            f'<td style="border-radius:999px;background:{bg};border:2px solid {bd}">'
            f'<a href="{href}" style="display:inline-block;padding:15px 28px;font:700 16px/1 {FONT};color:{fg};'
            f'text-decoration:none;border-radius:999px">{label}</a></td></tr></table>')


def h1(t):
    return f'<h1 style="margin:0 0 14px;font:800 30px/1.15 {FONT};letter-spacing:-.5px;color:{DEEP}">{t}</h1>'


def h2(t):
    return f'<h2 style="margin:28px 0 10px;font:800 20px/1.25 {FONT};color:{DEEP}">{t}</h2>'


def p(t, small=False):
    size = '14px/1.55' if small else '16.5px/1.6'
    color = SOFT if small else INK
    return f'<p style="margin:0 0 14px;font:400 {size} {FONT};color:{color}">{t}</p>'


def box(inner, bg=MIST):
    return (f'<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:18px 0">'
            f'<tr><td style="background:{bg};border:1.5px solid {LINE};border-radius:18px;padding:18px 20px">{inner}</td></tr></table>')


def codebox(code_expr, note):
    return (f'<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:18px 0">'
            f'<tr><td align="center" style="background:{DEEP};border-radius:20px;padding:24px 16px">'
            f'<div style="font:600 12px/1 {FONT};letter-spacing:2px;color:{DAWN};text-transform:uppercase">{note}</div>'
            f'<div style="margin-top:10px;font:800 40px/1 {FONT};letter-spacing:2px;color:#FFFFFF">{code_expr}</div>'
            f'</td></tr></table>')


def li(items):
    rows = ''.join(
        f'<tr><td valign="top" style="padding:0 10px 10px 0;font:800 16px/1.5 {FONT};color:{COBALT}">&#10003;</td>'
        f'<td style="padding:0 0 10px;font:400 16px/1.5 {FONT};color:{INK}">{t}</td></tr>' for t in items)
    return f'<table role="presentation" cellpadding="0" cellspacing="0" style="margin:6px 0 10px">{rows}</table>'


def steps(items):
    rows = ''.join(
        f'<tr><td valign="top" style="padding:0 12px 12px 0;font:800 22px/1.2 {FONT};color:{COBALT}">{i}</td>'
        f'<td style="padding:2px 0 12px;font:400 16px/1.5 {FONT};color:{INK}">{t}</td></tr>' for i, t in enumerate(items, 1))
    return f'<table role="presentation" cellpadding="0" cellspacing="0" style="margin:6px 0 10px">{rows}</table>'


def img(src, alt):
    return (f'<img src="{IMG}/{src}" alt="{alt}" width="520" '
            f'style="display:block;width:100%;max-width:520px;height:auto;border-radius:18px;margin:8px 0 18px">')


def page(preheader, body, marketing=True, fine=True):
    unsub = ("{% unsubscribe 'Unsubscribe' %}" if marketing else "{% unsubscribe 'Email preferences' %}")
    return textwrap.dedent(f'''\
    <!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
    <meta name="color-scheme" content="light"><title>Blue Hour</title></head>
    <body style="margin:0;padding:0;background:{MIST}">
    <div style="display:none;max-height:0;overflow:hidden;opacity:0">{preheader}&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;</div>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:{MIST}"><tr><td align="center" style="padding:20px 12px">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px">
    <tr><td align="center" style="background:{DEEP};background-image:linear-gradient(160deg,{DEEP},{COBALT} 60%,#2A74FF);border-radius:24px 24px 0 0;padding:26px 20px">
    <a href="{SITE}"><img src="{IMG}/logo-white.png" alt="blue hour" width="150" style="display:block;width:150px;height:auto"></a></td></tr>
    <tr><td style="background:#FFFFFF;border-radius:0 0 24px 24px;padding:30px 28px 26px">
    {body}
    </td></tr>
    <tr><td align="center" style="padding:20px 18px 6px;font:400 12.5px/1.6 {FONT};color:{SOFT}">
    Blue Hour &middot; <a href="{SITE}" style="color:{SOFT}">bluehournights.com</a> &middot; Reply to this email, a real person reads it.<br>
    {FDA if fine else ''}<br><br>{unsub}
    </td></tr></table></td></tr></table></body></html>''')


def alert(title, rows, extra=''):
    trs = ''.join(f'<tr><td style="padding:6px 10px 6px 0;font:700 14px/1.4 Arial;color:#555;white-space:nowrap" valign="top">{k}</td>'
                  f'<td style="padding:6px 0;font:400 14px/1.4 Arial;color:#111">{v}</td></tr>' for k, v in rows)
    return (f'<!DOCTYPE html><html><body style="margin:0;padding:20px;background:#fff;font-family:Arial">'
            f'<h2 style="margin:0 0 12px;font:700 20px Arial;color:{DEEP}">{title}</h2>'
            f'<table cellpadding="0" cellspacing="0">{trs}</table>{extra}</body></html>')


FIRST = "{{ first_name|default:'there' }}"
E = {}  # name -> (html, plain-text summary)

# ---------- Founding Crew ----------
E['crew-received'] = page(
    "We read every application ourselves. Here's what happens next.",
    h1(f'Got it, {FIRST}.')
    + p("Thanks for applying to the Blue Hour Founding Crew. Your application is in, and we read every one ourselves.")
    + h2('What happens next')
    + steps([
        "We look at your application, usually within 48 hours.",
        "If it's a fit, you get an email with your own code{% if event.code_request %} (you asked for <b>{{ event.code_request }}</b>){% endif %}, your share link and your private dashboard.",
        "You share it with your people. They save, you earn.",
    ])
    + box(p('<b>How the Crew works</b>') + li([
        'Your friends get <b>$5 off every roll</b> with your code.',
        'You earn <b>$10 a roll</b>, and your first counted roll pays <b>$20</b>.',
        'After 5 rolls sold, your own roll is on us.',
        'Paid monthly by PayPal. A sale counts 30 days after the order.',
    ]))
    + p("Crew members are 21+. While you wait, have a look around:")
    + btn(SITE + '/shop', 'See what you’ll be sharing'),
    marketing=False)

E['crew-welcome'] = page(
    "Your code, your link and your dashboard are inside.",
    h1(f"You're in, {FIRST}.")
    + p("Welcome to the Blue Hour Founding Crew. You're one of the first people sharing it, and that matters to us.")
    + codebox('{{ event.code }}', 'Your code')
    + p("Anyone who uses your link or your code gets <b>{{ event.off_per_roll|default:'$5' }} off every roll</b>. The code is saved for them automatically, so they don’t need to type anything.")
    + btn('{{ event.share_url }}', 'Open your share link')
    + p('Your link: <a href="{{ event.share_url }}" style="color:' + COBALT + ';font-weight:700">{{ event.share_url }}</a>', small=True)
    + h2('What you earn')
    + li([
        "<b>{{ event.rate_per_roll|default:'$10' }} for every roll</b> sold with your code.",
        "<b>{{ event.first_bonus|default:'$10' }} extra</b> on your first counted roll.",
        "Your own roll free after <b>{{ event.free_roll_at|default:5 }} rolls</b>.",
        "Paid monthly by PayPal. A sale counts {{ event.hold_days|default:30 }} days after it's placed.",
    ])
    + btn('{{ event.dashboard_url }}', 'Open your dashboard', ghost=True)
    + p("Your dashboard shows every sale and what you’ve earned. The link is private to you, so don't share that one.", small=True)
    + h2('Three rules')
    + li([
        'Say <b>#ad</b> or "my code" when you post. People should know you earn from it.',
        'Talk about the routine and the nights, not about curing or fixing anything. It’s a supplement with every dose on the label.',
        'Keep it to adults. No posts aimed at anyone under 18.',
    ])
    + p("Questions? Just reply. You'll get a few ideas for sharing it in a couple of days."),
    marketing=False)

E['crew-tips'] = page(
    "Three easy ways to share {{ event.code }} that don't feel like an ad.",
    h1('Three easy ways to share it')
    + p(f"Hey {FIRST}, the Crew members who do best don't post ads. They just show their real nights.")
    + steps([
        '<b>The night-in-review.</b> A story from your night, then the pouch on your nightstand when you get home. Add a link sticker with your link.',
        '<b>The group chat.</b> Before the weekend: "packing for Saturday, use {{ event.code }} for $5 off every roll." One message, no pressure.',
        '<b>The festival packing list.</b> Tickets, earplugs, bottle, one pouch a night. People save these and come back to them.',
    ])
    + codebox('{{ event.code }}', 'Your code')
    + btn('{{ event.share_url }}', 'Your share link')
    + p("Rolls are packed to order and arrive in 5 to 9 days, so the week before a big weekend is the time to share.", small=True),
    marketing=False)

E['crew-not-now'] = page(
    "About your Founding Crew application.",
    h1(f'Thanks for applying, {FIRST}.')
    + p("We read your Founding Crew application. We're keeping the first round very small, so we can't bring you in right now.")
    + p("That's not a no forever. You're on our list for the next round, and we'll email you when it opens.")
    + p("In the meantime, the founding price is still on for the first 100 orders:")
    + btn(SITE + '/shop', 'See Blue Hour'),
    marketing=False)

E['crew-code-used'] = page(
    "Someone just ordered with your code.",
    h1('Your code just got used.')
    + p("{{ event.buyer_first_name|default:'Someone' }} ordered <b>{{ event.rolls }} {% if event.rolls == 1 %}roll{% else %}rolls{% endif %}</b> with <b>{{ event.code }}</b>.")
    + box(p('<b>About {{ event.commission_estimate }} for you</b>') + p("It counts {{ event.hold_days|default:30 }} days after the order (that window is for returns), then it's paid with your next monthly PayPal payout.", small=True))
    + btn('{{ event.dashboard_url }}', 'Open your dashboard')
    + p('Keep going. After 5 rolls, your own roll is on us.'),
    marketing=False)

E['alert-crew-applied'] = alert(
    'New Founding Crew application',
    [('Name', '{{ person.first_name }}'), ('Email', '{{ person.email }}'),
     ('Instagram', '{{ person|lookup:"crew_instagram" }}'), ('TikTok', '{{ event.tiktok }}'),
     ('Code asked for', '{{ event.code_request }}'), ('Goes out', '{{ event.goes_out }}'),
     ('Group size', '{{ event.group_size }}'), ('City', '{{ event.city }}'),
     ('Following', '{{ event.following }} {{ event.following_on }} {{ event.following_handle }}'), ('Why', '{{ event.why }}')],
    '<p style="font:400 14px Arial;color:#333;margin-top:16px">Approve or decline in your Crew admin page (bluehournights.com/api/crew-admin?key=...). '
    'Approving sends them their welcome email with the code automatically.</p>')

# ---------- Orders ----------
E['order-confirmation'] = page(
    "Order {{ event.order_ref }} is in. Packed to order, arriving in {{ event.delivery|default:'5 to 9 days' }}.",
    h1(f'Thanks, {FIRST}. Your order is in.')
    + "{% if event.founding_number %}" + codebox('{{ event.founding_number }}', 'Your founding number') + "{% endif %}"
    + p("Order <b>{{ event.order_ref }}</b>. Your roll is packed to order with the capsules you picked, and it arrives in <b>{{ event.delivery|default:'5 to 9 days' }}</b>. We'll email tracking when it ships.")
    + "{% if event.crew_first_name %}" + p("You came through <b>{{ event.crew_first_name }}</b>'s Founding Crew link. Thanks for backing them.") + "{% endif %}"
    + box(p('<b>Your order</b>') + p("{% for line in event.pouches %}{{ line }}<br>{% endfor %}")
          + p("{% if event.discount %}Crew discount: -{{ event.discount }}<br>{% endif %}<b>Total: {{ event.total }}</b>", small=True)
          + p('Shipping to: {{ event.ship_text }}', small=True))
    + h2('How to use it')
    + steps(['Get home. Pull one pouch off the roll.', 'Take the capsules with a snack and a big glass of water.', 'Sleep. One pouch a day, never more.'])
    + p("Something wrong with the address or the order? Reply to this email today and we'll fix it before it's packed.", small=True),
    marketing=False)

E['order-checkin'] = page(
    "A few things that help, and how to get your next roll.",
    h1(f'How are the first nights, {FIRST}?')
    + p("Your roll should have landed by now. A few things people tell us help:")
    + li(['Keep the dispenser on your nightstand so it’s the last thing you do.',
          'Take it with food and a full glass of water.',
          'Tear off a few for weekends away and leave the rest at home.'])
    + p("If anything arrived wrong, reply and we'll replace or refund it.")
    + h2('Know people who go out?')
    + p('Founding Crew members give friends $5 off every roll and earn $10 a roll themselves.')
    + btn('{{ event.crew_url }}', 'Apply to the Founding Crew', ghost=True)
    + btn('{{ event.reorder_url }}', 'Order your next roll'),
    marketing=True)

E['alert-order'] = alert(
    'New order {{ event.order_ref }}: pack in OK Capsule',
    [('Rolls', '{{ event.rolls }}'), ('Total', '{{ event.total }}'), ('Founding #', '{{ event.founding_number }}'),
     ('Crew code', '{{ event.crew_code }}'), ('Customer', '{{ person.email }}'),
     ('Ship to', '{{ event.ship_name }}<br>{{ event.ship_line1 }} {{ event.ship_line2 }}<br>{{ event.ship_city }}, {{ event.ship_state }} {{ event.ship_zip }} {{ event.ship_country }}'),
     ('Pack', "{% for line in event.pouches %}{{ line }}<br>{% endfor %}")],
    '<pre style="background:#F2F8FF;border:1px solid #D9E2F2;border-radius:8px;padding:12px;font:13px/1.5 monospace;white-space:pre-wrap">{{ event.pack_for_ok_capsule }}</pre>'
    '<p style="font:400 14px Arial"><a href="{{ event.stripe_url }}">Open the payment in Stripe</a></p>')

# ---------- Sign-ups ----------
REF = ("{% if person|lookup:'referred_by_code' %}"
       + box(p("<b>{{ person|lookup:'referred_by_name'|default:'Your friend' }}'s code is saved.</b> "
               "$5 off every roll with <b>{{ person|lookup:'referred_by_code' }}</b>, applied at checkout.")
             + btn(SITE + "/shop?code={{ person|lookup:'referred_by_code' }}", 'Shop with the code'))
       + "{% endif %}")

E['welcome-1'] = page(
    "One sealed pouch for every night out. Here's what's inside.",
    "{% if person|lookup:'signup_source' == 'build' %}"
    + h1('Your pouch, saved.')
    + p("Here's the pouch you built, exactly as you left it. Open it on any phone and it's ready to order.")
    + btn("{{ person|lookup:'saved_link'|default:'" + SITE + "/build' }}", 'Open my pouch')
    + "{% else %}"
    + h1(f"You're on the list, {FIRST}.")
    + p("Blue Hour is a roll of 30 sealed pouches. One pouch a night, after a night out: tear it off, take it with water, sleep.")
    + "{% endif %}"
    + REF
    + img('exploded.jpg', 'Blue Hour roll and pouches')
    + h2("What's in The Signature")
    + li(['Magnesium x2: helps support normal muscle and nerve function.*',
          'Glycine x2: an amino acid your body uses to build proteins.*',
          'NAC: helps your body make the antioxidant glutathione.*',
          'Vitamin C, zinc and B12: help support normal immune function and energy metabolism.*'])
    + p('No caffeine, no stimulants, no subscription. Every dose is on the label.', small=True)
    + box(p('<b>Founding price: $99</b> <s style="color:' + SOFT + '">$129</s> a roll, for the first 100 orders. Free US shipping, arrives in 5 to 9 days.'))
    + btn(SITE + '/shop', 'See Blue Hour'),
    marketing=True)

E['tomorrow-1'] = page(
    "You were looking at this late last night. Here it is.",
    h1(f'Morning, {FIRST}.')
    + p("Last night you asked us to send this over. Here's the page you were on:")
    + btn("{{ person|lookup:'saved_link'|default:'" + SITE + "/shop' }}", 'Pick up where you left off')
    + REF
    + img('hand.jpg', 'A Blue Hour pouch')
    + p("Quick version: 30 sealed pouches on one roll, one a night. Magnesium, glycine, NAC, vitamin C, zinc and B12.* No caffeine, no subscription.")
    + box(p('<b>$99</b> <s style="color:' + SOFT + '">$129</s> a roll for the first 100 orders. Arrives in 5 to 9 days.')),
    marketing=True)

E['welcome-2'] = page(
    "Every capsule, every dose, and the lab reports behind them.",
    h1('What’s actually in the pouch')
    + p("No mystery blends. Here's every capsule in The Signature and how much is in it:")
    + box(p('Magnesium (glycinate) 133 mg x2<br>Glycine 850 mg x2<br>NAC 600 mg<br>Vitamin C 1,000 mg<br>Zinc 25 mg<br>Vitamin B12 1,000 mcg'))
    + p("We publish independent lab reports for the capsules we use, right on the shop page. Want something different? Build your own pouch and swap capsules in and out.")
    + btn(SITE + '/shop#ingredients', 'See the lab reports')
    + btn(SITE + '/build', 'Build your own pouch', ghost=True)
    + p("If you're pregnant, nursing, on medication or have a medical condition, check with your doctor first.", small=True),
    marketing=True)

E['welcome-3'] = page(
    "The founding price is for the first 100 orders. Then it's $129.",
    h1('The founding price won’t last')
    + p(f"Hey {FIRST}, a quick honest note: the $99 price is only for our first 100 orders. After that, a roll is $129 and stays there.")
    + li(['One-time purchase, no subscription.', 'Free US shipping, arrives in 5 to 9 days.',
          'Something wrong with your order? We replace or refund it.',
          'Going with friends? 3 rolls in one cart are $89 each.'])
    + REF
    + btn(SITE + '/shop', 'Get the founding price')
    + p('Not for you right now? No worries, you can unsubscribe below any time.', small=True),
    marketing=True)

os.makedirs('emails/out', exist_ok=True)
index = {}
for name, html in E.items():
    with open(f'emails/out/{name}.html', 'w') as f:
        f.write(html)
    index[name] = len(html)
json.dump(index, open('emails/out/index.json', 'w'), indent=1)
print(json.dumps(index, indent=1))
