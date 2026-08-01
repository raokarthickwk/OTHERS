# ==========================================
# STAGE 1: Build the React Application
# ==========================================
FROM node:20-alpine AS build
WORKDIR /app

# Copy dependency manifests first to leverage Docker layer caching
COPY sample-app/package*.json ./
RUN npm install

# Copy the remaining React source code and build it
COPY sample-app/ ./
RUN npm run build

# ==========================================
# STAGE 2: Serve the Static Assets with NGINX
# ==========================================
FROM nginx:alpine

# Copy our custom NGINX configuration
COPY nginx.conf /etc/nginx/nginx.conf

# Copy the compiled production build from Stage 1 into the NGINX folder
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]