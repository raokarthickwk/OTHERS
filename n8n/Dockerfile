# ==========================================
# STAGE 1: Build & Compile everything
# ==========================================
FROM node:20-bookworm-slim AS builder

# Install the exact compilation tools node-gyp needs for isolated-vm
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    python3 \
    && rm -rf /var/lib/apt/lists/*

# Install n8n globally (compiling isolated-vm smoothly here)
RUN npm install -g n8n@latest --legacy-peer-deps --unsafe-perm


# ==========================================
# STAGE 2: Final Production Runtime
# ==========================================
FROM node:20-bookworm-slim

# Install your custom runtime CLI utilities
RUN apt-get update && apt-get install -y --no-install-recommends \
    curl \
    jq \
    openssh-client \
    nano \
    && rm -rf /var/lib/apt/lists/*

# Copy the pre-compiled n8n stack directly from the builder stage
COPY --from=builder /usr/local/lib/node_modules /usr/local/lib/node_modules
COPY --from=builder /usr/local/bin /usr/local/bin

# Expose interface port
EXPOSE 5678

CMD ["n8n"]