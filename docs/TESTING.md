# Verification

From the root with the full development environment run:

```sh
.venv/bin/ruff check backend tests
.venv/bin/python -m pytest -q
cd frontend
npm ci
npm run build
npx playwright install chromium --only-shell
npx playwright test
```

Expect 40 passing Python cases and four passing browser workflows. The optional vector case skips when ML packages are unavailable. Chromium requires its Linux shared libraries. Playwright starts a temporary loopback app on port 8765.

The six types and two export formats exercise preview, export, isolation, parsing, confirmation and integrity. Other tests check invalid inputs, unauthenticated access, chat persistence, mocked Gemini routing, OpenAI consent and ID filtering, signed WhatsApp events and offline Chroma retrieval using a tiny bag-of-words fixture. The browser drafts an RTI application, reviews a DOCX, exports a corrected PDF, asks about NALSA and checks narrow-screen width.

The latest run passed all 40 Python tests, four browser tests, Ruff and frontend build. Docker Compose reported healthy and the root, health and types endpoints returned expected content. External provider delivery, a trained semantic model and legal correctness were not tested.

Draft upgrade tests cover type-specific fields, annexures, numbered facts, A4 and pagination, consent, changed amounts, Gemini acceptance and two months of salary arithmetic. Gemini was mocked.

Ask tests exercise seven issue outlines, unsupported questions, fabricated citations, context, mock consent and a browser flow checking the official consumer rules link. No live generation request was made.

Hosted deployment checks added two Python cases for direct downloads, correction receipts and stateless chat across separate app instances. The full suite now passes 42 tests. Run the public browser checks from frontend with TEST_BASE_URL=https://nyayasetu-ai-one.vercel.app npx playwright test. The four workflows use synthetic examples and mock the Gemini wording request.

WhatsApp pilot checks bring the suite to 43 cases. TestClient verifies challenge success, invalid tokens, disabled POST, HMAC validation and a duplicate signed message with mocked transport. Production challenge checks must suppress query parameters and secret values in output.
