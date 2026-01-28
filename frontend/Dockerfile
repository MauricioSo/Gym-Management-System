FROM node:20-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./
COPY node_modules ./node_modules

# Build the application
RUN npm run build

# Copy built files
COPY . .

# Expose port
EXPOSE 5173

# Start the application
CMD ["npm", "run", "preview", "--", "--host"]
