# kipps-security-bugs

Reproducible security and bug findings for the **Kipps.AI** backend (`https://backend.kipps.ai`), found while building [Repairo](https://github.com/FlemingJohn/repairo) for the Kipps.AI Agentic AI Hackathon Season 2.

Reported by **Fleming John**. Verified 20 Dec 2026, re-checked with screenshots 23 Dec 2026.

> **Private on purpose.** These issues were still live when last checked. Please keep this repository private until they are fixed. The full report is in [`kipps-security-disclosure.pdf`](kipps-security-disclosure.pdf), also readable here: [Google Drive (view-only)](https://drive.google.com/file/d/1VPxt6SNhQKfDbfx2nyCNsPxhR6UmLxvo/view?usp=sharing).

## Responsible testing

Every check used a read-only `GET` with my **own** Developer API key, or an unauthenticated route. No other organization's secrets, phone numbers, or webhooks were ever called or used. The reproduction code masks secrets: it prints only field **names and lengths**, never the values.

## Running the reproductions

```bash
export KIPPS_API_KEY=your_own_developer_api_key   # only S1, S3, S4, #12 need this
npm run reproduce            # all findings
npm run reproduce s1         # one finding: s1, s3, s4, 12, 9, 13, 11
```

Findings **#9, #13 and #11** are public-site checks and need no API key.

Each finding is one module in [`src/findings/`](src/findings/); [`src/kipps-client.js`](src/kipps-client.js) holds the shared request helper.

## Findings

### S1 — Global workflow templates expose another tenant's secrets · Medium–High

Any authenticated Kipps account can read `/campaign/workflow-templates/`. The two global templates (`organization: null`) still carry another organization's `webhookSecret` (6), `phoneNumber` (3), and `campaignUuid` (2) inside their workflow nodes.

- **Reproduce:** [`src/findings/workflow-templates-leak.js`](src/findings/workflow-templates-leak.js)
- **Impact:** leaks another org's calling numbers, agent IDs, campaign UUIDs, and 48-character webhook secrets.
- **Fix:** strip `webhookSecret`, `phoneNumber`, `campaignUuid`, `agentId`, `agentName`, `integrationId` and `source_campaign` before publishing global templates; rotate the exposed secrets; and verify campaign ownership on inbound webhook endpoints.

### S3 — Raw Meta Cloud API token returned on GET · Medium

`GET /integrations/whatsapp-user/` returns the connected WhatsApp record with an unmasked `whatsapp_access_token` (466 chars), `whatsapp_webhook_token` (32 chars), and Meta OAuth `code` (472 chars).

- **Reproduce:** [`src/findings/whatsapp-token-leak.js`](src/findings/whatsapp-token-leak.js)
- **Impact:** any holder of a Kipps API key can read the live Meta token and send messages or read WhatsApp Business data straight through Meta, bypassing Kipps' rate limits, billing, and logging.
- **Fix:** mark these fields `write_only=True` so they are never serialized back in a `GET`.

### S4 — CORS reflects any origin with credentials · Medium

Passing an arbitrary `Origin` to the backend reflects it in `Access-Control-Allow-Origin` with `Access-Control-Allow-Credentials: true`.

- **Reproduce:** [`src/findings/cors-origin-reflection.js`](src/findings/cors-origin-reflection.js)
- **Impact:** no active data leak today (the dashboard uses Bearer tokens, not cookies), but it exposes any future cookie- or OAuth-authenticated endpoint.
- **Fix:** replace origin reflection with a strict `CORS_ALLOWED_ORIGINS` allowlist, or set `CORS_ALLOW_CREDENTIALS = False`.

### #12 — Valid Api-Key rejected with a misleading 401 · Low

One valid Developer API key is accepted on `/test/` and the template list, but rejected on the agent, Knowledge Base, and template-create routes with `401 "Authentication credentials were not provided."` — though the docs say an API key "grants full API access."

- **Reproduce:** [`src/findings/api-key-inconsistent-auth.js`](src/findings/api-key-inconsistent-auth.js)
- **Fix:** either enable scoped Api-Key auth on those routes, or return a clear "not supported" error instead of "credentials were not provided."

## Documentation issues

Three are reproduced in code (no key needed):

### #9 — `llms.txt` links to a page that 404s

`GET https://www.kipps.ai/industries/appliances` returns **404** while showing the home page.

- **Reproduce:** [`src/findings/broken-industries-link.js`](src/findings/broken-industries-link.js)
- **Fix:** publish the page or remove the link.

### #13 — `llms.txt` served without a UTF-8 charset

`GET https://www.kipps.ai/llms.txt` is served `text/plain` with **no** `charset=utf-8`, so browsers and crawlers decode its em dashes as `â€"`.

- **Reproduce:** [`src/findings/llms-txt-charset.js`](src/findings/llms-txt-charset.js)
- **Fix:** serve it as `text/plain; charset=utf-8`.

### #11 — Hackathon page server HTML carries stale buttons

`GET https://www.kipps.ai/hackathon` still contains the old "Coming Soon (15 Nov)" markers in its server-rendered HTML, which crawlers read, even though visitors now see "Registration Closed".

- **Reproduce:** [`src/findings/hackathon-stale-buttons.js`](src/findings/hackathon-stale-buttons.js)
- **Fix:** remove them from the server HTML too.

The PDF (§7) also lists visual inconsistencies that are clearer as screenshots than as code: **#5** the Developer API key-count FAQ contradicts itself, **#6** the API reference is named but not linked, **#8** the STT provider list conflicts between `llms.txt` and the docs, and **#10** a stale "coming soon" label on the live Notify Team node.

## Contents

- [`kipps-security-disclosure.pdf`](kipps-security-disclosure.pdf) — full report with masked screenshots
- [`screenshots/`](screenshots/) — live captures; all secrets masked before rendering
- [`src/`](src/) — reproduction code
