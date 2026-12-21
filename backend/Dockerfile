FROM node:24-alpine
WORKDIR /app
COPY --chown=node:node package.json app.js ./
COPY --chown=node:node src ./src
RUN mkdir -p /app/data && chown node:node /app/data
USER node
ENV HOST=0.0.0.0 PORT=3000 DB_PATH=/app/data/estoque.sqlite DEMO_SEED=1
EXPOSE 3000
CMD ["node","app.js"]
