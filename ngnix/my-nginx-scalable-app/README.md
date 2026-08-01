
# High-Availability Full-Stack Architecture: React, Express, and NGINX Load Balancer

This project outlines a scalable, resilient full-stack application architecture. By utilizing NGINX's `upstream` module, incoming public traffic is distributed across multiple instances of an Express API backend, ensuring zero-downtime high availability.

---

## 1. System Architecture & Traffic Routing

* **Single Entry Ingress:** The `reverse-proxy` container is the only service that exposes a port (`80:80`) to the public host machine.
* **Load Balancing Cluster:** NGINX handles traffic distribution natively. Frontend requests serve static React bundles, while `/api/` traffic is balanced dynamically between two discrete Node.js backend nodes.
* **Failover Resiliency:** If one backend container crashes, NGINX silently isolates it and routes traffic exclusively to the healthy node.

```text
                      [ Public User Traffic ]
                                 │ (Port 80)
                                 ▼
                   ┌───────────────────────────┐
                   │    NGINX Reverse Proxy    │
                   │  (network-ingress-proxy)  │
                   └─────────────┬─────────────┘
                                 │
            ┌────────────────────┴────────────────────┐
            ▼ (/*)                                    ▼ (/api/*)
┌───────────────────────┐                 ┌───────────────────────────────┐
│    React Frontend     │                 │    NGINX Upstream Cluster     │
│ (react-frontend-app)  │                 └───────────────┬───────────────┘
│    Internal: 80       │                                 │
└───────────────────────┘                ┌────────────────┴────────────────┐
                                         ▼                                 ▼
                           ┌───────────────────────────┐     ┌───────────────────────────┐
                           │    Express API Node 1     │     │    Express API Node 2     │
                           │  (express-backend-api-1)  │     │  (express-backend-api-2)  │
                           │      Internal: 5000       │     │      Internal: 5000       │
                           └───────────────────────────┘     └───────────────────────────┘

```

---

## 2. Directory Tree Blueprint

Initialize your root directory (`my-scalable-app`) and set up the following structural components:

```text
my-scalable-app/
├── docker-compose.yml       # Production environment orchestrator
├── nginx.conf               # Load-balancer & ingress router configuration
├── frontend/                # Frontend application workspace
│   ├── Dockerfile           # Multi-stage production build recipe
│   └── default.conf         # NGINX single-page application router
└─ backend/                 # Backend application workspace
    ├── Dockerfile
    ├── package.json
    └── server.js

```

---

## 3. Step-by-Step Scratch Build Implementation

### Step 3.1: Build the Backend Applications

1. Create a `backend` directory in your root folder:
```bash
mkdir backend && cd backend

```


2. Create `backend/package.json` to define dependencies:
```json
{
  "name": "load-balanced-backend",
  "version": "1.0.0",
  "main": "server.js",
  "dependencies": {
    "express": "^4.19.2"
  }
}

```


3. Create the web app server module `backend/server.js`. This code pulls the `INSTANCE_NAME` from the environment to log exactly which server handles the request:
```javascript
const express = require('express');
const app = express();
const PORT = 5000;

const instanceName = process.env.INSTANCE_NAME || "Default_Backend_Node";

app.get('/api/v1/status', (req, res) => {
    res.json({
        status: "Healthy",
        timestamp: new Date(),
        servedBy: instanceName,
        message: "Hello from a highly available load-balanced cluster!"
    });
});

app.listen(PORT, () => {
    console.log(`${instanceName} is processing traffic on port ${PORT}`);
});

```


4. Create the pipeline runtime `backend/Dockerfile`:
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

### Step 3.2: Build the Frontend Application

1. Return to the root folder and scaffold a new React application utilizing Vite:
```bash
cd ..
npm create vite@latest frontend -- --template react
cd frontend

```


