// Use the same game selection and localized dashboard URL as the featured link.
(() => {
  const feature = document.querySelector('[data-featured-game]');
  const showcase = feature.closest('.showcase');
  const games = document.querySelectorAll('[data-feature-arm]');
  const featuredCard = Array.from(games).find(card => card.dataset.featureArm === feature.dataset.featuredGame);
  const description = card => card.querySelector('.game-description').textContent;
  showcase.querySelector('.game-description').textContent = description(featuredCard);

  const dialog = document.querySelector('.screening');
  if (!dialog.showModal) return;
  const video = dialog.querySelector('video');
  const message = dialog.querySelector('.media-error');
  const { code, trailers } = JSON.parse(document.getElementById('locale-data').textContent);
  const language = document.querySelector('.language-picker summary span').textContent;
  const captions = video.addTextTrack('subtitles', language, code);
  // The three shots in every trailer cut to a title card at 9.5 seconds.
  const cuts = [0, 3, 6, 9.5];

  function setCaptions(arm) {
    captions.mode = 'showing';
    for (const cue of Array.from(captions.cues)) captions.removeCue(cue);
    trailers[arm].forEach((line, i) => {
      const cue = new VTTCue(cuts[i], cuts[i + 1], line);
      // Keep the puzzle and its solution visible on the left.
      if (arm === 'chess') {
        cue.position = 75;
        cue.size = 46;
      }
      captions.addCue(cue);
    });
  }

  function attach(button, card) {
    const title = card.querySelector('h3').textContent;
    button.setAttribute('aria-label', button.textContent + ' · ' + title);
    button.hidden = false;
    button.addEventListener('click', () => {
      dialog.querySelector('h2').textContent = title;
      dialog.querySelector('#trailer-description').textContent = description(card);
      dialog.querySelector('a').href = card.querySelector('a').href;
      message.hidden = true;
      video.hidden = false;
      video.poster = card.querySelector('img').src;
      video.src = '/trailers/' + card.dataset.featureArm.replaceAll('_', '-') + '.mp4';
      setCaptions(card.dataset.featureArm);
      dialog.showModal();
      // Native controls remain available if the browser blocks playback.
      video.play().catch(() => {});
    });
  }

  attach(showcase.querySelector('button'), featuredCard);
  games.forEach(card => attach(card.querySelector('button'), card));
  video.addEventListener('error', () => {
    if (!video.hasAttribute('src')) return;
    message.hidden = false;
    video.hidden = true;
  });
  dialog.querySelector('.dismiss').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => {
    video.pause();
    video.removeAttribute('src');
    video.load();
  });
})();
