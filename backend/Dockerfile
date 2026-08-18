FROM node:20-alpine
WORKDIR /app

# Installation des dépendances système nécessaires à Prisma
RUN apk add --no-cache openssl

COPY package*.json ./
COPY prisma ./prisma/

RUN npm install
RUN npx prisma generate

COPY . .

EXPOSE 5000

# Script de démarrage : exécute db push, seed puis démarre l'API
CMD ["sh", "-c", "npx prisma db push && npm run seed && npm run dev"]
