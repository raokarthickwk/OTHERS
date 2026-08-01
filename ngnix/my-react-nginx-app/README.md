

# React Application Deployment with Docker & NGINX

This repository contains a containerized, production-grade setup for a React single-page application (SPA) hosted behind a high-performance NGINX web server using Docker Multi-Stage builds.

---

## 1. Project Architecture

The setup leverages a **Multi-Stage Docker Build** to minimize image size and maximize security:

1. **Stage 1 (Build):** A lightweight Node.js environment installs dependencies and compiles the React application (via Vite) into optimized, static production assets (`dist/`).
2. **Stage 2 (Production):** The Node environment is discarded. The static assets are copied directly into a minimal NGINX Alpine image, which hosts the application on standard HTTP port `80`.

```text
my-react-nginx-app/
├── default.conf         # Custom NGINX routing configuration
├── Dockerfile           # Multi-stage build definitions
└── sample-app/          # Core React application codebase

```

---

## 2. Project Initialization

If you are setting this repository up for the first time and need to initialize the sample React application inside the workspace, run the following command from the root directory (`my-react-nginx-app/`):

```bash
# Initialize a fast, modern React skeleton using Vite
npm create vite@latest sample-app -- --template react

```

*Note: The multi-stage `Dockerfile` is configured to look specifically for the folder named `sample-app/`. If you choose a different application name, make sure to update the paths inside the `Dockerfile` accordingly.*

---

## 3. Configuration Profiles

### `default.conf`

Configures NGINX routing. The `try_files` directive is critical as it passes routing control back to React Router for single-page application paths, preventing `404 Not Found` errors on page refreshes.

```nginx
server {
    listen 80;
    server_name localhost;

    location / {
        root   /usr/share/nginx/html;
        index  index.html index.htm;
        try_files $uri $uri/ /index.html;
    }

    error_page   500 502 503 504  /50x.html;
    location = /50x.html {
        root   /usr/share/nginx/html;
    }
}

```

### `Dockerfile`

Orchestrates the build pipeline and environment isolation.

```dockerfile
# ==========================================
# STAGE 1: Build the React Application
# ==========================================
FROM node:20-alpine AS build
WORKDIR /app

# Copy dependency manifests first to leverage Docker layer caching
COPY sample-app/package*.json ./
RUN npm install

# Copy the remaining React source code and compile
COPY sample-app/ ./
RUN npm run build

# ==========================================
# STAGE 2: Serve the Static Assets with NGINX
# ==========================================
FROM nginx:alpine

# Inject custom configuration into NGINX default include path
COPY default.conf /etc/nginx/conf.d/default.conf

# Copy the compiled production build from Stage 1 into the NGINX web root
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]

```

---

## 4. Deployment and Update Lifecycle

Whenever you modify your code or configurations, execute this sequential pipeline to cleanly tear down, rebuild, and re-launch the application:

1. **Tear Down Existing Container:** Clears out the active or dead container naming block.
```bash
docker rm -f my-react-container

```


2. **Rebuild the Docker Image:** Processes the multi-stage build layers.
```bash
docker build -t react-nginx-app .

```


3. **Launch the Fresh Instance:** Binds the container to port 80 in detached daemon mode.
```bash
docker run -d -p 80:80 --name my-react-container react-nginx-app

```


4. **Confirm Container Status:** Verifies that the NGINX application stabilized successfully.
```bash
docker ps

```


Once verified, the application is accessible locally at `http://localhost`.

---

## 5. Key Troubleshooting Contexts

### Port 80 Blocked (`address already in use`)

If the container fails to start due to a port conflict, look up what process is occupying port 80 on your host system:

```bash
sudo lsof -i :80

```

If a native web server like legacy Apache (`apache2`) is found holding the port, stop and disable it from system boot initialization:

```bash
sudo systemctl stop apache2
sudo systemctl disable apache2

```

### Immediate Container Crash (`Exited (1)`)

If the container boots but disappears from `docker ps`, it likely crashed during startup.

* Inspect all containers (including stopped ones): `docker ps -a`
* Extract the core NGINX crash signature: `docker logs my-react-container`
* *Note: Ensure that global blocks like `events {}` or `http {}` are absent from `default.conf`, as the base NGINX image injects this file directly into an existing global scope.*

---

## 6. Operations Reference

* **Stream live console logs:** `docker logs -f my-react-container`
* **Stop container execution:** `docker stop my-react-container`
* **Start an existing container:** `docker start my-react-container`