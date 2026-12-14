import { Vector2 } from 'three';

export function setupInput(canvas, onOrbit, onTap, onCenter) {
  const held = new Set(),
    stick = new Vector2(),
    result = new Vector2();
  const pad = document.querySelector('#pad'),
    knob = document.querySelector('#knob');
  const keys = ['arrowleft', 'arrowright', 'arrowup', 'arrowdown', 'w', 'a', 's', 'd'];
  let stickId = null,
    orbit = null;
  const release = () => {
    held.clear();
    orbit = null;
    stickId = null;
    stick.set(0, 0);
    knob.style.transform = '';
  };
  window.addEventListener('blur', release);
  document.addEventListener('visibilitychange', release);
  window.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.altKey || e.metaKey) return;
    const key = e.key.toLowerCase();
    if (keys.includes(key)) {
      e.preventDefault();
      held.add(key);
    }
  });
  window.addEventListener('keyup', (e) => held.delete(e.key.toLowerCase()));
  function steer(e) {
    const r = pad.getBoundingClientRect(),
      limit = r.width * 0.34;
    stick
      .set((e.clientX - r.left - r.width * 0.5) / limit, (e.clientY - r.top - r.height * 0.5) / limit)
      .clampLength(0, 1);
    knob.style.transform = 'translate(' + stick.x * limit + 'px,' + stick.y * limit + 'px)';
  }
  pad.addEventListener('pointerdown', (e) => {
    if (stickId !== null) return;
    stickId = e.pointerId;
    pad.setPointerCapture(stickId);
    steer(e);
  });
  pad.addEventListener('pointermove', (e) => {
    if (e.pointerId === stickId) steer(e);
  });
  pad.addEventListener('lostpointercapture', () => {
    stick.set(0, 0);
    stickId = null;
    knob.style.transform = '';
  });
  // A switch or keyboard user can also advance one step by activating the paw.
  pad.addEventListener('click', (e) => {
    if (e.detail === 0) onTap(null);
  });
  canvas.addEventListener('pointerdown', (e) => {
    if (orbit) return;
    canvas.setPointerCapture(e.pointerId);
    orbit = {
      id: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      x: e.clientX,
      y: e.clientY,
      drag: false,
    };
  });
  canvas.addEventListener('pointermove', (e) => {
    if (orbit?.id !== e.pointerId) return;
    if (Math.hypot(e.clientX - orbit.startX, e.clientY - orbit.startY) > 5) orbit.drag = true;
    if (orbit.drag) onOrbit(e.clientX - orbit.x, e.clientY - orbit.y);
    orbit.x = e.clientX;
    orbit.y = e.clientY;
  });
  canvas.addEventListener('pointerup', (e) => {
    if (orbit?.id === e.pointerId && !orbit.drag) onTap(e);
  });
  canvas.addEventListener('lostpointercapture', () => {
    orbit = null;
  });
  document.querySelector('#center').addEventListener('click', onCenter);
  return () =>
    result
      .set(
        stick.x +
          Number(held.has('d') || held.has('arrowright')) -
          Number(held.has('a') || held.has('arrowleft')),
        stick.y +
          Number(held.has('s') || held.has('arrowdown')) -
          Number(held.has('w') || held.has('arrowup')),
      )
      .clampLength(0, 1);
}
