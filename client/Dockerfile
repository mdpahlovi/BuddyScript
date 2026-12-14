# ===== Build =====
FROM node:lts-slim AS build

WORKDIR /app
ENV NPM_CONFIG_UPDATE_NOTIFIER=false

# Install dependencies
COPY package.json package-lock.json ./
RUN npm ci

COPY . .

ARG VITE_APP_SERVER
ENV VITE_APP_SERVER=${VITE_APP_SERVER}

RUN npm run build

# ===== Production =====
FROM nginx:alpine AS production

# Nginx config
RUN rm -f /etc/nginx/conf.d/default.conf
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Static files
COPY --from=build /app/dist /usr/share/nginx/html
COPY docker-entrypoint.d/env.sh /docker-entrypoint.d/env.sh
RUN chmod +x /docker-entrypoint.d/env.sh

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
