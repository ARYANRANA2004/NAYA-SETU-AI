# Progress · 14 December 2026

Local MVP deployed on 127.0.0.1:8000 using docker compose --env-file /dev/null up --build --wait. The running service uses a persistent Docker volume. External integrations are disabled.

Created backend settings, app factory, API, document utilities, six templates, retrieval, reference data, React frontend, browser and Python tests, runtime requirements, Docker files and documentation. Updated .env.example, .gitignore and README. No private .env edits, commits or pushes.

Ran npm install, npm run build, Ruff, pytest, Playwright, docker compose config/build/up/ps and curl. See TESTING.md for coverage. Sandbox networking blocked npm and stalled the initial FastAPI test client. Approved external execution resolved these. Chromium needed temporary shared libraries under /tmp/nyaya-libs. Updated the test fixture import for the installed Sentence Transformers package. All checks passed on rerun.

Covered package organization, validated settings, reference retrieval and session-based file access. Next priorities are legal review, consented provider testing with synthetic data and hardening described in SECURITY.md.

## Document upgrade · 14 December 2026

Updated the six templates, registry, renderer, FastAPI routes, React draft form, Docker build allowlist and documentation. Added drafting.py and Salary.tsx. Expanded tests for formatting, consent, mandatory details, source preservation, suggested wording and monthly pay. Learned how opt-in generation, deterministic formatting and exact paise arithmetic work together.

Ruff, npm run build, pytest (25 passed) and Playwright (3 passed) succeeded. Rebuilt with docker compose up --build -d --wait using the existing private Gemini settings and WhatsApp disabled. Verified /health, /provider, model equality and six local preview requests. No live Gemini requests were made during this upgrade. No pending test failures. Next check fictional drafts with the intended receiving authority and review any proposed changes to legal wording.

## Ask upgrade · 14 December 2026

Added legal.py, retrieval_data.py and test_guidance.py. Updated retrieval, imports, React Ask UI, styling, Playwright tests and docs. Separated linked law summaries from optional case-specific AI explanations. Verified selected statutory text against official sources and added clarification paths. Ruff, npm run build, pytest (40 passed) and Playwright (4 passed) succeeded. Temporary Chromium libraries were restored under /tmp/nyaya-libs. Rebuilt with docker compose up --build -d --wait. Health and Gemini provider checks passed. A local consumer example returned HTTP 200 with four sources. No live AI call was used. Next review jurisdiction and source updates with a qualified advocate.

## Vercel deployment · 14 December 2026

The public demo at https://nyayasetu-ai-one.vercel.app runs the built frontend and FastAPI in hosted mode. Added api/service.py, vercel.json, .vercelignore, a separate development dependency snapshot, hosted storage behavior and test coverage. Gemini production credentials are server-side. WhatsApp is disabled. The hosted service does not retain file history. Keep examples fictional.

Ran Ruff, TypeScript and Vite build, pytest (42 passed), local Playwright (4 passed), Vercel CLI deployment, live HTTP checks and live Playwright (4 passed). No live model inference was tested in this deployment. Initial GitHub CLI sign-in hit a rate limit and was retried with a newer CLI. Check the GitHub remote and Vercel Git connection before assuming automatic deployment is configured.

## WhatsApp test setup

Added a verification-only stage to api/service.py and backend/app/main.py, typed Meta payload validation in backend/app/whatsapp.py, a warm-instance replay check and text-only local answers. Updated tests, README and webhook documentation. Generated a verification token outside Git and set it as a sensitive Vercel production variable. Ruff and pytest passed (43 cases). Meta app setup, test sender, recipient verification and explicit activation of replies remain pending. No messages were sent.
