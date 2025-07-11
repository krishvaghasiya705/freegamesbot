require('dotenv').config();
const { Client, GatewayIntentBits, EmbedBuilder, REST, Routes, SlashCommandBuilder, Events } = require('discord.js');
const cron = require('node-cron');
const fetchEpicGames = require('./fetchEpic');
const fetchSteamGames = require('./fetchSteam');

const client = new Client({ intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent] });

// Register slash command on startup
const commands = [
  new SlashCommandBuilder()
    .setName('freegames')
    .setDescription('Get the latest free games from Epic and Steam!')
    .toJSON()
];

client.once('ready', async () => {
  console.log(`🔥 Bot logged in as ${client.user.tag}`);
  // Register slash command for all guilds the bot is in
  const rest = new REST({ version: '10' }).setToken(process.env.DISCORD_TOKEN);
  try {
    const guilds = client.guilds.cache.map(guild => guild.id);
    for (const guildId of guilds) {
      await rest.put(
        Routes.applicationGuildCommands(client.user.id, guildId),
        { body: commands }
      );
    }
    console.log('✅ Slash command registered');
  } catch (err) {
    console.error('Slash command registration failed:', err);
  }
});

client.on(Events.InteractionCreate, async interaction => {
  if (!interaction.isChatInputCommand()) return;
  if (interaction.commandName === 'freegames') {
    await interaction.deferReply();
    const epic = await fetchEpicGames();
    const steam = await fetchSteamGames();

    const epicEmbed = new EmbedBuilder()
      .setTitle('🕹️ Epic Games Freebies')
      .setDescription(epic)
      .setColor(0x0099ff);
    const steamEmbed = new EmbedBuilder()
      .setTitle('🧪 Steam Freebies')
      .setDescription(steam)
      .setColor(0x00ff99);

    await interaction.editReply({ embeds: [epicEmbed, steamEmbed] });
  }
});

// Schedule every 10 minutes
cron.schedule('*/10 * * * *', async () => {
  const channelId = process.env.DISCORD_CHANNEL_ID;
  if (!channelId) {
    console.error('DISCORD_CHANNEL_ID not set in .env');
    return;
  }
  try {
    const channel = await client.channels.fetch(channelId);
    const epic = await fetchEpicGames();
    const steam = await fetchSteamGames();

    const embed = new EmbedBuilder()
      .setTitle('🆓 Free Games Update')
      .setDescription('Here are the latest free games from Epic and Steam!')
      .addFields(
        { name: '🎮 Epic Games', value: epic || 'No free games found.' },
        { name: '💻 Steam Games', value: steam || 'No free games found.' }
      )
      .setColor(0xff9900)
      .setTimestamp();

    await channel.send({ embeds: [embed] });
  } catch (err) {
    console.error('Scheduled message error:', err.message);
  }
});

client.login(process.env.DISCORD_TOKEN);
