# ---- base ----
FROM node:22-bookworm-slim AS base
WORKDIR /app
COPY package*.json ./

# ---- development (hot reload, used by docker-compose) ----
FROM base AS development
RUN npm install
COPY . .
CMD ["npm", "run", "start:dev"]

# ---- builder ----
FROM base AS builder
RUN npm install
COPY . .
RUN npm run build

# ---- production ----
FROM node:22-bookworm-slim AS production
ENV NODE_ENV=production
WORKDIR /app
COPY package*.json ./
RUN npm install --omit=dev && npm cache clean --force
COPY --from=builder /app/dist ./dist
EXPOSE 3000
CMD ["node", "dist/main"]
