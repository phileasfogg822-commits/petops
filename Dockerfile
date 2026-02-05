FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

# Build Expo web app as static files
RUN npx expo export -p web --output-dir server/public || true

# Build Node.js server
RUN npm run server:build

EXPOSE 5000

CMD ["npm", "run", "server:prod"]

