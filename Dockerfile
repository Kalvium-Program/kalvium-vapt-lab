FROM node:24-bookworm-slim
ENV NODE_ENV=production HOST=0.0.0.0 PORT=3000 DATABASE_PATH=/app/var/lab.sqlite COOKIE_SECURE=true
WORKDIR /app
COPY --chown=node:node package.json package-lock.json ./
RUN npm ci --omit=dev --ignore-scripts && mkdir -p /app/var && chown node:node /app/var
COPY --chown=node:node server ./server
COPY --chown=node:node public ./public
COPY --chown=node:node data ./data
USER node
EXPOSE 3000
VOLUME ["/app/var"]
CMD ["node", "server/main.mjs"]
