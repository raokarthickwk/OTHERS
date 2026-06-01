# RabbitMQ Demo Project

## 📖 Overview

This repository contains a minimal **RabbitMQ** client‑provider demo built with **Node.js**. It demonstrates how a **provider** service publishes messages to a RabbitMQ exchange and how a **client** service consumes them.

The project layout:
```
RABITMQ/
├─ client-app/   # Consumes messages
│   ├─ package.json
│   └─ index.js
├─ provider-app/ # Publishes messages
│   ├─ package.json
│   └─ index.js
└─ README.md     # <‑‑ You are here
```

Both applications are independent Node.js services that communicate via a RabbitMQ broker. The broker can be run locally (e.g., via Docker) or connected to a remote instance.

---

## ✅ Prerequisites

- **Node.js** (>= 18) and **npm** – to install dependencies and run the services.
- **RabbitMQ server** – either installed locally or run via Docker. The default connection URL is `amqp://localhost`.
- **Git** – for version control (optional).

### Installing RabbitMQ (Docker)
If you don’t have RabbitMQ installed, the quickest way is using Docker:
```bash
docker run -d --name rabbitmq \
  -p 5672:5672 -p 15672:15672 \
  rabbitmq:3-management
```
- The broker will be reachable at `amqp://localhost:5672`.
- Management UI is available at <http://localhost:15672> (user: `guest`, password: `guest`).

---

## 📦 Setup

1. **Clone the repository** (if you haven’t already):
```bash
git clone https://github.com/yourusername/OTHERS.git
cd OTHERS/RABITMQ
```
2. **Install dependencies for each app**:
```bash
# Provider app
cd provider-app
npm install

# Client app (in a new terminal)
cd ../client-app
npm install
```

---

## 🚀 Running the Demo

Open **two terminal windows** – one for the provider, one for the client.

1. **Start the provider** (publishes a message every few seconds):
```bash
cd provider-app
npm start
```
   The script will connect to RabbitMQ, declare an exchange, and publish messages.

2. **Start the client** (listens for messages):
```bash
cd client-app
npm start
```
   You should see incoming messages printed to the console.

> **Tip**: If you run the apps in a different order, they will still connect once the broker is up; the client will receive messages that are published after it’s subscribed.

---

## 🛠️ Customisation

- **Exchange/Queue names** – edit `index.js` in each app to change `exchange`, `routingKey`, or queue settings.
- **Message payload** – modify the JSON payload in `provider-app/index.js` to suit your data model.
- **Connection URL** – change the `RABBITMQ_URL` environment variable if your broker runs on a different host or requires authentication:
```bash
RABBITMQ_URL=amqp://user:pass@host:5672 npm start
```

---

## 📜 License

This demo is provided **as‑is** for educational purposes. Feel free to fork, modify, and use it in your projects.

---

*Generated on 2026‑06‑01*
