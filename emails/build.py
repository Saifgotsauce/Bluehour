"""Blue Hour email templates for Klaviyo.

Every customer and Crew email lives here as code, so the wording is versioned with the site.
Run: python3 emails/build.py  -> writes emails/out/<name>.html (one per template) and emails/out/index.json.
The templates are then created/updated in Klaviyo (template ids are recorded in docs/EMAILS.md).

Copy rules (docs/CLAIMS.md): no hangover, alcohol, drug, cure or detox words. Structure/function claims only.
"""
import json, os

SITE = 'https://www.bluehournights.com'
IMG = SITE + '/email'
DEEP, COBALT, INK, SOFT, MIST, LINE, DAWN = '#0B1F9E', '#1436D8', '#141A3C', '#4B5272', '#F2F8FF', '#D9E2F2', '#62B8FF'
FONT = "'Poppins','Helvetica Neue',Arial,sans-serif"

FDA = ('*These statements have not been evaluated by the Food and Drug Administration. '
       'This product is not intended to diagnose, treat, cure, or prevent any disease.')


CSS = (f"body{{margin:0;padding:0;background:{MIST}}}"
       f"td,p,h1,h2,a,div{{font-family:{FONT}}}"
       f"h1{{margin:0 0 14px;font-weight:800;font-size:30px;line-height:1.15;color:{DEEP}}}"
       f"h2{{margin:28px 0 10px;font-weight:800;font-size:20px;line-height:1.25;color:{DEEP}}}"
       f"p{{margin:0 0 14px;font-size:16.5px;line-height:1.6;color:{INK}}}"
       f"p.s{{font-size:14px;line-height:1.55;color:{SOFT}}}"
       f".bw{{margin:22px 0 6px}}"
       f"td.bt,td.bg{{border-radius:999px;border:2px solid {COBALT};background:{COBALT}}}td.bg{{background:#FFF;border-color:{INK}}}"
       f"a.bt,a.bg{{display:inline-block;padding:15px 28px;font-weight:700;font-size:16px;line-height:1;color:#FFF;text-decoration:none}}a.bg{{color:{INK}}}"
       f".box{{background:{MIST};border:1.5px solid {LINE};border-radius:18px;padding:18px 20px}}"
       f".code{{background:{DEEP};border-radius:20px;padding:24px 16px;text-align:center}}"
       f".cl{{font-weight:600;font-size:12px;letter-spacing:2px;color:{DAWN};text-transform:uppercase}}"
       f".cv{{margin-top:10px;font-weight:800;font-size:40px;line-height:1;letter-spacing:2px;color:#FFF}}"
       f".n{{padding:0 12px 12px 0;font-weight:800;font-size:20px;line-height:1.3;color:{COBALT};vertical-align:top}}"
       f".t{{padding:0 0 12px;font-size:16px;line-height:1.5;color:{INK}}}"
       f"img.ph{{display:block;width:100%;max-width:520px;height:auto;border-radius:18px;margin:8px 0 18px}}"
       f".ft{{padding:20px 18px 6px;font-size:12.5px;line-height:1.6;color:{SOFT};text-align:center}}.ft a{{color:{SOFT}}}")
T = '<table role="presentation" width="100%" cellpadding="0" cellspacing="0"'


def btn(href, label, ghost=False):
    c = 'bg' if ghost else 'bt'
    return f'<table role="presentation" class="bw" cellpadding="0" cellspacing="0"><tr><td class="{c}"><a href="{href}" class="{c}">{label}</a></td></tr></table>'


def h1(t):
    return f'<h1>{t}</h1>'


def h2(t):
    return f'<h2>{t}</h2>'


def p(t, small=False):
    return f'<p class="s">{t}</p>' if small else f'<p>{t}</p>'


def box(inner):
    return f'{T} style="margin:18px 0"><tr><td class="box">{inner}</td></tr></table>'


