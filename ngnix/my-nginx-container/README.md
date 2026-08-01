Here is a comprehensive, structured set of technical notes designed specifically for your `README.md` or `README.txt` file. It documents everything we covered, from the initial port conflict to the final working architecture.

---

# Dockerized NGINX Setup & Troubleshooting Guide

This guide documents the setup of a high-performance NGINX web server inside a Docker container, including troubleshooting steps for common port binding conflicts on Ubuntu.

## 1. Project Architecture

The setup isolates NGINX inside a lightweight Docker container, map-routing external web traffic smoothly through to the isolated app environment.

* **Host Port:** `80` (Standard HTTP)
* **Container Port:** `80` (NGINX default web root)
* **Base Image:** `nginx:alpine` (Minimal footprint, high security)

---

## 2. Configuration Files

### `nginx.conf`

This file configures the NGINX core behavior inside the container layer.

```nginx
events {
    worker_connections 1024;
}

http {
    include       /etc/nginx/mime.types;
    default_type  application/octet-stream;

    server {
        listen 80;
        server_name localhost;

        location / {
            root   /usr/share/nginx/html;
            index  index.html index.htm;
        }

        error_page   500 502 503 504  /50x.html;
        location = /50x.html {
            root   /usr/share/nginx/html;
        }
    }
}

```

### `Dockerfile`

Instructs Docker how to assemble the container filesystem and dynamically write the landing page.

```dockerfile
# Use the official lightweight NGINX Alpine image
FROM nginx:alpine

# Copy our custom configuration file into the container
COPY nginx.conf /etc/nginx/nginx.conf

# Dynamically generate the default index.html within the container's isolated web root
RUN echo "<h1>NGINX is running cleanly on Port 80!</h1>" > /usr/share/nginx/html/index.html

# Expose port 80 to match our nginx.conf
EXPOSE 80

# Run NGINX in the foreground to keep the container alive
CMD ["nginx", "-g", "daemon off;"]

```

---

## 3. Troubleshooting: Resolving Port 80 Conflicts

During initialization, if you encounter the following daemon failure:

```text
docker: Error response from daemon: ports are not available: listen tcp 0.0.0.0:80: bind: address already in use

```

### Step 1: Identify the Conflict

Locate which process has hooked into the host's HTTP port:

```bash
sudo lsof -i :80

```

*Note: In our environment, a native installation of the legacy Apache web server (`apache2`) was found holding the binding target.*

### Step 2: Clear the Port & Disable the Native Daemon

To prevent the native service from competing with the container infrastructure, shut it down and strip its boot-time execution privileges:

```bash
# Gracefully stop the conflicting web server
sudo systemctl stop apache2

# Prevent the daemon from starting up automatically on system reboot
sudo systemctl disable apache2

```

---

## 4. Build and Deployment Execution Flow

Once the host interface is cleared, execute the compilation and runtime steps sequentially:

1. **Purge Stale Containers:** Ensures clean namespace allocation before re-binding.
Remove any failed or existing containers using the designated application name:

```bash
docker rm -f my-nginx-container

```


2. **Build the Image:** Compiles the Dockerfile and configuration layers into an image.
Execute the build layout targeting the local context folder:

```bash
docker build -t my-custom-nginx .

```


3. **Deploy the Container:** Exposes Host 80 straight to Container 80 in detached mode.
Spin up the newly compiled image as a background daemon:

```bash
docker run -d -p 80:80 --name my-nginx-container my-custom-nginx

```


4. **Verify HTTP Responses:** Confirms the NGINX layer is responding cleanly.
Test access via a local loopback request:

```bash
curl http://localhost

```


---

## 5. Operations & Lifecycle Management Commands

* **Stream active application logs:** `docker logs -f my-nginx-container`
* **Halt background container runtime:** `docker stop my-nginx-container`
* **Restart the application stack:** `docker start my-nginx-container`
* **Verify active container bindings:** `docker ps`