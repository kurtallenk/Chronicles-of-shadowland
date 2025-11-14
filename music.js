const music = document.getElementById('bg-music');
  const muteBtn = document.getElementById('mute-btn');

  // Try to play the music after the page loads
  window.addEventListener('load', () => {
    // Browsers often block autoplay without user interaction,
    // so this ensures it starts once possible.
    music.volume = 0.5; // set initial volume
    const playPromise = music.play();
    if (playPromise !== undefined) {
      playPromise.catch(() => {
        // If autoplay fails, wait for user interaction
        document.body.addEventListener('click', () => {
          music.play();
        }, { once: true });
      });
    }
  });

  // Toggle mute/unmute
  muteBtn.addEventListener('click', () => {
    music.muted = !music.muted;
    muteBtn.textContent = music.muted ? '🔇 Unmute' : '🔊 Mute';
  });