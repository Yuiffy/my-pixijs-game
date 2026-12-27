import type { House, Worker } from './house';
import { Chef } from './dinner-chef';
import { TableStories } from './dinner-stories';

export class Dinner {
  private chef: Chef;
  private tales: TableStories;
  constructor(h: House) {
    this.chef = new Chef(h);
    this.tales = new TableStories(h);
  }
  has(w: Worker) { return this.chef.has(w) || this.tales.has(w); }
  release(w: Worker) { this.chef.release(w); this.tales.release(w); }
  reset() { this.chef.reset(); this.tales.reset(); }
  get canSpice() { return this.tales.canSpice; }
  get tasting() { return this.tales.active; }
  get cooldown() { return this.tales.cooldown; }
  spicy() { this.tales.spicy(); }
  tick(dt: number) {
    if (dt <= 0) return;
    this.chef.tick();
    this.tales.tick();
  }
  update(w: Worker, dt: number) { return this.tales.update(w, dt) || this.chef.update(w, dt); }
  pose() { this.chef.pose(); this.tales.pose(); }
  label(w: Worker) { return this.tales.label(w) || this.chef.label(w); }
  speech(w: Worker) { return this.tales.speech(w) || this.chef.speech(w); }
  text() { return { ...this.chef.text(), ...this.tales.text() }; }
}
