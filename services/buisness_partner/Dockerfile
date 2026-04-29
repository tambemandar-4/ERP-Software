    FROM node:20-bookworm-slim

    WORKDIR /app

    COPY . .

    RUN npm install

    ENV NODE_ENV=production
    EXPOSE 3000

    CMD ["node", "services/buisness_partner/server.js"]