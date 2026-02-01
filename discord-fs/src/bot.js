const { Client, GatewayIntentBits, AttachmentBuilder } = require('discord.js');
const express = require('express');
const config = require('./config');

const client = new Client({ intents: [GatewayIntentBits.Guilds] });
const app = express();

app.use(express.raw({ type: 'application/octet-stream', limit: '20mb' }));

client.once('ready', () => console.log(`[Bot] Discord connection established: ${client.user.tag}`));
client.login(config.discordToken);

app.post('/upload', async (req, res) => {
  try {
    const channel = await client.channels.fetch(config.channelId);
    const attachment = new AttachmentBuilder(req.body, { name: 'shard.dat' });
    const message = await channel.send({ files: [attachment] });
    res.json({ messageId: message.id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/url/:messageId', async (req, res) => {
  try {
    const channel = await client.channels.fetch(config.channelId);
    const message = await channel.messages.fetch(req.params.messageId);
    const attachment = message.attachments.first();
    res.json({ url: attachment.url });
  } catch (err) {
    res.status(404).json({ error: 'Chunk not found' });
  }
});

app.listen(config.botPort, () => console.log(`[Bot] Service running on port ${config.botPort}`));