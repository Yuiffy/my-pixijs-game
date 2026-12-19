import * as T from "three";

// A hollow mourning coat. The paper name tags hang where a face should be.
export function visitor() {
  const root = new T.Group();
  const cloth = new T.MeshStandardMaterial({ color: 0x130e0e, roughness: 1 });
  const add = (
    shape: T.BufferGeometry,
    x: number,
    y: number,
    z: number,
    m: T.Material = cloth,
  ) => {
    const o = new T.Mesh(shape, m);
    o.position.set(x, y, z);
    root.add(o);
    return o;
  };
  add(new T.SphereGeometry(0.17, 28, 28), 0, 1.73, 0).scale.set(1, 1.38, 1);
  add(new T.SphereGeometry(0.28, 28, 16), 0, 1.46, 0).scale.set(
    1.36,
    0.67,
    0.65,
  );
  add(new T.CylinderGeometry(0.268, 0.35, 1.32, 40), 0, 0.83, 0).scale.z = 0.61;
  const limbs = [-1, 1].map((s) => {
    const arm = add(new T.CapsuleGeometry(0.103, 0.81), s * 0.32, 1.09, 0);
    arm.rotation.z = s * 0.07;
    add(new T.CapsuleGeometry(0.09, 0.38), s * 0.13, 0.19, 0);
    for (let i = 0; i < 5; i++) add(
        new T.CapsuleGeometry(0.011, 0.22 + 0.05 * Math.sin(i)),
        s * (0.31 + i * 0.026),
        0.48,
        0.03,
      );
    return arm;
  });
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 512;
  const g = c.getContext("2d")!;
  g.fillStyle = "#ccaf83";
  g.fillRect(0, 0, 128, 512);
  g.font = "bold 91px KaiTi";
  g.fillStyle = "#721506";
  Array.from("家长代签").forEach((ch, i) => g.fillText(ch, 18, 106 + 120 * i));
  const tag = add(
    new T.PlaneGeometry(0.148, 0.57),
    0,
    1.623,
    0.212,
    new T.MeshBasicMaterial({ map: new T.CanvasTexture(c) }),
  );
  const light = new T.PointLight(0xff1c03, 1.6, 2.4);
  light.position.set(0, 1, 0.48);
  root.add(light);
  function sway(t: number) {
    root.rotation.z = 0.046 * Math.sin(t * 4);
    root.position.y = Math.cos(t * 11) * 0.03;
    tag.rotation.z = Math.sin(t * 6) * 0.14;
    limbs.forEach((arm, i) => {
      arm.rotation.x = Math.cos(t * 6 + i * Math.PI) * 0.15;
    });
  }
  return { root, sway };
}
