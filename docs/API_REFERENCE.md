# HTTP API

Prefix all paths with /api/v1. See /docs for interactive schemas. The browser sends Authorization with Bearer followed by a random 64-character lowercase hex session token on protected routes.

| Method | Path | Purpose |
|---|---|---|
| GET | /provider | Configured AI provider name or null. Does not authenticate credentials. |
| GET | /health | Public liveness check |
| GET | /documents/types | Six approved definitions, required fields and sources |
| POST | /documents/intake | Suggest fields from consented fictional notes |
| POST | /documents/generate | Preview with type_id and fields. Include preview and format for export |
| GET | /documents/{key}/download | Download an owned draft |
| POST | /analysis?type_id=... | Multipart file field named file |
| POST | /corrections | Supply original_id, text, confirm true and format |
| GET | /chat | Latest 20 exchanges in session |
| POST | /chat | Question and optional consent |
| GET / POST | /whatsapp/webhook | Verification challenge and signed events |

GET /documents/types now supplies optional fields, a narrative label, a review reminder and optional reference link per type. Send optional values in fields. Maximum 4,000 characters per field and 22,000 in total.

POST /documents/wording accepts type_id, text and consent set to true. It returns a suggestion without editing the source. Only Gemini is supported for this action. HTTP 409 indicates unavailable configuration. HTTP 422 covers invalid input, rejected output or unsuccessful service responses. Preview and export remain available locally.

POST /chat keeps answer, mode and sources for existing clients. A supported issue also returns topic, issue and sections with heading and text, plus context when the previous question supplied the topic. consent defaults to false. The UI renders the official titles and links from sources. The answer field contains the plain text equivalent for messaging clients.

Hosted mode adds hosted=true to GET /provider. Export POSTs return attachments directly. Review returns a session-bound receipt as original_id. GET /chat returns an empty list, and POST /chat accepts previous as an optional question. WhatsApp verification requires WHATSAPP_VERIFY_TOKEN. Replies separately require ENABLE_WHATSAPP and Meta credentials.
