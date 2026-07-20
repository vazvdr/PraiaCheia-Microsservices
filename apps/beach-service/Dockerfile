FROM node:22-alpine AS builder

WORKDIR /app

COPY package*.json ./

RUN npm ci

COPY . .

RUN npm run build beach-service

FROM node:22-alpine

WORKDIR /app

COPY package*.json ./

RUN npm ci --omit=dev

COPY --from=builder /app/dist ./dist

# Recursos compartilhados
COPY libs/common ./libs/common

EXPOSE 3003

CMD ["node", "dist/apps/beach-service/main.js"]