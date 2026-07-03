# Use a small Node base image
FROM node:20-alpine

# Create app directory
WORKDIR /app

# Install system deps (optional but useful for builds)
RUN apk add --no-cache git

# Copy package files first (for better caching)
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy the rest of the project
COPY . .

# Build step (if project has one)
# Comment out if not needed
RUN npm run build || true

# Server listens on PORT (defaults to 3000)
EXPOSE 3000

# Start the application server on container startup
CMD ["npm", "start"]
