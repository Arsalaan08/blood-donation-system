# Use official Node.js runtime as base image - use newer version for better crypto support
FROM node:20-alpine

# Set working directory
WORKDIR /app

# Install build dependencies
RUN apk add --no-cache python3 make g++ openssl openssl-dev

# Copy package.json and package-lock.json
COPY package*.json ./

# Install dependencies
RUN npm install --no-optional

# Copy the rest of the application code
COPY . .

# Expose the port (default 5000)
EXPOSE 5000

# Start the application with NODE_OPTIONS in the command
CMD ["node", "--openssl-legacy-provider", "server.js"]
