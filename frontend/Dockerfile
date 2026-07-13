# Build stage
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
# We must specify the API base URL for production build if it differs,
# but our Vite proxy handles '/api/v1' during dev.
# For production, we assume the backend and frontend run on the same origin via a reverse proxy (like Nginx),
# or we use relative paths. Our axios config uses relative path '/api/v1', so Nginx will proxy it.
RUN npm run build

# Serve stage
FROM nginx:alpine
# Copy built assets to Nginx
COPY --from=builder /app/dist /usr/share/nginx/html

# Copy custom Nginx configuration to handle React Router and API proxying
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
