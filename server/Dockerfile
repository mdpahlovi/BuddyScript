# ===== Build =====
FROM node:lts-slim AS build

WORKDIR /app
ENV NPM_CONFIG_UPDATE_NOTIFIER=false

# Install dependencies
COPY package.json package-lock.json ./
RUN npm ci

COPY . .

RUN npx prisma generate
RUN npm run build

# ===== Production =====
FROM node:lts-slim AS production

WORKDIR /app
ENV NPM_CONFIG_UPDATE_NOTIFIER=false

# Install dependencies
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

# Prisma CLI is needed at runtime for `prisma migrate deploy`.
RUN npm install --no-save "prisma@$(node -p "require('./package.json').devDependencies.prisma")"

COPY --from=build /app/dist              ./dist
COPY --from=build /app/prisma            ./prisma
COPY --from=build /app/prisma.config.ts  ./prisma.config.ts
COPY --from=build /app/docker-entrypoint.sh /usr/local/bin/docker-entrypoint.sh

RUN chmod +x /usr/local/bin/docker-entrypoint.sh

EXPOSE 4000

ENTRYPOINT ["docker-entrypoint.sh"]
CMD ["node", "dist/main"]
