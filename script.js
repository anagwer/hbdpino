document.addEventListener('DOMContentLoaded', () => {
  // =========================================================
  // 1. PINK PALETTE CONFETTI ENGINE
  // =========================================================
  const canvas = document.getElementById('confetti-canvas');
  const ctx = canvas.getContext('2d');
  let confettiPieces = [];
  let confettiAnimId = null;

  const paletteColors = [
    '#B65A7A', // Berry Blush
    '#E0869D', // Peony Kiss
    '#F5B4C6', // Sweet Macaron
    '#FADDE6', // Rose Petal
    '#DCA6B2', // Cotton Candy
    '#FFFFFF',
  ];

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  function launchConfetti(count = 110) {
    for (let i = 0; i < count; i++) {
      confettiPieces.push({
        x: Math.random() * canvas.width,
        y: Math.random() * -canvas.height * 0.5 - 10,
        w: Math.random() * 10 + 6,
        h: Math.random() * 6 + 4,
        color: paletteColors[Math.floor(Math.random() * paletteColors.length)],
        vx: (Math.random() - 0.5) * 3.5,
        vy: Math.random() * 3.5 + 2.2,
        rot: Math.random() * 360,
        vRot: (Math.random() - 0.5) * 8,
        opacity: 1,
      });
    }
    if (!confettiAnimId) {
      animateConfetti();
    }
  }

  function animateConfetti() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    confettiPieces.forEach((p) => {
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vRot;
      if (p.y > canvas.height * 0.8) {
        p.opacity -= 0.025;
      }

      ctx.save();
      ctx.globalAlpha = Math.max(0, p.opacity);
      ctx.translate(p.x, p.y);
      ctx.rotate((p.rot * Math.PI) / 180);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    });

    confettiPieces = confettiPieces.filter((p) => p.y < canvas.height + 30 && p.opacity > 0);

    if (confettiPieces.length > 0) {
      confettiAnimId = requestAnimationFrame(animateConfetti);
    } else {
      confettiAnimId = null;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }

  // =========================================================
  // 2. BIRTHDAY MUSIC BOX BACKSOUND (WEB AUDIO API)
  // =========================================================
  const musicToggleBtn = document.getElementById('music-toggle-btn');
  let musicCtx = null;
  let isMusicPlaying = false;
  let musicLoopTimer = null;
  let noteTimeouts = [];

  // Frekuensi nada (Hz) untuk melodi "Happy Birthday to You"
  const NOTE_FREQ = {
    G4: 392.0,
    A4: 440.0,
    B4: 493.88,
    C5: 523.25,
    D5: 587.33,
    E5: 659.25,
    F5: 698.46,
    G5: 783.99,
  };

  // [nada, durasi_ketuk]
  const HAPPY_BIRTHDAY_MELODY = [
    ['G4', 0.75], ['G4', 0.25], ['A4', 1], ['G4', 1], ['C5', 1], ['B4', 2],
    ['G4', 0.75], ['G4', 0.25], ['A4', 1], ['G4', 1], ['D5', 1], ['C5', 2],
    ['G4', 0.75], ['G4', 0.25], ['G5', 1], ['E5', 1], ['C5', 1], ['B4', 1], ['A4', 2],
    ['F5', 0.75], ['F5', 0.25], ['E5', 1], ['C5', 1], ['D5', 1], ['C5', 2.5],
  ];

  function playMusicBoxNote(freq, durationSec) {
    if (!musicCtx || !isMusicPlaying) return;
    const now = musicCtx.currentTime;

    const osc = musicCtx.createOscillator();
    const overtone = musicCtx.createOscillator();
    const gain = musicCtx.createGain();
    const overtoneGain = musicCtx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * 2, now);

    // Amplop lembut ala kotak musik
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.14, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + Math.max(0.45, durationSec * 0.95));

    overtoneGain.gain.setValueAtTime(0.001, now);
    overtoneGain.gain.linearRampToValueAtTime(0.03, now + 0.015);
    overtoneGain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

    osc.connect(gain);
    overtone.connect(overtoneGain);
    overtoneGain.connect(gain);
    gain.connect(musicCtx.destination);

    osc.start(now);
    overtone.start(now);
    osc.stop(now + Math.max(0.5, durationSec));
    overtone.stop(now + 0.4);
  }

  function scheduleMelodyLoop() {
    if (!isMusicPlaying) return;
    const beatMs = 430;
    let offsetMs = 0;

    HAPPY_BIRTHDAY_MELODY.forEach(([note, beats]) => {
      const t = setTimeout(() => {
        if (isMusicPlaying && NOTE_FREQ[note]) {
          playMusicBoxNote(NOTE_FREQ[note], (beats * beatMs) / 1000);
        }
      }, offsetMs);
      noteTimeouts.push(t);
      offsetMs += beats * beatMs;
    });

    musicLoopTimer = setTimeout(() => {
      if (isMusicPlaying) scheduleMelodyLoop();
    }, offsetMs + 900);
  }

  function updateMusicButtonUI() {
    if (!musicToggleBtn) return;
    musicToggleBtn.textContent = isMusicPlaying ? '🎵 Musik: ON' : '🔇 Musik: OFF';
  }

  function startBirthdayMusic() {
    if (isMusicPlaying) return;
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!musicCtx) {
      musicCtx = new AudioContextClass();
    }
    if (musicCtx.state === 'suspended') {
      musicCtx.resume().catch(() => {});
    }
    isMusicPlaying = true;
    updateMusicButtonUI();
    scheduleMelodyLoop();
  }

  function stopBirthdayMusic() {
    isMusicPlaying = false;
    noteTimeouts.forEach((t) => clearTimeout(t));
    noteTimeouts = [];
    if (musicLoopTimer) {
      clearTimeout(musicLoopTimer);
      musicLoopTimer = null;
    }
    updateMusicButtonUI();
  }

  if (musicToggleBtn) {
    musicToggleBtn.addEventListener('click', () => {
      if (isMusicPlaying) {
        stopBirthdayMusic();
      } else {
        startBirthdayMusic();
      }
    });
  }

  // =========================================================
  // 3. PROLOG ENVELOPE GATE
  // =========================================================
  const prologGate = document.getElementById('prolog-gate');
  const openEnvelopeBtn = document.getElementById('open-envelope-btn');
  const mainContent = document.getElementById('main-content');
  const storyNav = document.getElementById('story-nav');

  openEnvelopeBtn.addEventListener('click', () => {
    prologGate.classList.add('opacity-0', 'scale-105', 'pointer-events-none');
    mainContent.classList.remove('opacity-0');
    storyNav.classList.remove('hidden');
    setTimeout(() => {
      storyNav.classList.remove('opacity-0');
      prologGate.style.display = 'none';
    }, 650);
    launchConfetti(130);
    startBirthdayMusic();
  });

  // =========================================================
  // 3. POLAROID GALLERY LIGHTBOX
  // =========================================================
  const polaroidCards = document.querySelectorAll('.polaroid-card');
  const lightboxModal = document.getElementById('lightbox-modal');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const closeLightboxBtn = document.getElementById('close-lightbox');

  polaroidCards.forEach((card) => {
    card.addEventListener('click', () => {
      const img = card.querySelector('img:not([class*="absolute"])');
      const caption = card.getAttribute('data-caption') || '';
      if (img) {
        lightboxImg.src = img.src;
        lightboxCaption.textContent = caption;
        lightboxModal.classList.remove('hidden');
        lightboxModal.classList.add('flex');
      }
    });
  });

  function closeLightbox() {
    lightboxModal.classList.add('hidden');
    lightboxModal.classList.remove('flex');
  }

  closeLightboxBtn.addEventListener('click', closeLightbox);
  lightboxModal.addEventListener('click', (e) => {
    if (e.target === lightboxModal) closeLightbox();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !lightboxModal.classList.contains('hidden')) {
      closeLightbox();
    }
  });

  // =========================================================
  // 4. MINI-GAME: MEMORY MATCH ("COCOKKAN STIKER PINKAN!")
  // =========================================================
  const memoryGrid = document.getElementById('memory-grid');
  const memoryPairsEl = document.getElementById('memory-pairs');
  const memoryMovesEl = document.getElementById('memory-moves');
  const restartMemoryBtn = document.getElementById('restart-memory-btn');
  const memoryWinBanner = document.getElementById('memory-win-banner');
  const memoryWinText = document.getElementById('memory-win-text');

  const stickerPairs = [
    { id: 'cat', src: 'elemen/cat-love.png', label: 'Kucing Cinta' },
    { id: 'macaroon', src: 'elemen/macaroon.png', label: 'Macaron Pink' },
    { id: 'gummy', src: 'elemen/gummy-bear.png', label: 'Gummy Bear' },
    { id: 'teddy', src: 'elemen/teddybear.png', label: 'Teddy Bear' },
    { id: 'disco', src: 'elemen/pink-discoball.png', label: 'Disco Ball' },
    { id: 'flower', src: 'elemen/bucket-flower.png', label: 'Buket Bunga' },
  ];

  let flippedCards = [];
  let matchedPairs = 0;
  let moves = 0;
  let lockBoard = false;

  function shuffleArray(arr) {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function initMemoryGame() {
    memoryGrid.innerHTML = '';
    flippedCards = [];
    matchedPairs = 0;
    moves = 0;
    lockBoard = false;
    memoryPairsEl.textContent = '0/6';
    memoryMovesEl.textContent = '0';
    memoryWinBanner.classList.add('hidden');

    const deck = shuffleArray([...stickerPairs, ...stickerPairs]);

    deck.forEach((item) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'memory-card focus:outline-none';
      card.dataset.id = item.id;
      card.setAttribute('aria-label', `Kartu ${item.label}`);

      card.innerHTML = `
        <div class="memory-card-inner">
          <div class="memory-card-front">
            <img src="elemen/bow.png" alt="" class="w-10 sm:w-12 h-10 sm:h-12 object-contain drop-shadow-sm" />
          </div>
          <div class="memory-card-back">
            <img src="${item.src}" alt="${item.label}" class="w-full h-full object-contain" />
          </div>
        </div>
      `;

      card.addEventListener('click', () => handleCardFlip(card));
      memoryGrid.appendChild(card);
    });
  }

  function handleCardFlip(card) {
    if (lockBoard) return;
    if (card.classList.contains('flipped') || card.classList.contains('matched')) return;

    card.classList.add('flipped');
    flippedCards.push(card);

    if (flippedCards.length === 2) {
      moves += 1;
      memoryMovesEl.textContent = moves;
      checkForMatch();
    }
  }

  function checkForMatch() {
    const [cardA, cardB] = flippedCards;
    const isMatch = cardA.dataset.id === cardB.dataset.id;

    if (isMatch) {
      cardA.classList.add('matched');
      cardB.classList.add('matched');
      flippedCards = [];
      matchedPairs += 1;
      memoryPairsEl.textContent = `${matchedPairs}/6`;

      if (matchedPairs === stickerPairs.length) {
        memoryWinText.textContent = `Selesai dalam ${moves} langkah! Hadiahnya: lanjut tiup lilin lewat mic di bawah ya! 🎂`;
        memoryWinBanner.classList.remove('hidden');
        launchConfetti(110);
      }
    } else {
      lockBoard = true;
      setTimeout(() => {
        cardA.classList.remove('flipped');
        cardB.classList.remove('flipped');
        flippedCards = [];
        lockBoard = false;
      }, 750);
    }
  }

  restartMemoryBtn.addEventListener('click', initMemoryGame);
  initMemoryGame();

  // =========================================================
  // 5. INTERACTIVE BIRTHDAY CAKE + MIC BLOW DETECTION
  // =========================================================
  const candleBtns = document.querySelectorAll('.candle-btn');
  const candleStatus = document.getElementById('candle-status');
  const blowAllBtn = document.getElementById('blow-all-btn');
  const relightBtn = document.getElementById('relight-btn');
  const micBlowBtn = document.getElementById('mic-blow-btn');
  const micMeterBox = document.getElementById('mic-meter-box');
  const micMeterBar = document.getElementById('mic-meter-bar');
  const micLevelLabel = document.getElementById('mic-level-label');
  const micErrorMsg = document.getElementById('mic-error-msg');

  let micStream = null;
  let audioCtx = null;
  let micAnimId = null;
  let lastBlowTime = 0;
  let resumeMusicAfterMic = false;

  function stopMicDetection() {
    if (micAnimId) {
      cancelAnimationFrame(micAnimId);
      micAnimId = null;
    }
    if (micStream) {
      micStream.getTracks().forEach((track) => track.stop());
      micStream = null;
    }
    if (audioCtx) {
      audioCtx.close().catch(() => {});
      audioCtx = null;
    }
    micMeterBox.classList.add('hidden');
    micMeterBar.style.width = '0%';
    micBlowBtn.textContent = 'Tiup Lewat Mic! 🎤';
    micBlowBtn.disabled = false;
    if (resumeMusicAfterMic) {
      resumeMusicAfterMic = false;
      startBirthdayMusic();
    }
  }

  function updateCandleStatus() {
    const litCount = document.querySelectorAll('.candle-btn[data-lit="true"]').length;
    if (litCount === 0) {
      candleStatus.textContent = 'Yeay! Semua lilin padam — Make a wish, Pinkan! 🎉✨';
      blowAllBtn.classList.add('hidden');
      micBlowBtn.classList.add('hidden');
      relightBtn.classList.remove('hidden');
      stopMicDetection();
      launchConfetti(140);
    } else {
      candleStatus.textContent = `${litCount} lilin masih menyala ✨`;
    }
  }

  function blowCandle(btn) {
    if (!btn || btn.getAttribute('data-lit') === 'false') return;
    btn.setAttribute('data-lit', 'false');
    const smoke = btn.querySelector('.smoke');
    if (smoke) {
      smoke.classList.remove('hidden');
      setTimeout(() => smoke.classList.add('hidden'), 900);
    }
    updateCandleStatus();
  }

  candleBtns.forEach((btn) => {
    btn.addEventListener('click', () => blowCandle(btn));
  });

  blowAllBtn.addEventListener('click', () => {
    const litCandles = Array.from(document.querySelectorAll('.candle-btn[data-lit="true"]'));
    litCandles.forEach((btn, idx) => {
      setTimeout(() => blowCandle(btn), idx * 120);
    });
  });

  relightBtn.addEventListener('click', () => {
    candleBtns.forEach((btn) => btn.setAttribute('data-lit', 'true'));
    blowAllBtn.classList.remove('hidden');
    micBlowBtn.classList.remove('hidden');
    relightBtn.classList.add('hidden');
    micErrorMsg.classList.add('hidden');
    updateCandleStatus();
  });

  micBlowBtn.addEventListener('click', async () => {
    if (micStream) {
      stopMicDetection();
      return;
    }

    micErrorMsg.classList.add('hidden');

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      micErrorMsg.textContent = 'Browser kamu belum mendukung akses mic. Klik apinya langsung atau pakai tombol "Tiup Semua!" ya 💕';
      micErrorMsg.classList.remove('hidden');
      return;
    }

    try {
      if (isMusicPlaying) {
        resumeMusicAfterMic = true;
        stopBirthdayMusic();
      }
      micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      audioCtx = new AudioContextClass();
      const source = audioCtx.createMediaStreamSource(micStream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);

      const dataArray = new Uint8Array(analyser.frequencyBinCount);
      micMeterBox.classList.remove('hidden');
      micBlowBtn.textContent = 'Matikan Mic 🔇';

      const detectBlow = () => {
        analyser.getByteFrequencyData(dataArray);
        let sum = 0;
        for (let i = 0; i < dataArray.length; i++) {
          sum += dataArray[i];
        }
        const avgVolume = sum / dataArray.length;
        const meterPercent = Math.min(100, Math.round((avgVolume / 70) * 100));
        micMeterBar.style.width = `${meterPercent}%`;

        if (avgVolume > 32) {
          micLevelLabel.textContent = 'Wuuush! 💨';
          const now = Date.now();
          if (now - lastBlowTime > 260) {
            lastBlowTime = now;
            const nextLit = document.querySelector('.candle-btn[data-lit="true"]');
            if (nextLit) {
              blowCandle(nextLit);
            }
          }
        } else {
          micLevelLabel.textContent = 'Tiup lebih kenceng~';
        }

        if (micStream) {
          micAnimId = requestAnimationFrame(detectBlow);
        }
      };

      detectBlow();
    } catch (err) {
      stopMicDetection();
      micErrorMsg.textContent = 'Izin mikrofon ditolak atau belum aktif. Pastikan buka lewat localhost/HTTPS atau klik apinya langsung ya! 🕯️';
      micErrorMsg.classList.remove('hidden');
    }
  });

  // =========================================================
  // 6. MAKE A WISH CARDS & REPLAY CONFETTI
  // =========================================================
  const wishCards = document.querySelectorAll('.wish-card');
  const wishDisplay = document.getElementById('wish-display');

  wishCards.forEach((card) => {
    card.addEventListener('click', () => {
      wishCards.forEach((c) => c.classList.remove('ring-4', 'ring-peony-kiss', 'bg-sweet-macaron/40'));
      card.classList.add('ring-4', 'ring-peony-kiss', 'bg-sweet-macaron/40');
      wishDisplay.textContent = card.getAttribute('data-wish');
    });
  });

  const replayConfettiBtn = document.getElementById('replay-confetti-btn');
  const confettiHint = document.getElementById('confetti-hint');
  let confettiClicks = 0;

  replayConfettiBtn.addEventListener('click', () => {
    confettiClicks += 1;
    launchConfetti(140);
    if (confettiHint) {
      confettiHint.innerHTML = `🎊 Wuhuu! Sudah <strong>${confettiClicks}x</strong> dirayakan — klik terus biar confettinya makin rame &amp; meriah! ✨`;
    }
  });

  // =========================================================
  // 7. CREDITS MODAL (NANDA & ANAGWER)
  // =========================================================
  const creditsModal = document.getElementById('credits-modal');
  const openCreditsBtn = document.getElementById('open-credits-btn');
  const openCreditsTriggers = document.querySelectorAll('.open-credits-trigger');
  const closeCreditsBtn = document.getElementById('close-credits');

  function openCredits() {
    creditsModal.classList.remove('hidden');
    creditsModal.classList.add('flex');
  }

  function closeCredits() {
    creditsModal.classList.add('hidden');
    creditsModal.classList.remove('flex');
  }

  if (openCreditsBtn) openCreditsBtn.addEventListener('click', openCredits);
  openCreditsTriggers.forEach((btn) => btn.addEventListener('click', openCredits));
  if (closeCreditsBtn) closeCreditsBtn.addEventListener('click', closeCredits);
  if (creditsModal) {
    creditsModal.addEventListener('click', (e) => {
      if (e.target === creditsModal) closeCredits();
    });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && creditsModal && !creditsModal.classList.contains('hidden')) {
      closeCredits();
    }
  });
});
