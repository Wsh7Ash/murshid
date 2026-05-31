FROM node:24-alpine
WORKDIR /app
COPY package.json ./
COPY . .
ENV PORT=4101
EXPOSE 4101
CMD ["node", "services/api/server.js"]
