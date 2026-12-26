import * as T from "three";
import { paint, pi, plane } from "./art";
import { lamps, walls, blocks } from "./plan";

export function maps() {
  function layout(width: number, n: number, s: number, group: number, pair = false) {
    return new T.MeshBasicMaterial({
      map: paint(960, 680, (c, w, h) => {
        c.fillStyle = "#bcb9a0";
        c.fillRect(0, 0, w, h);
        c.fillStyle = "#19473e";
        c.fillRect(9, 9, w - 18, 93);
        c.fillStyle = "#d3cfb6";
        c.font = "bold 47px Microsoft YaHei";
        c.textAlign = "center";
        c.fillText(
          group ? "南 边 二 巷  ·  商 户 分 布" : "二 层  /  疏 散 平 面 图",
          w / 2,
          74,
        );
        const shift = group ? 5.18 : -3.46;
        const dx = (q: number) => w / 2 - ((q - shift) * 842) / (width * 2);
        const dz = (q: number) => 555 - (405 * (q - n)) / (s - n);
        const text = (x: number, z: number, t: string, size = 26) => {
          c.font = `bold ${size}px Microsoft YaHei`;
          c.fillText(t, dx(x), dz(z) + size * 0.33);
        };
        c.fillStyle = "#263b36";
        const shop = group ? "laundry" : "atelier";
        const frame = blocks.filter((b) => b.kind === shop && b.h >= 2.98);
        for (const b of [...walls, ...frame]) {
          if (b.n < n - 0.4 || b.s > s + 0.4) continue;
          c.fillRect(
            dx(b.r),
            dz(b.s),
            Math.max(7, dx(b.l) - dx(b.r)),
            Math.max(7, dz(b.n) - dz(b.s)),
          );
        }
        if (group) {
          text(21, 33.91, "自助洗衣", 26);
          text(21.4, 41.67, "晾衣巷", 25);
          text(-8, 37, "置业");
          text(8, 37, "家常菜");
          text(0, 45.63, "↑ 地铁");
          text(0, 28.24, "驿站");
        } else {
          text(0, 10, "洗 衣 房");
          text(-15.43, 10, "缝补店", 26);
          text(0, 16.78, "↑ 楼梯");
          text(0, 3.35, "203");
        }
        c.fillStyle = "#933323";
        if (!pair) for (const l of lamps.filter((source) => source.group === group)) {
          c.beginPath();
          c.arc(dx(l.x), dz(l.z), 23, 0, Math.PI * 2);
          c.fill();
          c.fillStyle = "#eee3c7";
          text(l.x, l.z, l.name);
          c.fillStyle = "#933323";
        }
        c.fillStyle = "#164033";
        c.font = "bold 26px Microsoft YaHei";
        c.fillText(
          pair ? group ? "两旁店铺前后相通　/　地铁 B 口" : "穿过洗衣房　 /　由楼梯下至一层" : group
            ? "红点为声控灯    /    通铺可穿行"
            : "声控门禁    /    甲乙同亮  ·  闸门自动升起",
          w / 2,
          h - 27,
        );
        c.strokeStyle = "#403d3766";
        c.lineWidth = 4;
        c.strokeRect(2, 2, w - 4, h - 4);
      }),
    });
  }
  const hall = plane(layout(15.8, 4, 16, 0), 1.869, 1.565, 6.883, 1.33, 0.96, pi);
  const street = plane(layout(21.5, 29, 45, 1), 2.96, -2.023, 28.773, 2.03, 1.44, pi);
  const original = [hall.material, street.material];
  const pair = [layout(15.8, 4, 16, 0, true), layout(21.5, 29, 45, 1, true)];
  return (dual:boolean) => {
    [hall.material, street.material] = dual ? pair : original;
  };
}
