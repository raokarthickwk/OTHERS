# My Local N8N

A locally installed instance of **n8n**, a powerful workflow automation tool. This repository contains a simple setup using npm scripts and an optional Docker configuration.

---

## 📋 Project Overview

- **Main entry**: `n8n` (installed via npm)
- **Node engine**: `>=18.0.0`
- **Scripts**:
  - `preinstall` – Ensures system build tools are present.
  - `install-n8n` – Installs the latest `n8n` version with legacy peer dependencies.
  - `start` – Launches n8n.
- **Dockerfile** – Provides a containerised way to run n8n.

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** (v18 or newer) – see the `engines` field in `package.json`.
- **npm** (comes with Node).
- **Docker** (optional, for containerised execution).

### Installation

```bash
# Install project dependencies (including n8n) using the npm script defined in package.json
npm run install-n8n@latest --legacy-peer-deps
```

### Running the application

```bash
# Start n8n locally
npm start
```

The workflow UI will be available at `http://localhost:5678`.

---

## 🐳 Docker Support

A ready‑to‑use **Dockerfile** is included.

### Build the image

```bash
docker build -t my-local-n8n .
```

### Run the container

```bash
docker run -p 5678:5678 my-local-n8n
```

The container exposes port **5678**, which maps to the n8n web UI.

---

## 📂 Repository Structure

```
.
├─ Dockerfile          # Docker build definition
├─ README.md           # 📄 This file
├─ package.json        # npm configuration and scripts
└─ (other project files…)
```

---

## 🛠️ Customisation

You can modify the **npm scripts** in `package.json` or extend the Dockerfile to suit your deployment needs.

---

## 📄 License

This project is provided **as‑is**. Add your preferred license here.

---

*Generated on 2026‑06‑01*
