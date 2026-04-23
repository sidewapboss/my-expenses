# Use an official Node.js LTS image
FROM mirror.gcr.io/library/node:20

# Set working directory
WORKDIR /me-expenses-api

# Create uploads dir (ensure writable)
#RUN mkdir -p /app/uploads

# Copy package files first (for better caching)
COPY package*.json ./

# Install dependencies (use production mode)
RUN npm install --omit=dev

# Copy the rest of the application
COPY . .

# Expose port (Dokploy will map this)
EXPOSE 3000

# Start the application
CMD ["npm", "start"]
