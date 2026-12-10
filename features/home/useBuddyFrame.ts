import { useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';

const idleClips = [
  { frames: [0, 1, 2, 1, 0], interval: 140 },
  { frames: [0, 5, 4, 5, 0], interval: 140 },
  { frames: [0, 3, 0], interval: 80 },
  { frames: [0, 6, 0], interval: 180 },
];
const greeting = { frames: [0, 9, 10, 11, 12, 11, 12, 13, 14, 0], interval: 100 };

export function useBuddyFrame(shown: boolean, animated: boolean) {
  const [frame, setFrame] = useState(0);
  const cursor = useRef({ clip: idleClips[0], step: 0, lastIdle: -1, wavePending: false });

  useEffect(() => {
    if (!animated) return;
    const pose = cursor.current;
    pose.wavePending = shown;
    let timer: ReturnType<typeof setTimeout>;

    const tick = () => {
      if (pose.wavePending) {
        pose.clip = greeting;
        pose.step = 0;
        pose.wavePending = false;
      } else if (pose.step === 0) {
        pose.lastIdle = (pose.lastIdle + 1 + Math.floor(Math.random() * (idleClips.length - 1))) % idleClips.length;
        pose.clip = idleClips[pose.lastIdle];
      }

      setFrame(pose.clip.frames[pose.step]);
      pose.step = (pose.step + 1) % pose.clip.frames.length;
      const delay = pose.step === 0 ? 400 + Math.random() * 500 : pose.clip.interval;
      timer = setTimeout(tick, delay);
    };

    const sync = () => {
      clearTimeout(timer);
      if (AppState.currentState === 'active') tick();
    };
    const subscription = AppState.addEventListener('change', sync);
    sync();
    return () => {
      clearTimeout(timer);
      subscription.remove();
    };
  }, [animated, shown]);

  return animated ? frame : 0;
}
