require('dotenv').config();

module.exports = {
  discordToken: process.env.DISCORD_TOKEN,
  channelId: process.env.CHANNEL_ID,
  port: process.env.PORT || 3000,
  botPort: process.env.BOT_PORT || 3001,
  botApiUrl: process.env.BOT_API_URL || 'http://127.0.0.1:3001',
  chunkSize: 10 * 1024 * 1024, // 10MB
};