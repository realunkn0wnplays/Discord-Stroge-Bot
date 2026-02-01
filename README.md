
# 📦 Discord-FS: Encrypted Blob Storage

### *The "Vibe Codded" Storage Layer*

**Discord-FS** is a production-grade, binary-safe file storage system that treats Discord as a decentralized backend. This project was architected using "Vibe Coding" principles—leveraging advanced AI to design high-performance, stream-based logic that prioritizes low memory overhead and cryptographic security.

---

## 🛠 Project Philosophy

Traditional "Discord-to-Drive" tools often crash when handling large files or lack security. This project solves that with:

* **Process Separation:** A dedicated storage bot and a separate web API to prevent CPU bottlenecks.
* **Memory Efficiency:** Fully stream-based. You can upload a 10GB file on a 512MB RAM server.
* **Zero-Knowledge:** Files are encrypted with **AES-256-GCM** before they ever leave your server. Discord sees only encrypted shards; you keep the keys.

---

## 📂 Project Structure

```text
discord-fs/
├── .env                  # Secrets (Discord Token, Channel ID)
├── package.json          # Dependencies & Scripts
├── src/
│   ├── public/           # Frontend Assets
│   │   └── index.html    # Vue.js Dashboard
│   ├── server.js         # Express API & Stream Orchestrator
│   ├── bot.js            # Discord Internal Service
│   ├── config.js         # Configuration Management
│   ├── database.js       # SQLite Metadata Persistence
│   ├── crypto-util.js    # AES-256-GCM Logic
│   └── utils.js          # Helper Functions
└── storage/
    └── metadata.sqlite   # Local File Registry (DO NOT LOSE)

```

---

## 🚀 Deployment Guide

### 1. Prerequisites

* **Node.js 18+** or **Bun**
* **Discord Bot Token:** Create one at the [Discord Developer Portal](https://www.google.com/search?q=https://discord.com/developers/applications).
* **Channel ID:** A dedicated channel where the bot has `Send Messages` and `Attach Files` permissions.

### 2. Setup

```bash
# Clone the repository
git clone https://github.com/yourusername/discord-fs.git
cd discord-fs

# Install dependencies
npm install

```

### 3. Configuration

Create a `.env` file in the root directory:

```env
DISCORD_TOKEN=your_bot_token_here
CHANNEL_ID=your_storage_channel_id
PORT=3000
BOT_PORT=3001
BOT_API_URL=http://127.0.0.1:3001

```

### 4. Running the System

You must run **both** processes for the system to function:

**Start the Storage Bot:**

```bash
npm run bot

```

**Start the Web API:**

```bash
npm start

```

---

## 📡 API & Usage

* **Web UI:** Access `http://localhost:3000` to use the drag-and-drop dashboard.
* **Upload:** `POST /upload` (Multipart/form-data)
* **Download:** `GET /files/:id` (Streams directly to your browser)
* **List Files:** `GET /api/files` (Used by the UI)

---

## 🛡 Security & Integrity

* **Encryption:** Every 10MB chunk is encrypted using a unique Initialization Vector (IV).
* **Authentication:** The **GCM Auth Tag** is verified upon download. If Discord's CDN corrupts a single bit, the system will catch it and throw an error rather than serving a broken file.
* **Key Storage:** Encryption keys are stored in `metadata.sqlite`. **Backup this file.** If you lose it, your data on Discord becomes unrecoverable encrypted noise.

---

## 📝 Disclaimer

This project is **Vibe Codded**. While the architecture is formal and follows backend best practices, the code was generated and refined via AI. Use it responsibly and ensure your usage complies with Discord's Terms of Service.

