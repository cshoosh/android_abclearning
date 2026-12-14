import bankBytes from 'friend-sound-bank';
import cues from 'friend-sound-cues';
import { falls, nearestStream, pawSurface, sourceMix } from '../../../features/lion-grove/terrain';

const birdPerches = [
  [-4, -4.7],
  [6, -5.1],
  [-9, 1.5],
  [9, 2.5],
  [-3, 8.6],
];
const random = (min, max) => min + Math.random() * (max - min);

export function createSoundscape(copy, grove) {
  const button = document.querySelector('#sound');
  const permitted = document.documentElement.dataset.effects !== 'off';
  let enabled = permitted,
    active = document.documentElement.dataset.hostActive !== 'false',
    pageVisible = true,
    started = false,
    context,
    master,
    buffer,
    decoding;
  let lastBeat = 0,
    lastSurface = '',
    lastCreak = -10,
    lastBrush = -10,
    inBrush = false;
  let nextBird = 3,
    nextSniff = 14,
    lastWing = -10,
    nearWing = false,
    nextMix = 0;
  const loops = new Map(),
    previous = new Map(),
    playing = new Set();
  const wanted = () => permitted && enabled && active && pageVisible && !document.hidden;
  function refreshButton() {
    button.hidden = !permitted;
    const audible = enabled && started;
    button.setAttribute('aria-pressed', String(audible));
    button.setAttribute('aria-label', audible ? copy.mute : copy.unmute);
    button.title = audible ? copy.mute : copy.unmute;
    button.querySelector('.muteMark').style.display = audible ? 'none' : '';
  }
  refreshButton();
  function voice(name, volume = 1, pan = 0, loop = false) {
    const options = cues[name];
    if (!buffer || !wanted() || context.state !== 'running' || !options) return;
    let index = Math.floor(Math.random() * options.length);
    if (options.length > 1 && index === previous.get(name)) index = (index + 1) % options.length;
    previous.set(name, index);
    const [start, length] = options[index];
    const node = context.createBufferSource(),
      gain = context.createGain(),
      stereo = context.createStereoPanner();
    node.buffer = buffer;
    gain.gain.value = volume;
    stereo.pan.value = pan;
    node.connect(gain).connect(stereo).connect(master);
    node.onended = () => {
      playing.delete(node);
      node.disconnect();
      gain.disconnect();
      stereo.disconnect();
    };
    if (loop) {
      node.loop = true;
      node.loopStart = start;
      node.loopEnd = start + length;
      node.start(0, start);
      loops.set(name, { gain, stereo });
    } else {
      playing.add(node);
      node.playbackRate.value = random(0.94, 1.055);
      node.start(0, start, length);
    }
  }
  function beginLoops() {
    if (!wanted() || context.state !== 'running') return;
    for (const [name, gain] of GROVE_FRIEND === 'lion'
      ? [
          ['canopy', 0.43],
          ['breeze', 0.19],
          ['river', 0],
          ['falls', 0],
        ]
      : [[GROVE_FRIEND, 0.52]]) {
      if (!loops.has(name)) voice(name, gain, 0, true);
    }
  }
  function sync() {
    if (!context) return;
    if (!wanted()) {
      for (const node of playing) node.stop();
      playing.clear();
      master.gain.value = 0;
      void context.suspend().catch(() => {});
    } else if (started) {
      void context
        .resume()
        .then(() => {
          if (!wanted()) return;
          master.gain.setTargetAtTime(0.83, context.currentTime, 0.05);
          beginLoops();
        })
        .catch(() => {});
    }
  }
  function unlock() {
    if (!wanted()) return;
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    if (!context) {
      context = new Audio();
      master = context.createGain();
      master.gain.value = 0;
      const limiter = context.createDynamicsCompressor();
      limiter.threshold.value = -10;
      limiter.knee.value = 8;
      limiter.ratio.value = 4;
      master.connect(limiter).connect(context.destination);
    }
    started = true;
    refreshButton();
    sync();
    if (!decoding) {
      decoding = context
        .decodeAudioData(bankBytes.buffer.slice(0))
        .then((decoded) => {
          buffer = decoded;
          beginLoops();
        })
        .catch(() => {
          decoding = undefined;
        });
    }
  }
  // Mobile browsers require the first resume to originate from a real user gesture.
  const gesture = (e) => {
    if (!button.contains(e.target) && (!buffer || context?.state !== 'running')) unlock();
  };
  window.addEventListener('pointerdown', gesture, true);
  window.addEventListener('pointerup', gesture, true);
  window.addEventListener('keydown', gesture, true);
  button.addEventListener('click', () => {
    enabled = !started || !enabled;
    refreshButton();
    if (enabled) unlock();
    else sync();
  });
  function hostState(event) {
    if (event.type === 'message' && window.parent !== window && event.source !== window.parent) return;
    const value = event.data ?? event.detail;
    if (value !== 'grove:active' && value !== 'grove:sleep') return;
    active = value === 'grove:active';
    sync();
  }
  window.addEventListener('grove:state', hostState);
  window.addEventListener('message', hostState);
  document.addEventListener('visibilitychange', sync);
  window.addEventListener('pagehide', () => {
    pageVisible = false;
    sync();
  });
  window.addEventListener('pageshow', () => {
    pageVisible = true;
    sync();
  });
  function positionLoop(name, mix, level) {
    const loop = loops.get(name);
    if (!loop) return;
    const now = context.currentTime;
    loop.gain.gain.setTargetAtTime(mix.gain * level, now, 0.23);
    loop.stereo.pan.setTargetAtTime(mix.pan, now, 0.18);
  }
  return {
    update({ position, yaw, heading, stride, move, time }) {
      const beat = Math.floor((stride + 0.18) / Math.PI),
        contact = beat !== lastBeat;
      lastBeat = beat;
      if (!buffer || !wanted() || context.state !== 'running') return;
      if (GROVE_FRIEND !== 'lion') {
        if (contact && move && (GROVE_FRIEND === 'yak' || beat % 2 === 0)) {
          voice(GROVE_FRIEND === 'yak' ? 'hoof' : 'swish', GROVE_FRIEND === 'yak' ? 0.5 : 0.31);
        }
        return;
      }
      if (contact && move) {
        const side = beat % 2 ? 0.21 : -0.21;
        const x = position.x + 0.3 * Math.sin(heading) + side * Math.cos(heading);
        const z = position.z + 0.3 * Math.cos(heading) - side * Math.sin(heading);
        const surface = pawSurface(x, z);
        voice(surface, random(0.62, 0.77) * (surface === 'wood' ? 0.87 : 1), side * 0.35);
        if (
          surface === 'wood' &&
          time - lastCreak > 2.6 &&
          (surface !== lastSurface || Math.random() < 0.19)
        ) {
          voice('creak', 0.4, side * 0.4);
          lastCreak = time;
        }
        lastSurface = surface;
      }
      if (move) nextSniff = time + random(12, 19);
      if (time < nextMix) return;
      nextMix = time + 0.12;
      const { x, z } = position,
        stream = nearestStream(x, z);
      positionLoop('river', sourceMix(stream.x - x, stream.z - z, yaw, 7.2), 0.7);
      positionLoop('falls', sourceMix(falls.x - x, falls.z - z, yaw, 11), 0.76);
      const touches = grove.brush.some((p) => (x - p.x) ** 2 + (z - p.z) ** 2 < p.radius ** 2);
      if (move && touches && !inBrush && time - lastBrush > 1.1) {
        voice('brush', 0.29);
        lastBrush = time;
      }
      inBrush = touches;
      const fly = grove.butterflies.find(
        (b) => (x - b.fly.position.x) ** 2 + (z - b.fly.position.z) ** 2 < 0.78 ** 2,
      );
      if (fly && !nearWing && time - lastWing > 3) {
        const loc = sourceMix(fly.fly.position.x - x, fly.fly.position.z - z, yaw, 2);
        voice('wings', 0.13, loc.pan);
        lastWing = time;
      }
      nearWing = Boolean(fly);
      if (time >= nextBird) {
        const audible = birdPerches
          .map(([bx, bz]) => sourceMix(bx - x, bz - z, yaw, 15))
          .filter((loc) => loc.gain > 0.06);
        const loc = audible[Math.floor(Math.random() * audible.length)];
        if (loc) voice('bird', 0.39 * loc.gain, loc.pan);
        nextBird = time + random(7, 15);
      }
      if (!move && time >= nextSniff) {
        voice('cub', 0.23);
        nextSniff = time + random(18, 31);
      }
    },
  };
}
