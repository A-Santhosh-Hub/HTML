const fileInput = document.getElementById('file-input');
const playBtn = document.getElementById('play-btn');
const volume = document.getElementById('volume');
const songName = document.getElementById('song-name');
const canvas = document.getElementById('visualizer');
const ctx = canvas.getContext('2d');

let audioContext;
let analyser;
let source;
let dataArray;
let bufferLength;
let audio;
let isPlaying = false;
let fileURL;
let isDrawing = false;

function setPlaying(playing) {
  isPlaying = playing;
  playBtn.textContent = playing ? '⏸ Pause' : '▶️ Play';
}

// Resize canvas to match container width
function resizeCanvas() {
  canvas.width = canvas.clientWidth;
  canvas.height = 300;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

fileInput.addEventListener('change', function () {
  const files = this.files;
  if (files.length === 0) return;

  if (audio) {
    audio.pause();
    audio = null;
  }

  if (fileURL) URL.revokeObjectURL(fileURL); // free the previous song
  fileURL = URL.createObjectURL(files[0]);
  audio = new Audio(fileURL);
  audio.volume = volume.value;
  audio.addEventListener('ended', () => setPlaying(false));
  songName.textContent = files[0].name;

  if (!audioContext) {
    audioContext = new (window.AudioContext || window.webkitAudioContext)();
  }

  if (source) {
    source.disconnect();
  }

  source = audioContext.createMediaElementSource(audio);

  if (analyser) {
    analyser.disconnect();
  }

  analyser = audioContext.createAnalyser();
  source.connect(analyser);
  analyser.connect(audioContext.destination);

  analyser.fftSize = 256;
  bufferLength = analyser.frequencyBinCount;
  dataArray = new Uint8Array(bufferLength);

  setPlaying(false);

  // Start drawing only once, not again for every song
  if (!isDrawing) {
    isDrawing = true;
    draw();
  }
});

playBtn.addEventListener('click', () => {
  if (!audio) return;

  if (!isPlaying) {
    audioContext.resume();
    const current = audio;
    setPlaying(true);
    audio.play().catch(() => {
      if (audio !== current || !audio.error) return;
      setPlaying(false);
      songName.textContent = 'This file cannot be played';
    });
  } else {
    audio.pause();
    setPlaying(false);
  }
});

volume.addEventListener('input', () => {
  if (audio) audio.volume = volume.value;
});

function draw() {
  requestAnimationFrame(draw);

  if (!analyser) return;

  analyser.getByteFrequencyData(dataArray);

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const barWidth = (canvas.width / bufferLength) * 2.5;
  let barHeight;
  let x = 0;

  for (let i = 0; i < bufferLength; i++) {
    barHeight = dataArray[i];

    const r = 0;
    const g = barHeight + 100;
    const b = 200;

    ctx.fillStyle = `rgb(${r},${g},${b})`;
    ctx.shadowColor = `rgb(${r},${g},${b})`;
    ctx.shadowBlur = 15;
    ctx.fillRect(x, canvas.height - barHeight, barWidth, barHeight);

    x += barWidth + 1;
  }
}
