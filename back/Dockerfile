FROM node:20-alpine

WORKDIR /app

# Copy package files and install dependencies
COPY package*.json ./
RUN npm install

# Copy all application files
COPY . .

# Verify important directories exist
RUN ls -la && \
    test -d migrations && echo " migrations folder found" || echo " migrations folder missing" && \
    test -d utils && echo " utils folder found" || echo " utils folder missing" && \
    test -f utils/migrate.js && echo " migrate.js found" || echo " migrate.js missing"

EXPOSE 3000

CMD ["node", "server.js"]
