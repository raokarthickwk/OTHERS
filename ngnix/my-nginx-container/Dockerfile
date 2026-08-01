# Use the official lightweight NGINX Alpine image
FROM nginx:alpine

# Copy our custom configuration file into the container
COPY nginx.conf /etc/nginx/nginx.conf

# Create a simple index.html file to serve
RUN echo "<h1>NGINX is running successfully inside Docker!</h1>" > /usr/share/nginx/html/index.html

# Expose port 8080 to match our nginx.conf
EXPOSE 8080

# Start NGINX in the foreground so the container doesn't exit immediately
CMD ["nginx", "-g", "daemon off;"]