def codebox(code_expr, note):
    return f'{T} style="margin:18px 0"><tr><td class="code"><div class="cl">{note}</div><div class="cv">{code_expr}</div></td></tr></table>'


def _rows(items, mark):
    return ''.join(f'<tr><td class="n">{mark(i)}</td><td class="t">{t}</td></tr>' for i, t in enumerate(items, 1))


def li(items):
    return f'<table role="presentation" cellpadding="0" cellspacing="0">{_rows(items, lambda i: "&#10003;")}</table>'


def steps(items):
    return f'<table role="presentation" cellpadding="0" cellspacing="0">{_rows(items, str)}</table>'


def img(src, alt):
    return f'<img class="ph" src="{IMG}/{src}" alt="{alt}" width="520">'


def page(preheader, body, marketing=True, fine=True):
    unsub = "{% unsubscribe 'Unsubscribe' %}" if marketing else "{% unsubscribe 'Email preferences' %}"
    return (f'<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
            f'<title>Blue Hour</title><style>{CSS}</style></head><body>'
            f'<div style="display:none;max-height:0;overflow:hidden">{preheader}</div>'
            f'{T}><tr><td align="center" style="padding:20px 12px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px">'
            f'<tr><td align="center" style="background:{DEEP};border-radius:24px 24px 0 0;padding:26px 20px">'
            f'<a href="{SITE}"><img src="{IMG}/logo-white.png" alt="blue hour" width="150" style="display:block;width:150px;height:auto"></a></td></tr>'
            f'<tr><td style="background:#FFF;border-radius:0 0 24px 24px;padding:30px 26px 24px">{body}</td></tr>'
            f'<tr><td class="ft">Blue Hour &middot; <a href="{SITE}">bluehournights.com</a> &middot; Reply any time, a real person reads it.<br>'
            f'{FDA if fine else ""}<br><br>{unsub}</td></tr></table></td></tr></table></body></html>')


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
    + p("<b>First thing:</b> open your dashboard and add your PayPal email, so we know where to send your money. It also shows every sale and what you’ve earned.")
    + btn('{{ event.dashboard_url }}', 'Open your dashboard and add PayPal')
    + p("The dashboard link is private to you, so don't share that one.", small=True)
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


# ---- Plain, personal versions of the one-to-one emails -------------------------------------------------
# Gmail sorts designed, image-heavy emails into Promotions. Crew and order emails are written to one person,
# so they're sent as plain notes (no header image, no buttons, no coloured blocks) to land in Primary.
PF = "-apple-system,'Segoe UI',Helvetica,Arial,sans-serif"


def plain(preheader, body, sign='Saif<br>Blue Hour'):
    return (f'<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title></title></head>'
            f'<body style="margin:0;padding:0;background:#ffffff">'
            f'<div style="display:none;max-height:0;overflow:hidden">{preheader}</div>'
            f'<div style="max-width:560px;margin:0 auto;padding:20px 18px;font-family:{PF};font-size:16px;line-height:1.55;color:#1a1a1a">'
            f'{body}<p style="margin:22px 0 0">{sign}</p>'
            f'<p style="margin:28px 0 0;font-size:12px;line-height:1.5;color:#888">Blue Hour &middot; bluehournights.com &middot; {{% unsubscribe \'Unsubscribe\' %}}</p>'
            f'</div></body></html>')


def pp(t):
    return f'<p style="margin:0 0 14px">{t}</p>'


def a(href, text=None):
    return f'<a href="{href}" style="color:#1436D8">{text or href}</a>'


def ul(items):
    return '<ul style="margin:0 0 14px;padding-left:20px">' + ''.join(f'<li style="margin:0 0 4px">{i}</li>' for i in items) + '</ul>'


