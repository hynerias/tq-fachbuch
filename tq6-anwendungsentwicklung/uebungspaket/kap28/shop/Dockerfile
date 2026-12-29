FROM docker.io/library/node:26-alpine AS bau
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build && npm prune --omit=dev

FROM docker.io/library/node:26-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY --from=bau /app/node_modules ./node_modules
COPY --from=bau /app/dist ./dist
COPY package.json ./
USER node
EXPOSE 3000
CMD ["node", "dist/server.js"]
