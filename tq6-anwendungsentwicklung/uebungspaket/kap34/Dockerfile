FROM docker.io/library/node:26-alpine
WORKDIR /app
RUN echo '{ "type": "module" }' > package.json && npm install express@5.3.0
COPY angebot.js ./
USER node
CMD ["node", "angebot.js"]
