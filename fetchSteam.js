import axios from 'axios';

export default async function fetchSteamGames() {
  try {
    const { data } = await axios.get(
      'https://www.gamerpower.com/api/giveaways?platform=steam&type=game'
    );
    const freeGames = data.slice(0, 5);

    return freeGames.map(game => ({
      title: `🎁 **${game.title}**`,
      link: game.open_giveaway_url,
      image: game.image
    }));
  } catch (err) {
    console.error('Steam fetch error:', err.message);
    return [];
  }
}