E['crew-received'] = plain(
    "Got it. I read every application myself.",
    pp(f"Hey {FIRST},")
    + pp("Got your application for the Blue Hour Founding Crew{% if event.code_request %} (you asked for the code <b>{{ event.code_request }}</b>){% endif %}. "
         "I read every one myself and usually reply within 48 hours.")
    + pp("If you're in, you'll get your code, your share link and your own dashboard in one email.")
    + pp("Quick version of how it works:")
    + ul(["Your friends get $5 off every roll with your code.",
          "You get $10 for every roll, and your first one pays $20.",
          "After 5 rolls, your own roll is free.",
          "Paid by PayPal every month."])
    + pp("Crew members are 21+. If you have any questions in the meantime, just reply."))

E['crew-welcome'] = plain(
    "Your code, your link and your dashboard.",
    pp(f"Hey {FIRST},")
    + pp("You're in the Blue Hour Founding Crew. Here's everything you need.")
    + pp("Your code: <b style=\"font-size:18px\">{{ event.code }}</b><br>"
         "Your link: " + a('{{ event.share_url }}') + "<br>"
         "<span style=\"color:#555;font-size:14px\">Anyone who uses your link gets {{ event.off_per_roll|default:'$5' }} off every roll. The code saves itself, so they don't type anything.</span>")
    + pp("<b>First thing:</b> open your dashboard and add your PayPal email, so I know where to send your money. "
         "It also shows every sale and what you've earned:<br>" + a('{{ event.dashboard_url }}', 'Open your dashboard')
         + "<br><span style=\"color:#555;font-size:14px\">That link is private to you, so keep it to yourself.</span>")
    + pp("How you earn:")
    + ul(["{{ event.rate_per_roll|default:'$10' }} for every roll sold with your code.",
          "{{ event.first_bonus|default:'$10' }} extra on your first one.",
          "Your own roll free after {{ event.free_roll_at|default:5 }} rolls.",
          "Paid by PayPal at the start of each month, once a sale is {{ event.hold_days|default:30 }} days old."])
    + pp("Three rules: say #ad or \"my code\" when you post, talk about your nights and your routine (not about curing or fixing anything), and keep it to adults, 21+.")
    + pp("Any questions, just reply to this email. I'll send you a few sharing ideas in a couple of days."))

E['crew-tips'] = plain(
    "Three easy ways to share your code that don't feel like an ad.",
    pp(f"Hey {FIRST},")
    + pp("A few ideas for sharing {{ event.code }}. The people who do best don't post ads, they just show their real nights:")
    + ul(["<b>The night-in-review.</b> A story from your night, then the pouch on your nightstand when you get home. Add your link as a link sticker.",
          "<b>The group chat.</b> Before the weekend: \"packing for Saturday, use {{ event.code }} for $5 off every roll.\" One message, no pressure.",
          "<b>The festival packing list.</b> Tickets, earplugs, bottle, one pouch a night. People save these and come back to them."])
    + pp("Your link: " + a('{{ event.share_url }}'))
    + pp("Rolls arrive in 5 to 9 days, so the week before a big weekend is the best time to share."))

E['crew-not-now'] = plain(
    "About your Founding Crew application.",
    pp(f"Hey {FIRST},")
    + pp("Thanks for applying to the Blue Hour Founding Crew. I'm keeping the first round really small, so I can't bring you in right now.")
    + pp("That's not a no forever. You're on the list for the next round, and I'll email you when it opens.")
    + pp("Thanks again for wanting to be part of it."))

E['crew-code-used'] = plain(
    "Someone just ordered with your code.",
    pp(f"Hey {FIRST},")
    + pp("{{ event.buyer_first_name|default:'Someone' }} just ordered <b>{{ event.rolls }} {% if event.rolls == 1 %}roll{% else %}rolls{% endif %}</b> with your code {{ event.code }}. "
         "That's about <b>{{ event.commission_estimate }}</b> for you.")
    + pp("It clears {{ event.hold_days|default:30 }} days after the order (that window is for returns), then it's paid with your next monthly PayPal payout.")
    + pp("See it on your dashboard: " + a('{{ event.dashboard_url }}', 'open your dashboard'))
    + pp("Keep going. After 5 rolls, your own roll is free."))

