Here is the updated, exhaustive `README.md` file for your full-stack Docker environment. This documentation is written as if you are setting up both the **Frontend** and **Backend** applications completely from scratch, alongside the NGINX Reverse Proxy orchestrator.

---

# Full-Stack Deployment: React, Node.js, and NGINX with Docker Compose

This repository outlines a production-grade, containerized full-stack architecture. It features a modern React single-page application (SPA) and an Express API backend, securely organized inside an isolated Docker virtual network and served via an NGINX Reverse Proxy.

---

## 1. System Architecture & Traffic Flow

Instead of exposing multiple ports to the public internet, this design uses NGINX as the sole entry point (Ingress Gateway) on standard HTTP port `80`.

* **Public facing:** Only the `reverse-proxy` container maps its port (`80:80`) to the host machine.
* **Private cluster:** The `frontend` and `backend` containers remain hidden from the outside world, communicating entirely through Docker's internal DNS network routing.

```text
                  [ Public Browser Traffic ]
                              │ (Port 80)
                              ▼
                ┌───────────────────────────┐
                │   NGINX Reverse Proxy     │
                │ (network-ingress-proxy)   │
                └─────────────┬─────────────┘
                              │
            ┌─────────────────┴─────────────────┐
            ▼ (/api/*)                          ▼ (/*)
┌───────────────────────┐           ┌───────────────────────┐
│  Express API Backend  │           │    React Frontend     │
│ (express-backend-api) │           │ (react-frontend-app)  │
│    Internal: 5000     │           │     Internal: 80      │
└───────────────────────┘           └───────────────────────┘

```

---

## 2. Comprehensive Step-by-Step Scratch Build

### Step 2.1: Workspace Structure

Create the absolute directory hierarchy from an empty project folder:

```text
my-react-nginx-app/
├── docker-compose.yml       # Orchestrates the multi-container stack
├── nginx.conf               # Global reverse proxy configuration
├── frontend/                # Frontend application workspace
│   ├── Dockerfile
│   └── default.conf         # Local NGINX config for serving static React files
└── backend/                 # Backend application workspace
    ├── Dockerfile
    ├── package.json
    └── server.js

```

---

### Step 2.2: Build the Backend from Scratch

1. Navigate into the root folder, create a `backend` directory, and initialize a node app:
```bash
mkdir backend && cd backend

```


2. Create `backend/package.json`:
```json
{
  "name": "sample-backend",
  "version": "1.0.0",
  "main": "server.js",
  "dependencies": {
    "express": "^4.19.2"
  }
}

```


3. Create the API application file `backend/server.js`:
```javascript
const express = require('express');
const app = express();
const PORT = 5000;

app.get('/api/v1/status', (req, res) => {
    res.json({
        status: "Healthy",
        timestamp: new Date(),
        message: "Hello from the secure Node.js backend container!"
    });
});

app.listen(PORT, () => {
    console.log(`Backend service processing traffic on port ${PORT}`);
});

```


4. Create the runtime recipe `backend/Dockerfile`:
```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
EXPOSE 5000
CMD ["node", "server.js"]

```



---

### Step 2.3: Build the Frontend from Scratch

1. Return to the root folder and leverage Vite to scaffold a React boilerplate:
```bash
cd ..
npm create vite@latest frontend -- --template react
cd frontend

```


