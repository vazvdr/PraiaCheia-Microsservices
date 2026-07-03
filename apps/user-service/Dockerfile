FROM node:22-alpine AS builder

WORKDIR /app

COPY package*.json ./

RUN npm install

COPY . .

RUN npx prisma generate --schema=apps/user-service/prisma/schema.prisma

RUN npm run build user-service

FROM node:22-alpine

WORKDIR /app

COPY package*.json ./

RUN npm install --omit=dev

COPY apps/user-service/prisma ./apps/user-service/prisma

RUN npx prisma generate --schema=apps/user-service/prisma/schema.prisma

COPY --from=builder /app/dist ./dist

EXPOSE 3001

CMD ["node", "dist/apps/user-service/main.js"]