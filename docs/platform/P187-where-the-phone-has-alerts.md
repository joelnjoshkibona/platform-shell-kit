# P187: Where the phone has Alerts

Amends P133 (which modules the bottom bar holds) and P163 (the phone's Home). Owner, 2027-01-02, from a product whose own places fill the bar.

## Why

The bottom bar holds Home, at most three places of the product's modules, New and Alerts. A product with three places of its own had six things in a bar made for five: small targets and crowded words.

## The rule

A product chooses where Alerts is.

| `alerts` | Where it is |
| --- | --- |
| `bar`, or nothing said | the last place in the bottom bar, with the unread count, as before |
| `home` | a bell at the top of Home, before Search, with the unread count; the bar has no Alerts |

- The bell opens the same page. Home is the page behind it, so the phone's Back returns there, and the bar stays.
- The count is the bar's: red, and `9+` above nine. A screen reader hears "Alerts, 3 unread", or "Alerts" when nothing is unread.
- The menu's Notifications row, with its count, is there in both, so Alerts is never more than two taps away.
- A phone app without notifications (P117) has neither.
- It is the product's choice, made once. No user or organization setting changes it.

When to choose `home`: only when the product's modules fill all three places. Otherwise keep the bar, where Alerts is one tap from every main page.