2. Rewrite the application module `frontend/src/App.jsx` to dynamically fetch from our proxy network:
```jsx
import { useState, useEffect } from 'react'

function App() {
  const [backendData, setBackendData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Relative path relies on NGINX proxy interception
    fetch('/api/v1/status')
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
        return res.json();
      })
      .then((data) => {
        setBackendData(data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      backgroundColor: '#121214', margin: 0, padding: '20px', boxSizing: 'border-box',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
    }}>
      <div style={{
        background: '#1e1e24', padding: '40px', borderRadius: '16px', maxWidth: '550px',
        width: '100%', boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4)', textAlign: 'center', border: '1px solid #2a2a32'
      }}>
        <h1 style={{ fontSize: '2.5rem', color: '#ffffff', margin: '0 0 8px 0', lineHeight: '1.2' }}>React + NGINX</h1>
        <h2 style={{ fontSize: '1.8rem', color: '#646cff', margin: '0 0 16px 0', lineHeight: '1.2' }}>& Node.js Stack</h2>
        <p style={{ color: '#a1a1aa', fontSize: '0.95rem', margin: '0 0 32px 0' }}>Hosted via NGINX reverse proxy & fetching cluster data.</p>

        <div style={{ background: '#18181b', padding: '24px', borderRadius: '12px', textAlign: 'left', border: '1px solid #27272a' }}>
          <h3 style={{ color: '#ffffff', margin: '0 0 16px 0', borderBottom: '1px solid #27272a', paddingBottom: '10px' }}>Backend Status</h3>
          {loading && <p style={{ color: '#a1a1aa' }}>🔄 Fetching cluster details...</p>}
          {error && <p style={{ color: '#ef4444' }}>❌ Connection Error: {error}</p>}
          {backendData && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div><strong style={{ color: '#a1a1aa' }}>Status: </strong><span style={{ color: '#10b981', background: 'rgba(16, 185, 129, 0.1)', padding: '2px 8px', borderRadius: '4px' }}>{backendData.status}</span></div>
              <div><strong style={{ color: '#a1a1aa' }}>Message: </strong><span style={{ color: '#e4e4e7', fontStyle: 'italic' }}>"{backendData.message}"</span></div>
              <div><strong style={{ color: '#a1a1aa' }}>Time: </strong><code style={{ background: '#27272a', padding: '2px 6px', borderRadius: '4px', color: '#fda4af' }}>{new Date(backendData.timestamp).toLocaleTimeString()}</code></div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
export default App

```


3. Create `frontend/default.conf` to configure standard SPA file fallbacks inside the frontend container asset host:
```nginx
server {
    listen 80;
    server_name localhost;

    location / {
        root   /usr/share/nginx/html;
        index  index.html index.htm;
        try_files $uri $uri/ /index.html;
    }
}

```


4. Create the Production Multi-Stage build file `frontend/Dockerfile`:
```dockerfile
# Stage 1: Build compilation
FROM node:20-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

# Stage 2: Minimal Web Server distribution
FROM nginx:alpine
COPY default.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]

```



---

### Step 2.4: Setup Global Orchestration Configuration

Move back out to the root workspace directory (`my-react-nginx-app/`).

1. Define the primary system router configuration `nginx.conf`:
```nginx
events { worker_connections 1024; }

http {
    include       /etc/nginx/mime.types;
    default_type  application/octet-stream;

    server {
        listen 80;
        server_name localhost;

        # Forward all traffic matching /api to the Express App container
        location /api/ {
            proxy_pass http://backend:5000;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
        }

        # Forward all other traffic to the Static NGINX Front-end container
        location / {
            proxy_pass http://frontend:80;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
        }
    }
}

```


2. Construct the centralized multi-service descriptor `docker-compose.yml`:
```yaml
version: '3.8'

services:
  reverse-proxy:
    image: nginx:alpine
    container_name: network-ingress-proxy
    ports:
      - "80:80"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf:ro
    depends_on:
      - frontend
      - backend

  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile
    container_name: react-frontend-app

  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
    container_name: express-backend-api

```



---

## 3. Orchestration & Deployment Commands

Run these core operational commands from your root project space:

* **Launch Complete Stack (From clean state):**
```bash
docker compose up -d --build

```


* **Target Rebuild (Only modify Frontend styles/logic):**
```bash
docker compose up -d --build frontend

```


* **Target Rebuild (Only modify Backend routes/controllers):**
```bash
docker compose up -d --build backend

```


* **Tear down stack resources:**
```bash
docker compose down

```



---

## 4. Systems Validation & Diagnostic Tools

### Local Network Verification

Once the micro-services stabilize, run validation checks directly against your host environment:

* **Web UI Access:** Open `http://localhost/` inside any web browser.
* **Rest Interface Check:** Run `curl -i http://localhost/api/v1/status`. You should see an `HTTP/1.1 200 OK` header accompanied by the clean JSON object generated inside the node runtime container.

### Port Conflicts

If execution halts because port 80 is claimed on your local machine, run the following to discover the blocking process:

```bash
sudo lsof -i :80

```

If an absolute legacy process (like standard Apache or a system NGINX agent) is running natively, isolate it:

```bash
sudo systemctl stop apache2 nginx 2>/dev/null || true

```