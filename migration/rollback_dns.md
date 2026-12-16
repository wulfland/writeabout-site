# Rollback: point writeabout.net back to WordPress.com

Removed at cutover (2026-12-16), all DNS only, TTL auto:

| Type | Name | Content |
|---|---|---|
| A | writeabout.net | 192.0.78.24 |
| A | writeabout.net | 192.0.78.25 |
| CNAME | www.writeabout.net | writeabout.net |
| CNAME | *.writeabout.net | writeabout.net |

Rollback: remove the Worker custom domains writeabout.net and www.writeabout.net, then recreate these four records (DNS only).
WordPress.com stays untouched for 30 days.
