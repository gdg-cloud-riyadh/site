FROM node:24-slim AS build
WORKDIR /app
COPY . .
RUN node build.mjs

FROM node:24-slim
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app/dist ./dist
COPY server.mjs package.json ./
USER node
EXPOSE 8080
CMD ["node", "server.mjs"]
