// Mouse and keyboard input, translated into logical 1280x720 coordinates.
// The canvas fills the window; the renderer letterboxes the field, so this
// module owns the same scale math and inverts it for clicks.

import { FIELD } from './config.js';

export class Input {
  constructor(canvas) {
    this.canvas = canvas;
    this.mouse = { x: -1, y: -1, inside: false };
    this.onClick = null; // (x, y) in logical coordinates
    this.onKey = null; // (key) e.g. '1', 'Tab', 'Enter', 'h', 'r', 'm'
    this.scale = 1;
    this.offsetX = 0;
    this.offsetY = 0;

    canvas.addEventListener('mousemove', (e) => {
      const p = this.toLogical(e.clientX, e.clientY);
      this.mouse.x = p.x;
      this.mouse.y = p.y;
      this.mouse.inside = true;
    });
    canvas.addEventListener('mouseleave', () => {
      this.mouse.inside = false;
    });
    canvas.addEventListener('click', (e) => {
      const p = this.toLogical(e.clientX, e.clientY);
      if (this.onClick) this.onClick(p.x, p.y);
    });
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Tab') e.preventDefault();
      if (this.onKey) this.onKey(e.key);
    });
  }

  /** Recompute the letterbox from the canvas's CSS size; the renderer calls
   *  this every frame so a resize never desyncs clicks from the picture. */
  resize() {
    const w = this.canvas.clientWidth || window.innerWidth;
    const h = this.canvas.clientHeight || window.innerHeight;
    this.scale = Math.min(w / FIELD.width, h / FIELD.height);
    this.offsetX = (w - FIELD.width * this.scale) / 2;
    this.offsetY = (h - FIELD.height * this.scale) / 2;
  }

  toLogical(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    const x = (clientX - rect.left - this.offsetX) / this.scale;
    const y = (clientY - rect.top - this.offsetY) / this.scale;
    return { x, y };
  }
}
