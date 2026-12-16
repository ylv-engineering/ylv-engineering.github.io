// Only one transfer or film should play at a time.
document.addEventListener('play', event => {
  if (!(event.target instanceof HTMLMediaElement)) return;
  document.querySelectorAll('audio, video').forEach(player => {
    if (player !== event.target && !player.paused) player.pause();
  });
}, true);
