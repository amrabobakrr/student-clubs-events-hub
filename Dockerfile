FROM node:22-alpine AS build
WORKDIR /app
COPY server/package*.json ./server/
RUN npm ci --prefix server --omit=dev
COPY client/package*.json ./client/
RUN npm ci --prefix client
COPY client ./client
RUN npm run build --prefix client

FROM node:22-alpine
ENV NODE_ENV=production
ENV PORT=10000
ENV DATA_FILE=/tmp/student-clubs-hub/data.json
WORKDIR /app
COPY --from=build /app/server ./server
COPY --from=build /app/client/dist ./client/dist
USER node
EXPOSE 10000
CMD ["node", "server/index.js"]
