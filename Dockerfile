FROM node:24-slim
WORKDIR /srv
COPY package*.json ./
RUN npm ci --ignore-scripts --omit=dev --no-audit --no-fund
COPY client.cjs server.cjs ./
USER node
ENTRYPOINT ["node","server.cjs"]
