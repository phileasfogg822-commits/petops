FROM node:18-alpine

ARG USE_DIST=0

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .

# Build Expo web app as static files
RUN if [ "$USE_DIST" = "1" ] && [ -d dist ]; then \
			mkdir -p server/public ; \
			cp -r dist/* server/public/ ; \
		else \
			npx expo export -p web --output-dir server/public ; \
		fi

# Build Node.js server
RUN npm run server:build

EXPOSE 5000

CMD ["npm", "run", "server:prod"]

