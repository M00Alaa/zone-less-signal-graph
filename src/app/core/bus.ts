import { Injectable, signal } from '@angular/core';

export interface Pulse {
  /** Viewport coordinates of the pulse origin. */
  x: number;
  y: number;
  /** Increments on every pulse so effects always fire. */
  id: number;
}

/**
 * Tiny app-wide signal bus. Anything can "fire a signal" (a click in the hero, the theme toggle,
 * the contact form); the graph canvas and the headline react to it. No zone.js, no Subjects.
 */
@Injectable({ providedIn: 'root' })
export class SignalBus {
  readonly pulse = signal<Pulse | null>(null);
  /** Live readouts written by the graph engine (throttled). */
  readonly rerendered = signal(0);
  readonly nodes = signal(0);
  readonly terminalOpen = signal(false);
  private n = 0;

  fire(x: number, y: number): void {
    this.pulse.set({ x, y, id: ++this.n });
  }
}
