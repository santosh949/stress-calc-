let audioCtx = null;
let oscillators = [];
let noiseNode = null;
let masterGain = null;

const createAudioContext = () => {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  return audioCtx;
};

// Generates true Binaural Beats by panning slightly different frequencies to each ear
const playBinauralBeat = (baseFreq, beatFreq) => {
  const ctx = createAudioContext();
  
  // Left ear oscillator
  const oscL = ctx.createOscillator();
  oscL.type = 'sine';
  oscL.frequency.value = baseFreq;
  const panL = ctx.createStereoPanner();
  panL.pan.value = -1; // Hard left
  oscL.connect(panL);
  panL.connect(masterGain);
  
  // Right ear oscillator
  const oscR = ctx.createOscillator();
  oscR.type = 'sine';
  oscR.frequency.value = baseFreq + beatFreq; // The difference creates the binaural beat
  const panR = ctx.createStereoPanner();
  panR.pan.value = 1; // Hard right
  oscR.connect(panR);
  panR.connect(masterGain);
  
  oscL.start();
  oscR.start();
  
  oscillators.push(oscL, oscR);
};

// Generates ambient noise using a buffer
const playAmbientNoise = (type = 'pink') => {
  const ctx = createAudioContext();
  const bufferSize = ctx.sampleRate * 2; // 2 seconds
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  
  let lastOut = 0;
  for (let i = 0; i < bufferSize; i++) {
    const white = Math.random() * 2 - 1;
    if (type === 'brown') {
      // Brown noise (low-pass filtered white noise)
      data[i] = (lastOut + (0.02 * white)) / 1.02;
      lastOut = data[i];
      data[i] *= 3.5; // Compensate for volume
    } else {
      // Pink noise approx
      data[i] = white * 0.1;
    }
  }
  
  noiseNode = ctx.createBufferSource();
  noiseNode.buffer = buffer;
  noiseNode.loop = true;
  
  // Add a lowpass filter to make the noise warm and soothing
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = type === 'brown' ? 400 : 800;
  
  noiseNode.connect(filter);
  filter.connect(masterGain);
  noiseNode.start();
};

export const startTherapeutics = (type) => {
  const ctx = createAudioContext();
  
  if (ctx.state === 'suspended') {
    ctx.resume();
  }

  // Create master gain for fade in/out
  masterGain = ctx.createGain();
  masterGain.gain.setValueAtTime(0, ctx.currentTime);
  masterGain.connect(ctx.destination);
  
  // Smooth fade in over 2 seconds
  masterGain.gain.linearRampToValueAtTime(0.3, ctx.currentTime + 2);

  if (type === 'focus') {
    // Gamma Waves (40Hz) for deep focus
    playBinauralBeat(200, 40); 
    playAmbientNoise('pink');
  } else {
    // Delta Waves (4Hz) for extreme relaxation
    playBinauralBeat(150, 4); 
    playAmbientNoise('brown');
  }
};

export const stopTherapeutics = () => {
  if (!audioCtx || !masterGain) return;
  
  // Smooth fade out over 1 second to prevent popping
  masterGain.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 1);
  
  setTimeout(() => {
    oscillators.forEach(osc => {
      try { osc.stop(); osc.disconnect(); } catch (e) {}
    });
    oscillators = [];
    
    if (noiseNode) {
      try { noiseNode.stop(); noiseNode.disconnect(); } catch (e) {}
      noiseNode = null;
    }
    
    if (audioCtx.state === 'running') {
      audioCtx.suspend();
    }
  }, 1000);
};

// Generates a soft, ambient chime for breathing phase transitions
export const playPhaseChime = () => {
  const ctx = createAudioContext();
  if (ctx.state === 'suspended') ctx.resume();

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  
  osc.type = 'sine';
  osc.frequency.setValueAtTime(528, ctx.currentTime); // Solfeggio frequency for healing
  osc.frequency.exponentialRampToValueAtTime(264, ctx.currentTime + 2);
  
  gain.gain.setValueAtTime(0, ctx.currentTime);
  gain.gain.linearRampToValueAtTime(0.15, ctx.currentTime + 0.1);
  gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 3);
  
  osc.connect(gain);
  gain.connect(ctx.destination);
  
  osc.start();
  osc.stop(ctx.currentTime + 3);
};
