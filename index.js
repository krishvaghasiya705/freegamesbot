import dotenv from 'dotenv';
import { Client, GatewayIntentBits, EmbedBuilder, REST, Routes, SlashCommandBuilder, Events } from 'discord.js';
import cron from 'node-cron';
import fetchEpicGames from './fetchEpic.js';
import fetchSteamGames from './fetchSteam.js';

dotenv.config();

const client = new Client({
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent]
});

const commands = [
  new SlashCommandBuilder()
    .setName('freegames')
    .setDescription('Get the latest free games from Epic and Steam!')
    .toJSON()
];

client.once('ready', async () => {
  console.log(`🔥 Bot logged in as ${client.user.tag}`);

  const rest = new REST({ version: '10' }).setToken(process.env.DISCORD_TOKEN);
  const guilds = client.guilds.cache.map(guild => guild.id);

  try {
    for (const guildId of guilds) {
      await rest.put(
        Routes.applicationGuildCommands(client.user.id, guildId),
        { body: commands }
      );
    }
    console.log('✅ Slash commands registered in all guilds.');
  } catch (err) {
    console.error('Slash command registration failed:', err);
  }
});

client.on(Events.InteractionCreate, async interaction => {
  if (!interaction.isChatInputCommand()) return;

  if (interaction.commandName === 'freegames') {
    await interaction.deferReply();

    const epicGames = await fetchEpicGames();
    const steamGames = await fetchSteamGames();
    const embeds = [];

    epicGames.forEach(game => {
      const embed = new EmbedBuilder()
        .setTitle('🕹️ Epic Games Freebie')
        .setDescription(`${game.title}\n🔗 ${game.link}`)
        .setImage(game.image || null)
        .setColor(0x0099ff);
      embeds.push(embed);
    });

    steamGames.forEach(game => {
      const embed = new EmbedBuilder()
        .setTitle('🧪 Steam Freebie')
        .setDescription(`${game.title}\n🔗 ${game.link}`)
        .setImage(game.image || null)
        .setColor(0x00ff99);
      embeds.push(embed);
    });

    await interaction.editReply({ embeds });
  }
});

// ⏱️ Auto-post every hour to all servers
cron.schedule('0 * * * *', async () => {
  console.log('⏰ Running scheduled post...');

  const epicGames = await fetchEpicGames();
  const steamGames = await fetchSteamGames();
  const embeds = [];

  epicGames.forEach(game => {
    const embed = new EmbedBuilder()
      .setTitle('🕹️ Epic Games Freebie')
      .setDescription(`${game.title}\n🔗 ${game.link}`)
      .setImage(game.image || null)
      .setColor(0x0099ff);
    embeds.push(embed);
  });

  steamGames.forEach(game => {
    const embed = new EmbedBuilder()
      .setTitle('🧪 Steam Freebie')
      .setDescription(`${game.title}\n🔗 ${game.link}`)
      .setImage(game.image || null)
      .setColor(0x00ff99);
    embeds.push(embed);
  });

  const guilds = client.guilds.cache;

  for (const [guildId, guild] of guilds) {
    try {
      const channels = await guild.channels.fetch();
      const textChannel = channels.find(
        channel =>
          channel.isTextBased() &&
          channel.permissionsFor(guild.members.me).has(['SendMessages', 'ViewChannel'])
      );

      if (textChannel) {
        for (const embed of embeds) {
          await textChannel.send({ embeds: [embed] });
        }
        console.log(`✅ Posted in ${guild.name}`);
      } else {
        console.log(`⚠️ No valid channel found in ${guild.name}`);
      }
    } catch (err) {
      console.error(`❌ Failed to post in ${guild.name}: ${err.message}`);
    }
  }
});

client.login(process.env.DISCORD_TOKEN);
