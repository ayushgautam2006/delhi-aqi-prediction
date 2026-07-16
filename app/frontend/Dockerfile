# ── Stage 1: Build ────────────────────────────────────────────────────────────
FROM node:20-alpine AS builder
WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .

# next.config.js has output:'standalone' so Next.js produces a self-contained bundle
RUN npm run build

# ── Stage 2: Lean runtime image ───────────────────────────────────────────────
FROM node:20-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
# API_URL is injected at runtime by Render (or docker-compose).
# It points the server-side proxy route to the FastAPI backend.
# The browser never sees this value — it only calls the relative /api/predict.
ENV API_URL=http://localhost:8000

# Standalone output: only the files needed to serve the app
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static

# Optional: public may not exist in some apps
RUN mkdir -p ./public

# model_config.json is read server-side by loadModelConfig() at startup
COPY --from=builder /app/model ./model

EXPOSE 3000
ENV PORT=3000
ENV HOSTNAME=0.0.0.0

CMD ["node", "server.js"]
