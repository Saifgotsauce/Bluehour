# Blue Hour emails (Klaviyo)

All emails send from hello@bluehournights.com as "Blue Hour" (sending domain send.bluehournights.com).
Templates are built by `emails/build.py` into `emails/out/` and pasted into Klaviyo as code templates.
Images load from https://www.bluehournights.com/email/ (public/email in this repo).

Alerts to you go to saiffahad4545@gmail.com (set BH_ALERT_EMAIL in Vercel to change it). They are normal flow emails
triggered by "BH Alert New Application" / "BH Alert New Order" events from the site, because Klaviyo's built-in
internal-alert steps can't be switched on through the API (the old ones in Crew 1 and Order are still draft).

Crew and order emails are plain, personal notes (no header image or buttons) from "Saif from Blue Hour", so Gmail
puts them in Primary rather than Promotions. The welcome series is still the designed version.

## Flows (all live)

| Flow | ID | Trigger | Steps |
|---|---|---|---|
| BH Crew 1 - Application received | Sxeng5 | Applied to Founding Crew (XmVJzv), sent by api/crew.js | Email "Got your Founding Crew application" → alert to Saif with their answers |
| BH Crew 2 - Welcome to the Crew | T8eqJb | Joined Founding Crew (S2Y6bk), sent when you approve in /api/crew-admin | Email with code, share link, dashboard → 3 days → sharing tips |
| BH Crew 3 - Not now | SqA7La | Founding Crew Not Now (VBPRci), sent when you decline with "Email them" ticked | Polite not-now email |
| BH Crew 4 - Code used | R5ULbw | Crew Code Used (RpX3yH), sent by api/order.js to the Crew member | "Your code just got used" with rolls and estimated earnings |
| BH Order - Confirmation, packing alert, check-in | TtkGa7 | Placed Order (SuJC7b), sent by api/order.js (thank-you page + daily 16:00 UTC catch-up) | Order confirmation → packing alert to Saif with OK Capsule text → 10 days → check-in |
| BH Welcome v2 - Founding offer | WJgFPR | Added to list "Blue hour list" (RtgWKH) | Skips Crew members and buyers. "Send it tomorrow" sign-ups wait until 9am, others get welcome 1 now (saved pouch / friend's code / general versions) → 2 days → what's in the pouch → 3 days → founding price |
| BH Owner alert - New Crew application | SXknKP | BH Alert New Application (XQffay) | Email to you with their answers |
| BH Owner alert - New order | RHihwz | BH Alert New Order (RPWy2u) | Email to you with the packing details |
| Welcome (old) | RvVVfs | list RtgWKH | **Draft.** It sent WELC10, which doesn't work during the founding offer. |

## Templates

| Template | ID |
|---|---|
| BH Crew 1 - Application received | X4EXdX |
| BH Alert - New Crew application | RthhMq |
| BH Crew 2 - Welcome, your code | TBDWMC |
| BH Crew 2b - Sharing tips | Rcd2Ew |
| BH Crew 3 - Not now | SmBRyn |
| BH Crew 4 - Your code was used | Y6B3y7 |
| BH Order 1 - Confirmation | WQyWiR |
| BH Alert - New order, pack it | Sy4SjS |
| BH Order 2 - Check-in, day 7 | VwuQLz |
| BH Welcome 1 - On the list / saved pouch / friend's code | UTtN9W |
| BH Welcome 1b - Send it tomorrow | TDrGUG |
| BH Welcome 2 - What's in the pouch | R9WLuy |
| BH Welcome 3 - Founding price | WxeqZZ |

Klaviyo copies a template into each flow message, so editing a template above does not change a live flow.
Edit the email inside the flow instead (klaviyo.com/flow/<ID>/edit).

## Known limits

- The account isn't approved for transactional email, so order confirmations are normal flow emails.
  They reach anyone who hasn't unsubscribed; someone who unsubscribed and then orders won't get one.
  Apply for transactional sending in Klaviyo (Settings → Email) to fix this.
- Orders reach Klaviyo from the thank-you page, with a daily catch-up. There is no Stripe webhook.