E['order-confirmation'] = plain(
    "Order {{ event.order_ref }} is in. Arriving in {{ event.delivery|default:'5 to 9 days' }}.",
    pp(f"Hey {FIRST},")
    + pp("Thanks for your order. It's in, and your roll is being packed to order with the capsules you picked. "
         "It arrives in <b>{{ event.delivery|default:'5 to 9 days' }}</b>, and I'll email tracking when it ships.")
    + "{% if event.founding_number %}" + pp("You're founding customer <b>{{ event.founding_number }}</b>.") + "{% endif %}"
    + "{% if event.crew_first_name %}" + pp("You came through {{ event.crew_first_name }}'s link. Thanks for backing them.") + "{% endif %}"
    + pp("<b>Order {{ event.order_ref }}</b><br>{% for line in event.pouches %}{{ line }}<br>{% endfor %}"
         "{% if event.discount %}Crew discount: -{{ event.discount }}<br>{% endif %}<b>Total: {{ event.total }}</b>")
    + pp("<b>Shipping to</b><br>{{ event.ship_text }}")
    + pp("How to use it: when you get home, pull one pouch off the roll, take the capsules with a snack and a big glass of water, and sleep. One pouch a day, never more.")
    + pp("If anything's wrong with the address or the order, reply to this email today and I'll fix it before it's packed."))


# Owner alerts: sent to your own profile by the "BH Alert ..." events (api/_klaviyo.js kAlert).
def rows_(pairs):
    return '<table cellpadding="0" cellspacing="0" style="margin:0 0 14px">' + ''.join(
        f'<tr><td style="padding:4px 12px 4px 0;color:#666;font-size:14px;vertical-align:top;white-space:nowrap">{k}</td><td style="padding:4px 0;font-size:15px">{v}</td></tr>' for k, v in pairs) + '</table>'


E['alert-crew-applied'] = plain(
    "{{ event.name }} applied to the Founding Crew.",
    pp("<b>New Founding Crew application</b>")
    + rows_([('Name', '{{ event.name }}'), ('Email', '{{ event.email }}'), ('Instagram', '{{ event.instagram }}'),
             ('TikTok', '{{ event.tiktok }}'), ('Code asked for', '{{ event.code_request }}'), ('Goes out', '{{ event.goes_out }}'),
             ('Group size', '{{ event.group_size }}'), ('City', '{{ event.city }}'),
             ('Following', '{{ event.following }} {{ event.following_on }} {{ event.following_handle }}'), ('Why', '{{ event.why }}')])
    + pp("Approve or decline on your Crew admin page. Approving sends them their welcome email with the code."),
    sign='')

E['alert-order'] = plain(
    "{{ event.rolls }} roll(s), {{ event.total }}. Pack it in OK Capsule.",
    pp("<b>New order {{ event.order_ref }}: pack it in OK Capsule</b>")
    + rows_([('Rolls', '{{ event.rolls }}'), ('Total', '{{ event.total }}'), ('Founding #', '{{ event.founding_number }}'),
             ('Crew code', '{{ event.crew_code }}'), ('Customer', '{{ event.customer_name }}, {{ event.customer_email }}'),
             ('Ship to', '{{ event.ship_text }}'), ('Pack', '{% for line in event.pouches %}{{ line }}<br>{% endfor %}')])
    + '<pre style="background:#f4f6fb;border-radius:8px;padding:12px;font:13px/1.5 monospace;white-space:pre-wrap;margin:0 0 14px">{{ event.pack_for_ok_capsule }}</pre>'
    + pp(a('{{ event.stripe_url }}', 'Open the payment in Stripe')),
    sign='')

os.makedirs('emails/out', exist_ok=True)
index = {}
for name, html in E.items():
    with open(f'emails/out/{name}.html', 'w') as f:
        f.write(html)
    index[name] = len(html)
json.dump(index, open('emails/out/index.json', 'w'), indent=1)
print(json.dumps(index, indent=1))
