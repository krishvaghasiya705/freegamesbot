const axios = require('axios');

async function fetchSteamGames() {
  try {
    const { data } = await axios.get('https://www.gamerpower.com/api/giveaways?platform=steam&type=game');
    const freeGames = data.slice(0, 5); // show top 5

    return freeGames.map(game => `🎁 **${game.title}**\n🔗 ${game.open_giveaway_url}`).join('\n');
  } catch (err) {
    console.error('Steam fetch error:', err.message);
    return 'Failed to fetch Steam Games.';
  }
}

module.exports = fetchSteamGames;
