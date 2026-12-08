# Stage 1: build the deployable artifact (API + static front end)
FROM node:20-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# Stage 2: small runtime image without dev dependencies
FROM node:20-alpine
ARG APP_VERSION=dev
ENV NODE_ENV=production APP_VERSION=$APP_VERSION
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev && npm cache clean --force
COPY --from=build /app/dist ./dist
# Numeric UID of the built-in "node" user, so Kubernetes can enforce runAsNonRoot
USER 1000
EXPOSE 3000
# Health is checked by the Kubernetes probes (k8s/base/deployment.yaml)
CMD ["node", "dist/server.js"]
