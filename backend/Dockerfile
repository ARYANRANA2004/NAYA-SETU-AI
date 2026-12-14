FROM node:24-bookworm-slim AS ui
WORKDIR /ui
COPY frontend/package*.json ./
RUN npm ci --no-audit --no-fund
COPY frontend/ ./
RUN npm run build
FROM python:3.12-slim
WORKDIR /app
COPY requirements-runtime.txt ./
RUN pip install --no-cache-dir -r requirements-runtime.txt && pip check
COPY backend/ backend/
COPY knowledge_base/processed/ knowledge_base/processed/
COPY --from=ui /ui/dist frontend/dist
RUN useradd --create-home app && mkdir storage && chown app storage
USER app
ENV APP_HOST=0.0.0.0 PYTHONDONTWRITEBYTECODE=1
EXPOSE 8000
CMD ["python","-m","backend.run"]
