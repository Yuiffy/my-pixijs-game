import { MathUtils } from 'three';
import type { Puppet } from './actors';
import type { Spot } from './loft';
import { snapshot } from './home-duet';
import { mascot } from './crew';

type Ease = { key?: string; seat?: boolean; time: number; span: number; mix?: (weight: number) => void };
// Captures only on state changes. Each pose still uses the current frame's
// position, prop and bone targets, including an occupant's particular rig.
export class HomeMotion {
  private previous = new WeakMap<Puppet, Ease>();
  seated(b: Puppet, q: Spot, at: number) {
    this.previous.set(b, { key: q.id, time: at, span: 0, seat: !!q.seat });
  }
  enter(b: Puppet, at: number, q?: Spot, urgent = false) {
    const e = this.previous.get(b);
    if (urgent) {
      this.previous.delete(b);
      return;
    }
    const id = q?.id;
    if (e?.key === id) return;
    const seat = !!q?.seat;
    const seated = seat || e?.seat;
    const span = q?.act === 'sleep' ? 0.768 : seated ? (seat ? 0.591 : 0.421) : 0.271;
    this.previous.set(b, { key: id, time: at, span, seat, mix: snapshot(b) });
  }
  apply(b: Puppet, at: number) {
    const e = this.previous.get(b);
    if (!e?.mix) return;
    const t = (at - e.time) / e.span;
    if (t >= 1) {
      e.mix = undefined;
      if (!e.key) this.previous.delete(b);
      return;
    }
    const { y } = b.root.position;
    const { x } = b.root.position;
    const { z } = b.root.position;
    e.mix(MathUtils.smoothstep(t, 0, 1));
    const travel = Math.hypot(b.root.position.x - x, b.root.position.z - z);
    if (travel > 3.32 || Math.abs(y - b.root.position.y) > 2.44) {
      // A quick visit, jump cut or floor change should not drag a resident
      // through the room. End the blend on the following simulation tick.
      e.mix = undefined;
      b.root.position.set(x, y, z);
      return;
    }
    const weight = Math.sin(Math.PI * t);
    if (!mascot(b.role)) {
      const settle = (e.seat ? 0.161 : 0.067) * weight;
      b.turn('Spine', settle * 0.52);
      b.turn('Spine1', settle * 0.431);
      b.turn('Head', -settle * 0.25);
    }
    if (e.seat) b.root.position.y += weight * 0.067;
  }
}
