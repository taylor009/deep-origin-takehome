# Multi-stage Dockerfile for URL Shortener

# Stage 1: Build frontend
FROM node:18-alpine AS frontend-build
WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm ci --only=production
COPY frontend/ ./
RUN npm run build

# Stage 2: Build backend
FROM node:18-alpine AS backend-build
WORKDIR /app/backend
COPY backend/package*.json ./
RUN npm ci --only=production
COPY backend/ ./
RUN npm run build

# Stage 3: Production runtime
FROM node:18-alpine AS production
WORKDIR /app

# Install serve to serve static frontend files
RUN npm install -g serve

# Copy backend build and dependencies
COPY --from=backend-build /app/backend/dist ./backend/dist
COPY --from=backend-build /app/backend/node_modules ./backend/node_modules
COPY --from=backend-build /app/backend/package.json ./backend/

# Copy frontend build
COPY --from=frontend-build /app/frontend/build ./frontend/build

# Expose ports
EXPOSE 3000 3001

# Create startup script
RUN echo '#!/bin/sh\n\
# Start backend\n\
cd /app/backend && node dist/index.js &\n\
BACKEND_PID=$!\n\
\n\
# Start frontend\n\
cd /app/frontend && serve -s build -l 3000 &\n\
FRONTEND_PID=$!\n\
\n\
# Wait for both processes\n\
wait $BACKEND_PID $FRONTEND_PID\n\
' > /app/start.sh && chmod +x /app/start.sh

CMD ["/app/start.sh"]