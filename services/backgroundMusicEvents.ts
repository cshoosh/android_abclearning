type Listener = () => void;

const listeners = new Set<Listener>();

export function subscribeBackgroundMusicResume(listener: Listener) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function requestBackgroundMusicResume() {
  listeners.forEach(listener => listener());
}
