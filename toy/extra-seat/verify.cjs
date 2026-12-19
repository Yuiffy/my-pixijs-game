const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const assert = require("assert");
(async () => {
  const b = await chromium.launch({
    channel: "chrome",
    args: ["--mute-audio", "--disable-speech-api"],
  });
  try {
    const p = await b.newPage({ viewport: { width: 860, height: 516 } });
    require("node:fs").mkdirSync("tmp/seat", { recursive: true });
    const errors = [];
    p.on("pageerror", (e) => errors.push(String(e)));
    p.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    await p.addInitScript(() => {
      window.Audio = class extends Audio {
        constructor() {
          super();
          window.voice = this;
        }
      };
    });
    await p.goto(
      require("url").pathToFileURL("output/extra-seat/play.html").href,
    );
    await p.waitForSelector("button");
    const durations = await p.evaluate(async () => {
      const ctx = new AudioContext();
      return Promise.all(
        Object.values(voices).map(
          async (src) =>
            (await ctx.decodeAudioData(await (await fetch(src)).arrayBuffer()))
              .duration,
        ),
      );
    });
    console.log("MP3", durations.length);
    assert(durations.length === 26 && durations.every((x) => x > 1));
    const state = () =>
      p.evaluate(() => JSON.parse(window.render_game_to_text()));
    const shot = async (name) => {
      await p.waitForTimeout(920);
      const png = await p.screenshot({ path: "tmp/seat/" + name + ".png" });
      const ok = await p.evaluate(async (bytes) => {
        const bmp = await createImageBitmap(
          await (await fetch("data:image/png;base64," + bytes)).blob(),
        );
        const canvas = document.querySelector("canvas");
        const c = new OffscreenCanvas(64, 40).getContext("2d");
        c.drawImage(bmp, 0, 0, 64, 40);
        const data = c.getImageData(0, 0, 64, 40).data;
        let light = 0,
          lo = 255,
          hi = 0;
        for (let i = 0; i < data.length; i += 4) {
          const value = Math.max(data[i], data[i + 1], data[i + 2]);
          if (value > 22 && data[i + 3] > 0) light++;
          hi = Math.max(value, hi);
          lo = Math.min(value, lo);
        }
        return (
          hi - lo > 45 &&
          light > 220 &&
          canvas.width >= 860 &&
          canvas.height >= 516
        );
      }, png.toString("base64"));
      assert(ok, name);
    };
    const key = (k) => p.keyboard.press(k);
    const move = async (code, ms) =>
      p.evaluate(
        ([code, ms]) => {
          window.dispatchEvent(new KeyboardEvent("keydown", { code }));
          window.advanceTime(ms);
          window.dispatchEvent(new KeyboardEvent("keyup", { code }));
        },
        [code, ms],
      );
    const face = async (yaw, pitch) => {
      let s = await state();
      await move(
        yaw > s.yaw ? "ArrowLeft" : "ArrowRight",
        (Math.abs(yaw - s.yaw) * 1000) / 1.9,
      );
      await move(
        pitch > s.pitch ? "ArrowUp" : "ArrowDown",
        (Math.abs(pitch - s.pitch) * 1000) / 1.38,
      );
    };
    const go = async (x, z) => {
      const s = await state(),
        dx = x - s.position.x,
        dz = z - s.position.z;
      await face(Math.atan2(-dx, -dz), 0);
      await move("KeyW", (Math.hypot(dx, dz) * 1000) / 1.74);
    };
    const clear = async () => {
      for (let i = 0; i < 9 && (await state()).mode === "talk"; i++)
        await key("Space");
    };
    const press = async (n) => key(String(n));
    const step = async (ms) => p.evaluate((ms) => window.advanceTime(ms), ms);
    const enter = async () => {
      const s = await state(),
        [, x, y, z] = s.target,
        dx = x - s.position.x,
        dz = z - s.position.z;
      await face(
        Math.atan2(-dx, -dz),
        Math.atan2(y - s.position.y, Math.hypot(dx, dz)),
      );
      const t = await state();
      console.log(t.stage, t.mode, t.near, t.pursuit, t.text);
      assert(t.near && t.mode === "walk");
    };
    async function inspect(x, y, z, word) {
      const { position: p0 } = await state();
      const dx = x - p0.x,
        dz = z - p0.z;
      await face(
        Math.atan2(-dx, -dz),
        Math.atan2(y - p0.y, Math.hypot(dx, dz)),
      );
      await key("e");
      const ui = await state();
      console.log("note", ui.text.slice(0, 14));
      assert(ui.text.includes(word), ui.text);
      await clear();
    }
    for (const branch of [2, 1, 3]) {
      await key("Enter");
      await p.waitForFunction(() => !voice.paused && voice.currentTime > 0);
      await clear();
      await key("m");
      assert((await state()).muted);
      await key("m");
      await key("Escape");
      assert.equal((await state()).mode, "pause");
      await key("Escape");
      const plan = branch === 2 ? 1 : branch === 1 ? 3 : 2;
      for (let stage = -14; stage < 0; stage++) {
        if ([-10, -6, -2].includes(stage)) {
          assert.equal((await state()).mode, "chapter");
          await key("Space");
        }
        if (stage === -6 && branch === 2) {
          await p.reload();
          await p.click("#resume");
        }
        if (branch === 2 && stage === -14) await inspect(0, 1.52, 3.83, "雨伞");
        if (branch === 2 && stage === -10)
          await inspect(0, 1.5, 3.79, "三家公司");
        if (branch === 2 && stage === -6)
          await inspect(0, 1.48, 3.84, "到底了");

        if (branch === 2 && [-14, -10, -6].includes(stage))
          await face(0, -0.07);
        if (branch === 2 && [-14, -10, -6, -2].includes(stage))
          await shot("wide" + stage);
        if (branch === 2 && stage === -12) {
          await go(0, 0);
          await face(-Math.PI / 2, 0.48);
          await key("e");
          assert((await state()).text.includes("袖口"));
          await clear();
        }
        const z =
          stage === -2
            ? -1.6
            : stage === -1
              ? 1.6
              : [1.6, 0, -1.6, -2.65][(stage + 14) % 4];
        await go(stage === -5 ? 0.51 : 0, z);
        await enter();
        assert.equal((await state()).stage, stage);
        if (branch === 2 && [-13, -11, -8, -5, -3].includes(stage))
          await shot("gz" + stage);
        await key("e");
        await clear();
        const replies = {
          [-14]: branch === 2 ? "2" : "1",
          [-13]: branch === 3 ? "2" : "1",
          [-12]: "123",
          [-10]: "212",
          [-9]: branch === 2 ? "2" : "1",
          [-6]: branch === 2 ? "1" : "2",
          [-4]: branch === 2 ? "123" : "33",
          [-3]: String(plan),
          [-2]: branch === 2 ? "1" : "2",
        };
        if (replies[stage]) {
          for (const c of replies[stage]) {
            const status = await state();
            assert.equal(status.mode, "menu", status.text);
            if (stage === -6) assert(status.text.includes("−1.2%"));
            if (stage === -4 && branch === 2 && c === "1")
              assert(
                status.text.includes("5039") && status.text.includes("311"),
              );
            if (stage === -4 && branch === 2 && c === "3")
              assert(status.text.includes("-6648"));
            if (branch === 2 && [-13, -4, -6].includes(stage) && c !== "2")
              await shot("menu" + stage + c);
            await key(c);
            await clear();
          }
        }
        if (stage === -11) {
          assert.equal((await state()).tracking, 1);
          if (branch === 2) {
            await p.waitForFunction(
              () => JSON.parse(window.render_game_to_text()).cycle > 3.71,
            );
            await move("KeyS", 470);
            assert.equal((await state()).memory.sightings, 1);
            await clear();
            await shot("live");
          }
          await p.waitForFunction(
            () => JSON.parse(window.render_game_to_text()).cycle < 1.05,
          );
          await move("KeyS", branch === 2 ? 1040 : 1500);
          await enter();
          await key("e");
          await clear();
          assert.equal((await state()).tracking, 2);
          await face(0, 0);
          await move("KeyS", 920);
          await enter();
          await key("e");
          await clear();
        }
        if (stage === -8) {
          assert.equal((await state()).mode, "instrument");
          await key("Space");
          if (branch === 2) await shot("train");
          for (let k = 0; k < 3; k++) {
            const [a, b] = [
              [29, 41],
              [64, 76],
              [45, 55],
            ][k];
            await p.waitForFunction(
              ([lo, hi]) => {
                const { x } = JSON.parse(
                  window.render_game_to_text(),
                ).instrument;
                return x > lo && x < hi;
              },
              [a, b],
            );
            await key("Space");
            assert.equal((await state()).instrument.hits, k + 1);
          }
          await clear();
        }
        if (stage === -5) {
          assert.equal((await state()).mode, "instrument");
          await key("Space");
          if (branch === 2) await shot("scan");
          const box = await p.locator(".scan").boundingBox();
          for (const [x, y] of [
            [0.21, 0.34],
            [0.78, 0.69],
            [0.46, 0.53],
          ]) {
            await p.mouse.click(box.x + box.width * x, box.y + box.height * y);
            await key("Space");
          }
          await clear();
        }
      }
      const returned = await state();
      assert.equal(returned.mode, "chapter", returned.text);
      assert.equal(returned.memory.plan, plan - 1);
      assert.equal(returned.memory.sightings, branch === 2 ? 1 : 0);
      assert.equal(returned.memory.shortLease, branch !== 2);
      assert.equal(returned.memory.parentsFund, branch === 2);

      assert(returned.memory.detour >= 4 && returned.memory.faults >= 1);
      await key("Space");
      await clear();

      if (branch === 2) {
        await go(1.6, 1.5);
        await face(-0.77, -0.12);
        await key("e");
        assert((await state()).text.includes("六万"));
        await clear();
        await key("Escape");
        await p.click("#return");
        await p.click("#resume");
        await go(1.5, 2.45);
        await go(-2, 2.45);
        await inspect(-3.7, 1.65, 0, "对面楼");
        await go(1.5, 2.45);
      }
      for (let i = 0; i < 22; i++) {
        if ([6, 10, 14, 18].includes(i)) {
          assert.equal((await state()).mode, "chapter");
          if (branch === 2) await shot("card" + i);
          await key("Enter");
        }
        if (branch === 2 && i === 6) await inspect(0, 1.55, 3.84, "门卫");
        if (branch === 2 && i === 14) await inspect(1.38, 1.15, 2.2, "铅笔字");
        if (branch === 2 && i === 20) await inspect(-0.18, 1.95, -3.42, "中介");
        if (i === 0 || i === 18) await go(1.07, 1.48);
        if (i === 1 || i === 19) {
          await go(1.39, -1.86);
          await go(-1.4, -1.88);
        }
        if (i === 2 || i === 19) await go(-2.42, -1.76);
        if (i === 3) {
          await go(-1.4, -1.84);
          await go(1.47, -1.87);
          await go(1.42, 0.78);
        }
        if (i === 5) await go(1.83, -2.14);
        if (i === 9) {
          if (branch === 2) {
            await shot("pursuit");
            await face(3.14, 0);
            await step(1800);
            assert.equal((await state()).mode, "talk");
            await clear();
          }
          await move("KeyS", 1780);
          await enter();
          await key("e");
          await clear();
          assert(!(await state()).pursuit);
        }
        if (i === 10 && branch === 2) {
          await p.reload();
          await p.waitForSelector("#resume");
          await p.click("#resume");
          assert.equal((await state()).stage, 10);
        }
        if (i >= 6 && i <= 17) await go(0, [1.6, 0, -1.6, -2.72][(i - 6) % 4]);

        if (i === 20) await go(-1.8, 2.12);
        if (i === 21) {
          await go(-1.7, 2.2);
          await go(1.4, 2.2);
          await go(1.45, 0.4);
        }
        await enter();
        assert.equal((await state()).stage, i);
        if (branch === 2 && [0, 6, 10, 11, 14, 16, 20, 21].includes(i))
          await shot("scene" + i);
        await key("e");
        if (i === 1) {
          await key("Escape");
          assert.equal((await state()).mode, "walk");
          await key("e");
          await key("9");
          await key("1");
          assert((await state()).text.includes("32.00"));
          await key("3");
          await key("2");
        }
        await clear();
        if (i === 3) {
          await press(branch === 3 ? 2 : branch);
          await clear();
        }
        if (i === 6 && branch === 2) {
          await press(1);
          await clear();
        }
        const codes = {
          6: "2",
          7: "3",
          8: "1",
          9: "221",
          10: "1234" + (branch === 3 ? 1 : branch),
          11: "311",
          12: branch === 2 ? "1" : "2",
          15: "311",
          18: branch === 2 ? "1" : "2",
          20: branch === 2 ? "1" : "2",
        };
        if (codes[i]) {
          for (const c of codes[i]) {
            const ui = await state();
            assert.equal(ui.mode, "menu", ui.text);
            await press(c);
          }
          await clear();
        }
        if (i === 11 && branch === 2) await inspect(3.54, 1.65, 0, "小林");
        if (i === 13) {
          assert.equal((await state()).office, 1);
          if (branch === 2) {
            await shot("office");
            await inspect(0, 2.39, -0.32, "指纹");
          }
          await go(0, 1.24);
          await enter();
          await key("e");
          if (branch === 2) await shot("work");
          for (const [n, code] of Array.from(
            "RLRLL" + (branch === 1 ? "R" : "L"),
          ).entries()) {
            if (n === 1 && branch === 1) await step(11000);
            else await key(code === "R" ? "ArrowRight" : "ArrowLeft");
            await clear();
          }
          assert.equal((await state()).office, 2);
          assert.equal((await state()).memory.errors, branch === 1 ? 2 : 0);
          if (branch === 2) await shot("red");
          await go(1.8, 1.25);
          assert(Math.abs((await state()).position.x - 1.8) < 0.1);
          await go(1.8, -2.98);
          await go(0, -2.98);
          await enter();
          await key("e");
          await clear();
        }
        if (i === 16) {
          assert.equal((await state()).mode, "tape");
          if (branch === 2) {
            await move("ArrowRight", 1600);
            await shot("tape");
            await step(3200);
          } else await p.locator("button").first().click();
          await clear();
        }
        if (i === 21) {
          console.log((await state()).text);
          await press(branch === 2 ? 3 : branch === 3 ? 2 : 1);
          assert(
            (await state()).text.includes(
              branch === 2 ? "收租码" : branch === 3 ? "降了两万" : "面试通知",
            ),
          );
        }
      }
      const end = await state();
      console.log(end.text);
      assert(
        end.mode === "end" &&
          end.text.includes(
            branch === 2 ? "够吃了" : branch === 3 ? "留一双" : "自动续费",
          ),
      );
      if (branch === 2) await shot("ending");
      if (branch === 1) {
        await shot("renew");
        await p.locator("button").first().click();
        await go(1.4, 2.2);
        await go(1.45, 0.4);
        await enter();
        await key("e");
        await press(2);
        assert((await state()).text.includes("留一双"));
        await shot("outside");
        await p.locator("button").first().click();
        await go(1.4, 2.2);
        await go(1.45, 0.4);
        await enter();
        await key("e");
        await press(3);
        await press(1);
        await press(3);
        assert.equal((await state()).mode, "tape");
        await move("ArrowRight", 1600);
        await step(3100);
        await clear();
        await press(3);
        await press(1);
        await press(3);
        assert((await state()).text.includes("够吃了"));
      }
      await key("Space");
      assert.equal((await state()).mode, "title");
    }
    assert.deepEqual(errors, []);
    console.log("pass");
  } finally {
    await b.close();
  }
})();
