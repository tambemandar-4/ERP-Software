FROM node:20-bookworm-slim

WORKDIR /app

COPY package*.json ./
COPY services/api-gateway/package*.json ./services/api-gateway/
COPY packages/shared/package*.json ./packages/shared/

RUN npm install

COPY services/api-gateway ./services/api-gateway
COPY packages/shared ./packages/shared

WORKDIR /app/services/api-gateway

CMD ["node", "server.js"]