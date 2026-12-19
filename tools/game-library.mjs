import {readFile} from 'node:fs/promises';

const snapshot = JSON.parse(await readFile(new URL('./game-library.json', import.meta.url), 'utf8'));
export const games = snapshot
  .filter(game => game.votes > 0 && game.stars >= 3 * game.votes)
  .sort((a,b) => b.stars * a.votes - a.stars * b.votes
    || Date.parse(b.created) - Date.parse(a.created) || a.id.localeCompare(b.id));

const escape = text => text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const play = game => 'https://dashboard.starhermit.com/play/' + game.id;
const featured = games.slice(0, 5);
const rating = game => Number((game.stars / game.votes).toFixed(2));

function card(game, i) {
  const top = i < featured.length;
  const tag = top ? 'article' : 'li';
  const title = escape(game.name);
  const name = top ? 'featured-card' : 'library-tile';
  const arm = game.live ? ` data-feature-arm="${game.arm}"` : '';
  const open = game.live
    ? `<a${top ? '' : ' class="game-tile"'} href="${play(game)}" aria-label="Play ${title} free">`
    : '<div class="unavailable">';
  const button = game.live ? '\n        <button class="trailer-button" type="button" aria-haspopup="dialog" hidden>Trailer</button>' : '';
  return `      <${tag} class="${name} ranked-game"${arm}>
        ${open}
          <img src="${game.cover}" alt="" width="480" height="360" loading="lazy" decoding="async">
          <span class="game-rank"><span dir="ltr">#${i + 1}</span><span class="game-rating" dir="ltr">★ ${rating(game)} / 5</span></span>
          <h3${top ? '' : ' class="game-tile-name"'}>${title}</h3>
          <p class="game-description">${escape(game.description)}</p>
          <span class="${game.live ? 'play-action' : 'game-status'}">${game.live ? 'Play free' : 'Currently unavailable'}</span>
        ${game.live ? '</a>' : '</div>'}${button}
      </${tag}>`;
}

// Refresh the static English source before extracting strings or translating pages.
export function renderLibrary(source) {
  const first = games.find(game => game.live);
  const cards = games.map(card);
  const title = escape(first.name);
  return source.replace(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/, (_, text) => {
    const data = JSON.parse(text);
    const list = data['@graph'].find(node => node['@type'] === 'ItemList');
    list.itemListElement = featured.map((game, i) => ({
      '@type':'ListItem', position:i+1,
      item:{
        '@type':'VideoGame', name:game.name, description:game.description,
        ...(game.live ? {url:play(game)} : {}), image:'https://starhermit.com/'+game.cover,
        aggregateRating:{'@type':'AggregateRating',ratingValue:rating(game),ratingCount:game.votes,bestRating:5,worstRating:1},
      },
    }));
    list.numberOfItems = list.itemListElement.length;
    return '<script type="application/ld+json">\n'+JSON.stringify(data,null,2).replaceAll('<','\\u003c')+'\n</script>';
  }).replace(/<a class="hero-feature"[\s\S]*?<\/a>/, () => `<a class="hero-feature" data-featured-game="${first.arm}" href="${play(first)}">
          <span class="hero-visual"><img src="${first.cover}" alt="" width="800" height="450"></span>
          <span class="feature-caption">
            <span><span class="feature-label">Featured game</span><strong>${title}</strong></span>
            <span class="play-action">Play free</span>
          </span>
        </a>`)
    .replace(/<p class="game-description">.*?<\/p>/, () => `<p class="game-description">${escape(first.description)}</p>`)
    .replace(/<div class="featured-grid">[\s\S]*?<\/details>/, () => `<div class="featured-grid">
${cards.slice(0,featured.length).join('\n')}
    </div>
    <details class="more-games">
      <summary>More free games</summary>
      <ul class="game-wall">
${cards.slice(featured.length).join('\n')}
      </ul>
    </details>`);
}
