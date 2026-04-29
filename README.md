# 🤖 Pool Cleaner - Production Ready Discord Bot

Pool Cleaner is a robust, lightweight message cleaning bot for Discord. It features manual cleanup and an advanced auto-cleaning system with whitelist/blacklist modes.

## 🎯 Features
- **Manual Bulk Delete**: Clean up to 100 messages instantly with `/clean`.
- **Auto-Clear Engine**: Automated message filtering based on:
  - Role-based Whitelist/Blacklist.
  - Message Types: Text, Media, Embeds, Stickers.
  - Custom Delays (up to 5 minutes).
- **Multi-Setup Profiles**: Configure and toggle between 3 independent cleanup setups.
- **SQLite Powered**: Fast, local data storage with zero external database dependencies.

## 🛠️ Tech Stack
- **Engine**: Node.js (v18+ recommended)
- **Library**: Discord.js v14
- **Database**: SQLite (sqlite3)
- **Process Management**: PM2 (for VPS hosting)

---

## 🚀 Full Setup Guide

### 1. Bot Token & Credentials
1. Visit the [Discord Developer Portal](https://discord.com/developers/applications).
2. Create a new application and name it.
3. In the **Bot** section:
   - Copy the **Token**.
   - Enable **Message Content Intent**, **Server Members Intent**, and **Presence Intent**.
4. In **OAuth2 > URL Generator**:
   - Select `bot` and `applications.commands`.
   - Permissions: `Manage Messages`, `Read Message History`, `Send Messages`, `Embed Links`.
   - Copy the link and invite the bot to your server.

### 2. Installation
```bash
# Clone the repository
git clone <your-repo-url>
cd Poolcleaner_dc_bot

# Install dependencies
npm install
```

### 3. Configuration
Create a `.env` file in the root directory:
```env
DISCORD_TOKEN=your_token_here
CLIENT_ID=your_application_id_here
GUILD_ID=your_target_guild_id_here
```

### 4. Deploy Commands
Register the slash commands with Discord:
```bash
npm run deploy
```

### 5. Running the Bot
```bash
# Development
npm start
```

---

## 🌐 VPS Hosting Steps

To run Pool Cleaner 24/7 on a VPS (DigitalOcean, AWS, etc.):

### 1. Prepare Environment
Ensure Node.js and NPM are installed on your VPS.
```bash
curl -fsSL https://deb.nodesource.com/setup_lts.x | sudo -E bash -
sudo apt-get install -y nodejs
```

### 2. Install PM2
```bash
sudo npm install pm2 -g
```

### 3. Start the Bot
```bash
pm2 start ecosystem.config.js
```

### 4. Persistence
Ensure the bot restarts if the VPS reboots:
```bash
pm2 save
pm2 startup
# Follow the instructions provided by the pm2 startup command
```

---

## 🧹 Command Reference

- `/clean amount`: Manual deletion (Max 100).
- `/setup-auto-clear`: Interactive setup wizard.
- `/use-setup slot`: Instantly activate a saved setup.
- `/turn-on-setup slot`: Enable a specific slot.
- `/turn-off-setup slot`: Disable a specific slot.
- `/reset-setup`: Wipe all configurations.

## ⚠️ Stability & Error Handling
- **Logs**: The bot logs all evaluations and deletions to the console/PM2 logs.
- **Error Recovery**: Automatic handling of `Missing Permissions` and `Message Not Found` errors.
- **Database Integrity**: SQLite foreign keys and serial execution ensure data consistency.

---
© 2026 Pool Cleaner Bot. Production Ready.
