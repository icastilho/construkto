# Multi-stage build for Node.js backend
FROM node:22-alpine AS base

# Set working directory
WORKDIR /app

# Install system dependencies for building native modules
RUN apk add --no-cache \
    python3 \
    make \
    g++ \
    postgresql-client

# Copy package files
COPY package*.json ./

# Install dependencies
FROM base AS dependencies

# Install all dependencies including dev dependencies
RUN npm i

# Build stage
FROM dependencies AS build

# Copy source code
COPY . .

# Build TypeScript
RUN npm run build

# Production stage
FROM node:22-alpine AS production

# Set environment
ENV NODE_ENV=production
ENV PORT=3000

# Create app user for security
RUN addgroup -g 1001 -S nodejs && \
    adduser -S construkto -u 1001

# Set working directory
WORKDIR /app

# Install system dependencies for production
RUN apk add --no-cache \
    postgresql-client \
    curl

# Copy package files and install production dependencies only
COPY package*.json ./
RUN npm ci --only=production --ignore-scripts && \
    npm cache clean --force

# Copy built application from build stage
COPY --from=build --chown=construkto:nodejs /app/dist ./dist
COPY --from=build --chown=construkto:nodejs /app/src/database/migrations ./dist/database/migrations
COPY --from=build --chown=construkto:nodejs /app/src/database/seeds ./dist/database/seeds

# Create directories for optional files
RUN mkdir -p /app/scripts /app/docs && \
    chown -R construkto:nodejs /app/scripts /app/docs

# Create uploads directory for file storage
RUN mkdir -p /app/uploads && \
    chown -R construkto:nodejs /app/uploads

# Switch to non-root user
USER construkto

# Expose port
EXPOSE 3000

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=60s --retries=3 \
    CMD curl -f http://localhost:3000/api/v1/health || exit 1

# Default command
CMD ["npm", "start"]

# Development stage (optional, for development use)
FROM dependencies AS development

ENV NODE_ENV=development

# Install development tools
USER root
RUN npm install -g nodemon ts-node

# Copy source code
COPY --chown=node:node . .

# Switch back to node user
USER node

# Expose port and debugger port
EXPOSE 3000 9229

# Start development server
CMD ["npm", "run", "dev"]