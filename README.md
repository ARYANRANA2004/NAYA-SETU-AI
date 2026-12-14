# NyayaSetu AI (NAYA-SETU-AI)

[Open the live demo](https://nyayasetu-ai-one.vercel.app) · Use fictional data only.

Local educational portfolio demo for Indian legal information and document drafting. Use fictional records only. A qualified advocate should review all drafts. No filing, certification or legal advice is provided.

## Run locally

From the repository root on Linux with Docker Compose installed, start with integrations disabled and no private environment file. To keep an existing Gemini configuration, use the second command instead.

```sh
docker compose --env-file /dev/null up --build -d --wait
# Existing Gemini setup only
ENABLE_WHATSAPP=false OPENAI_API_KEY= docker compose --env-file .env up --build -d --wait
```

Open [the workspace](http://127.0.0.1:8000) or [API documentation](http://127.0.0.1:8000/docs). Stop with `docker compose --env-file /dev/null stop`. The Docker data volume persists.

1. Draft a Legal Notice, Consumer Complaint, Salary Demand Notice, Police Complaint, RTI Application or Affidavit Draft. Enter fictional facts. Check the type-specific guidance and optional enclosures. Prepare a preview, edit language, confirm your review and export an A4 DOCX or PDF. For a salary demand, optionally calculate the monthly balance and apply it to the form. Check the breakdown again after manual edits.
2. In Review, select the matching type and upload a synthetic PDF or DOCX. Compare the text and suggestion, make corrections and confirm before exporting a new copy. Original layout, tables and signatures are not preserved. Only use DOCX for text outside the PDF character set.
3. Open Ask and try a sample question. For example, describe a defective phone bought online and a refused refund. Read the assessment, linked Indian provisions, practical steps and clarifying questions. Coverage is limited to selected consumer, wages, RTI, police reporting, cheque dishonour, affidavit and legal aid issues. This is a curated reference library without automatic law updates or case-law research.

## Development

Use Python 3.12 and Node 24. From the root, create a local environment with `python3.12 -m venv .venv`. For the lightweight app install `.venv/bin/python -m pip install -r requirements-runtime.txt`. The existing `requirements-dev.txt` is a larger Linux development snapshot including optional ML packages and CUDA. Do not install both sets independently into a working environment.

Run `npm ci && npm run build` in frontend, then `.venv/bin/python -m backend.run` in the root after stopping Docker. Vite development mode uses `npm run dev` and proxies /api to port 8000. For tests see [TESTING](docs/TESTING.md).

## Optional integrations

Use .env.example as a reference. Keep secrets local. Compose loads .env only when the --env-file /dev/null option is omitted. Never print resolved Compose settings containing secrets.

- Set ENABLE_AI=true and AI_MODEL to an available model for the selected provider. Use AI_PROVIDER=gemini with GEMINI_API_KEY for Google Gemini or AI_PROVIDER=openai with OPENAI_API_KEY for OpenAI. The UI requires explicit consent. Gemini uses Google's OpenAI-compatible endpoint. Only the selected provider receives requests. It extracts exact substrings from fictional notes or selects candidate passage IDs. For supported questions it can also suggest how the rules might fit the facts and ask a follow-up question. Check suggestions for misassigned facts. Rendering always uses the selected local template.
- Local Python with the full ML environment can set EMBEDDING_MODEL to an existing trusted local Sentence Transformers model directory. Restart to rebuild the ephemeral Chroma index. The lightweight Docker image uses keyword retrieval.
- WhatsApp text Q&A needs ENABLE_WHATSAPP=true, GRAPH_VERSION (including v), WHATSAPP_ACCESS_TOKEN, WHATSAPP_PHONE_NUMBER_ID, WHATSAPP_VERIFY_TOKEN and META_APP_SECRET. Public webhook delivery requires separately configured secure hosting. The local demo is not exposed publicly.

Read [security limitations](docs/SECURITY.md) before use.


## Optional Gemini wording

Open Improve wording with Gemini below the narrative field. Send passage to Gemini uses one request with the passage, document and field names, and a short public reference. No other form fields are sent by this action. Review the proposed wording for changes to facts and meaning. Accept wording replaces that field and invalidates the old preview. Keep original discards the suggestion. There are no automatic retries or model switches. Preview, fact entry, calculation and export need no AI calls.

The listed fields are drafting prompts, not a determination of legal requirements. Check the receiving authority’s actual form. The app lists enclosures but does not attach them, file complaints, notarise documents or apply signatures.

## Vercel

The Vercel project `nyayasetu-ai` tracks `main` in `ARYANRANA2004/NAYA-SETU-AI`. Push or merge changes into `main` to trigger a production build. Check the Git commit in the [deployment dashboard](https://vercel.com/aryanrana2004s-projects/nyayasetu-ai/deployments) and verify the [live health endpoint](https://nyayasetu-ai-one.vercel.app/api/v1/health) after deployment.

Use the repository root and vercel.json. The static Vite output and the FastAPI function share one origin. requirements.txt is the compact hosted dependency list. For Docker use requirements-runtime.txt. The full development snapshot is requirements-dev.txt.

Configure server-side production variables only. Set RECEIPT_SECRET to a strong random secret to sign the review receipt. Set AI_PROVIDER to gemini, AI_MODEL to the selected model, ENABLE_AI to true and GEMINI_API_KEY to a sensitive variable. Never use frontend environment variables for keys. Do not commit .env files. See [WhatsApp test setup](docs/WHATSAPP.md). Replies are disabled by default.

Hosted requests do not rely on persistent files. The browser holds the most recent 20 exchanges in tab storage. Uploads are limited to 4 MB. Drafts and corrected files download directly. Keep the original and save your downloads. AI access is shared and the per-instance throttle is not a global usage cap. Use fictional data only.