2. Replace the contents of `frontend/src/App.jsx` with a clean, grid-aligned status UI configured to pull application statistics dynamically:
```jsx
import { useState, useEffect } from 'react'

function App() {
  const [backendData, setBackendData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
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
        <h2 style={{ fontSize: '1.8rem', color: '#646cff', margin: '0 0 16px 0', lineHeight: '1.2' }}>Cluster Ecosystem</h2>

        <div style={{ background: '#18181b', padding: '24px', borderRadius: '12px', textAlign: 'left', border: '1px solid #27272a', marginTop: '24px' }}>
          <h3 style={{ color: '#ffffff', margin: '0 0 16px 0', borderBottom: '1px solid #27272a', paddingBottom: '10px' }}>Cluster Metrics</h3>
          {loading && <p style={{ color: '#a1a1aa' }}>🔄 Querying internal ingress paths...</p>}
          {error && <p style={{ color: '#ef4444' }}>❌ Cluster Error: {error}</p>}
          {backendData && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '0.95rem' }}>
              <div><strong style={{ color: '#a1a1aa' }}>Node Health: </strong><span style={{ color: '#10b981', background: 'rgba(16, 185, 129, 0.1)', padding: '2px 8px', borderRadius: '4px' }}>{backendData.status}</span></div>
              <div><strong style={{ color: '#a1a1aa' }}>Routing Node: </strong><code style={{ background: '#27272a', padding: '2px 6px', borderRadius: '4px', color: '#646cff', fontWeight: 'bold' }}>{backendData.servedBy}</code></div>
              <div><strong style={{ color: '#a1a1aa' }}>Payload: </strong><span style={{ color: '#e4e4e7', fontStyle: 'italic' }}>"{backendData.message}"</span></div>
              <div><strong style={{ color: '#a1a1aa' }}>Server Time: </strong><code style={{ background: '#27272a', padding: '2px 6px', borderRadius: '4px', color: '#fda4af' }}>{new Date(backendData.timestamp).toLocaleTimeString()}</code></div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
export default App

```


3. Create `frontend/default.conf` to configure standard SPA routing support inside the React micro-container:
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


4. Create the final Multi-Stage production image configuration `frontend/Dockerfile`:
```dockerfile
# Stage 1: Build & compilation
FROM node:20-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

# Stage 2: Distribute compiled assets via NGINX
FROM nginx:alpine
COPY default.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]

```



---

### Step 3.3: Global Reverse Proxy & Load Balancer Setup

Return to your root directory (`my-scalable-app/`).

1. Define `nginx.conf`. The `upstream` directive declares the balancing target containing our application cluster nodes:
```nginx
events { worker_connections 1024; }

http {
    include       /etc/nginx/mime.types;
    default_type  application/octet-stream;

    upstream backend_nodes {
        # least_conn sends new connections to the backend server with fewer active connections
        least_conn; 

        # Explicit references to internal container host paths
        server backend1:5000 max_fails=3 fail_timeout=10s;
        server backend2:5000 max_fails=3 fail_timeout=10s;
    }

    server {
        listen 80;
        server_name localhost;

        location /api/ {
            proxy_pass http://backend_nodes;

            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;

            # Fast heartbeat timeouts for fluid connection drops
            proxy_connect_timeout       3s;
            proxy_send_timeout          10s;
            proxy_read_timeout          10s;
        }

        location / {
            proxy_pass http://frontend:80;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
        }
    }
}

```


2. Build out the cluster definition manifest `docker-compose.yml` to launch everything at once:
```yaml
version: '3.8'

services:
  # Main Load Balancer Entry Point
  reverse-proxy:
    image: nginx:alpine
    container_name: network-ingress-proxy
    ports:
      - "80:80"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf:ro
    depends_on:
      - frontend
      - backend1
      - backend2

  # Static Content Web Server
  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile
    container_name: react-frontend-app

  # API Microservice Cluster - Instance 1
  backend1:
    build:
      context: ./backend
      dockerfile: Dockerfile
    container_name: express-backend-api-1
    environment:
      - INSTANCE_NAME=Backend_Instance_1

  # API Microservice Cluster - Instance 2 (HA Backup/Round-Robin Node)
  backend2:
    build:
      context: ./backend
      dockerfile: Dockerfile
    container_name: express-backend-api-2
    environment:
      - INSTANCE_NAME=Backend_Instance_2

```



---

## 4. Execution & High-Availability Validation

### Launch the Cluster

From your root folder, execute a complete cached teardown followed by a parallel multi-stage deployment build:

```bash
docker compose down && docker compose up -d --build

```

### Validate Load Balancing Mechanics

Open your web browser and navigate to `http://localhost`. As you refresh your page, observe the text fields in the grey **Cluster Metrics** box. The values assigned to the `Routing Node` parameter will alternate dynamically back and forth between:

* `Backend_Instance_1`
* `Backend_Instance_2`

### Validate Failover Mechanics

To see high availability in action, simulate a runtime infrastructure failure by turning off the first API instance completely:

```bash
docker stop express-backend-api-1

```

Refresh the frontend application at `http://localhost`. The application continues to process traffic seamlessly without throwing any error messages or crashing, because NGINX instantly shifts 100% of incoming connections over to the remaining active node (`Backend_Instance_2`).