FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

RUN npm run build || true

RUN npm run server:build

EXPOSE 5000


# Install cloudflared (official static binary)
RUN apk add --no-cache curl && \
	curl -L https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-linux-amd64 -o /usr/local/bin/cloudflared && \
	chmod +x /usr/local/bin/cloudflared

# Start both the app and the tunnel together
CMD sh -c "npm run server:prod & cloudflared tunnel --url http://localhost:5000"

