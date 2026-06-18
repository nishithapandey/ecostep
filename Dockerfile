# ── Stage 1: Build ─────────────────────────────────────────────
FROM node:20-alpine AS builder

WORKDIR /app

# Copy dependency manifests first to leverage Docker layer caching
COPY package*.json ./

# Install all dependencies (including devDependencies for building)
RUN npm ci

# Copy source code
COPY . .

# Build the production bundle
RUN npm run build

# ── Stage 2: Production ───────────────────────────────────────
FROM node:20-alpine

WORKDIR /app

# Copy only the built artifacts and server
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/server.js ./server.js
COPY --from=builder /app/package.json ./package.json

# No dependencies needed — server.js uses only Node.js built-ins

# Expose Cloud Run default port
EXPOSE 8080

# Run the lightweight static server
CMD ["node", "server.js"]
