# Application architecture

One FastAPI process serves the Vite build and /api/v1. The application factory in backend/app/main.py registers routes, manages SQLite records via SQLAlchemy and scopes access by session. backend/run.py supplies Uvicorn settings. core/config.py reads environment values through Pydantic Settings.

Drafting uses templates.json for the required labels and templates/*.txt for wording. The backend validates fields, supplies an editable preview and requires the title and original values on export. documents.py reads synthetic uploads and renders new files. Original and output bytes stay under storage. SHA-256 checks detect changes before correction or download.

retrieval.py reads nine short reference entries from knowledge_base/processed. Each template uses a type-keyed official reference. Short helpline and reference lookups use keyword overlap or an optional local Sentence Transformers and Chroma index. A follow-up with a pronoun includes the last question for local retrieval. Optional Gemini or OpenAI selection can only return retrieved IDs. The UI displays curated passages rather than unrestricted model prose. The WhatsApp adapter accepts signed text events and reuses local chat.

provider.py selects a fixed API endpoint and the corresponding credential. Failed requests return local results without switching providers.

drafting.py owns section metadata, composition and the optional Gemini wording request. The template controls headings, signature blocks and numbering. documents.py renders the same preview in DOCX and PDF with a repeated draft footer. The salary calculator uses integer paise in the browser. Applying a calculation explicitly copies the results to the editable fields.

For a supported legal issue, legal.py matches topic patterns and supplies the authority titles, URLs, summaries and steps. retrieval.py can request an optional case-specific explanation and question from the configured AI. Numbers, some citation terms and links trigger a local fallback. Previous question text stays local for topic matching. A missing or ambiguous topic prompts clarification.

The Vercel target runs api/service.py with hosted mode enabled. The browser retains tab history and submits the previous question for local follow-up matching. Each download is an immediate response. HMAC-signed review receipts allow correction requests to be processed by a different function instance. Docker retains the original disk and SQLite workflow.
