"""Pack ComfyUI lossless stems into the offline Web Audio bank.
Usage: python pack.py <ComfyUI stem directory> <bank directory>.
Requires numpy, scipy, soundfile, and ffmpeg.
"""
import json
from pathlib import Path
import subprocess
import sys
import tempfile

import numpy as np
from scipy import signal
import soundfile as sf

RATE = 32000
LOOPS = {'canopy', 'breeze', 'river', 'falls'}
VARIANTS = {'grass': 3, 'sand': 3, 'wood': 3, 'creak': 2, 'brush': 2, 'bird': 2, 'cub': 1, 'wings': 2}
WINDOWS = {'grass': .42, 'sand': .42, 'wood': .4, 'creak': .95, 'brush': .74, 'bird': 1.08, 'cub': 1.65, 'wings': .56}


def load(path):
    data, rate = sf.read(path, dtype='float32', always_2d=True)
    divisor = np.gcd(rate, RATE)
    data = signal.resample_poly(data, RATE // divisor, rate // divisor, axis=0)
    data = signal.sosfilt(signal.butter(2, 68, 'highpass', fs=RATE, output='sos'), data, axis=0)
    if data.shape[1] == 1:
        data = np.repeat(data, 2, axis=1)
    if not np.isfinite(data).all() or np.max(np.abs(data)) < .003:
        raise ValueError(f'Empty or invalid sound: {path}')
    return data


def level(data, target):
    rms = np.sqrt(np.mean(data ** 2))
    return data * min(target / max(rms, .00001), .83 / np.max(np.abs(data)))


def loop(data):
    # Splice the tail into the start. Both ends of the resulting buffer meet at adjacent samples.
    data = data[int(.35 * RATE):-int(.25 * RATE)]
    length = min(RATE, len(data) // 7)
    fade = np.linspace(0, 1, length, endpoint=False)[:, None]
    join = data[-length:] * (1 - fade) + data[:length] * fade
    return level(np.concatenate((data[length:-length], join)), .132)


def takes(name, data):
    # Retain individual contacts, never a whole recorded walking rhythm.
    mono = np.mean(data, axis=1)
    hop = RATE // 200
    frames = mono[:len(mono) // hop * hop].reshape(-1, hop)
    envelope = np.sqrt(np.mean(frames ** 2, axis=1))
    limit = WINDOWS[name]
    peaks = signal.find_peaks(envelope, distance=int(200 * (limit + .08)),
                              prominence=max(envelope.max() * .045, .0002))[0]
    peaks = peaks[peaks * hop < len(mono) - int(RATE * min(limit * .45, .25))]
    if not len(peaks):
        peaks = np.array([np.argmax(envelope)])
    strongest = peaks[np.argsort(envelope[peaks])[::-1]][:VARIANTS[name]]
    for peak in sorted(strongest):
        search = max(0, peak - int(200 * limit * .55))
        quiet = np.flatnonzero(envelope[search:peak] < envelope[peak] * .14)
        start = max(0, (search + int(quiet[-1]) if len(quiet) else search) * hop - int(.008 * RATE))
        clip = data[start:start + int(limit * RATE)].copy()
        clip = np.repeat(clip.mean(axis=1, keepdims=True), 2, axis=1)
        attack = min(int(.005 * RATE), len(clip) // 4)
        release = min(int(.055 * RATE), len(clip) // 4)
        clip[:attack] *= np.linspace(0, 1, attack)[:, None]
        clip[-release:] *= np.linspace(1, 0, release)[:, None]
        yield level(clip, .177)


def main():
    source, output = map(Path, sys.argv[1:3])
    names = json.loads(Path(__file__).with_name('sources.json').read_text())
    chunks, cues, offset = [], {}, 0
    guard = np.zeros((int(.14 * RATE), 2))
    for name in names:
        if name == 'bridgeTone':
            continue
        data = load(sorted(source.glob(name + '_*.flac'))[-1])
        selections = [loop(data)] if name in LOOPS else list(takes(name, data))
        if name == 'creak':
            tone = load(sorted(source.glob('bridgeTone_*.flac'))[-1])
            squeaks = list(takes('creak', tone))
            for i, base in enumerate(selections):
                squeak = squeaks[i % len(squeaks)]
                size = min(len(base), len(squeak))
                base[:size] += .38 * squeak[:size]
                selections[i] = level(base, .177)
        cues[name] = []
        for sample in selections:
            chunks.append(guard)
            offset += len(guard)
            cues[name].append([round(offset / RATE, 6), round(len(sample) / RATE, 6)])
            chunks.append(sample)
            offset += len(sample)
    output.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as temp:
        wav = Path(temp) / 'bank.wav'
        sf.write(wav, np.concatenate(chunks + [guard]), RATE, subtype='PCM_24')
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(wav), '-c:a', 'libmp3lame',
                        '-b:a', '112k', str(output / 'jungle.mp3')], check=True)
    (output / 'cues.json').write_text(json.dumps(cues, indent=2) + '\n')


if __name__ == '__main__':
    main()
