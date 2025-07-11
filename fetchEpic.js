const axios = require('axios');

async function fetchEpicGames() {
  try {
    const res = await axios.get('https://store-site-backend-static.ak.epicgames.com/freeGamesPromotions?locale=en-US&country=US&allowCountries=US');
    const games = res.data.data.Catalog.searchStore.elements;

    const freeGames = games.filter(g => g.promotions && g.promotions.promotionalOffers.length > 0);
    return freeGames.map(game => `🔹 **${game.title}**\n🔗 ${game.productSlug ? `https://store.epicgames.com/en-US/p/${game.productSlug}` : 'Link not available'}\n`).join('\n');
  } catch (err) {
    console.error('Epic fetch error:', err.message);
    return 'Failed to fetch Epic Games.';
  }
}

module.exports = fetchEpicGames;
