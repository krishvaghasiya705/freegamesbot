import axios from 'axios';

export default async function fetchEpicGames() {
  try {
    const res = await axios.get(
      'https://store-site-backend-static.ak.epicgames.com/freeGamesPromotions?locale=en-US&country=US&allowCountries=US'
    );
    const games = res.data.data.Catalog.searchStore.elements;

    const freeGames = games.filter(
      g => g.promotions && g.promotions.promotionalOffers.length > 0
    );

    return freeGames.map(game => ({
      title: `🔹 **${game.title}**`,
      link: game.productSlug
        ? `https://store.epicgames.com/en-US/p/${game.productSlug}`
        : 'Link not available',
      image: game.keyImages?.[0]?.url || null
    }));
  } catch (err) {
    console.error('Epic fetch error:', err.message);
    return [];
  }
}
