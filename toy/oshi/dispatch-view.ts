import * as T from 'three';
import type { View } from './view';
import { Puppet } from './actors';
import { actor, Actor } from './entity';
import { booth, Trip, vehiclePose, exitTime } from './dispatch';
import { clamp, range, point } from './world';
import { minibus, electric, telephone } from './motor-pool';

type Moving = { model: T.Group; driver?: Puppet; person?: Actor };
export class DispatchView {
  phone = telephone();
  moving = new Map<Trip, Moving>();
  constructor(public scene: T.Scene) {
    this.phone.position.set(booth.x, 0, booth.z);
    scene.add(this.phone);
  }
  skip = new WeakSet<Trip>();
  aim = new WeakMap<Trip, { yaw: number; pitch: number }>();
  watch(v: View, cam: T.PerspectiveCamera) {
    const g = v.game;
    for (const t of g.dispatch.trips) {
      const time = g.time - t.start;
      if (time < 0 || this.skip.has(t)) continue;
      // Only cut away during a safe intermission. Any movement immediately restores control.
      const aim = this.aim.get(t);
      if (!aim) this.aim.set(t, { yaw: g.yaw, pitch: g.pitch });
      if (
        (aim && (Math.abs(g.yaw - aim.yaw) > 0.06 || Math.abs(g.pitch - aim.pitch) > 0.05)) ||
        !g.save.cameraMotion ||
        g.finale.wait < 0.4 ||
        g.input() !== null ||
        g.lock >= 0 ||
        range(g.player, booth) > 4 ||
        g.player.act !== 'idle' ||
        g.player.jumping ||
        g.player.blink > 0
      ) {
        this.skip.add(t);
        continue;
      }
      if (time < 0.55 || time > Math.min(exitTime(t), 7.6)) continue;
      const { x, z } = vehiclePose(t, time);
      cam.position.set(x - 4.25, 1.48 + Math.min(time, 4) * 0.13, z - 4.6);
      cam.lookAt(x, 1.06, z - 0.34);
      break;
    }
  }
  enter(v: View, a: Actor, body: Puppet) {
    if (!a.ally) return;
    const from = v.game.dispatch.entrances.get(a.role);
    if (!from) return;
    const u = clamp((v.game.time - from.time) / 0.48, 0, 1);
    if (u >= 1) {
      body.root.rotation.z = 0;
      v.game.dispatch.entrances.delete(a.role);
      return;
    }
    const x = from.x + (a.x - from.x) * u;
    const z = from.z + (a.z - from.z) * u;
    body.root.position.set(x, body.root.position.y + (from.van ? 0.29 * (1 - u) : 0) + Math.sin(Math.PI * u) * 0.128, z);
    body.shadow.position.x = x;
    body.shadow.position.z = z;
    body.root.rotation.z = Math.sin(Math.PI * u) * 0.08;
  }
  render(v: View, dt: number) {
    const g = v.game;
    const { trips } = g.dispatch;
    this.phone.visible = !g.dream && range(g.player, booth) < 80;
    for (const [t, item] of this.moving) {
      if (trips.includes(t)) continue;
      item.model.removeFromParent();
      item.driver?.dispose();
      this.moving.delete(t);
    }
    for (const t of trips) {
      const time = g.time - t.start;
      if (time < 0) continue;
      let ride = this.moving.get(t);
      if (!ride) {
        const model = t.van ? minibus() : electric(t.bay - 1);
        this.scene.add(model);
        ride = { model };
        if (!t.van) {
          ride.driver = new Puppet(this.scene, t.roles[0]);
          ride.person = actor(t.roles[0], point(0, 0), -5);
          ride.person.riding = true;
          ride.person.yaw = -Math.PI / 2;
          model.rotation.y = -Math.PI / 2;
        }
        this.moving.set(t, ride);
      }
      const { model, driver, person } = ride;
      const { x, z, yaw, brake } = vehiclePose(t, time);
      model.position.set(x, 0, z);
      if (t.van) {
        const phase = clamp(Math.min(time - brake, exitTime(t) - time) * 1.72, 0, 1);
        model.getObjectByName('slide')!.position.x = 0.14 + 1.24 * phase;
        model.rotation.y = yaw;
        if (time < exitTime(t)) v.mark(point(x, z), 2.26, `全员集合\u3000${t.index} / ${t.roles.length}`, 'scoot');
      } else if (driver && person) {
        if (!t.index) {
          Object.assign(person, point(x, z));
          driver.update(person, g.time, dt);
        } else {
          driver.dispose();
          ride.driver = undefined;
          model.rotation.z = -0.093;
        }
      }
    }
  }
}
