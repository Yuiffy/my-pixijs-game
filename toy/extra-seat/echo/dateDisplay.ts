import * as T from "three";
import { paint, pi } from "./art";
import { dateFog } from "./dateLight";
import type { Kit } from "./dateKit";

// Display-case reflections are deliberately subtler than the rainy windows.
// A stripe of overhead light travels over the glass as the player runs by.
export function coverGlass(
  k: Kit,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  angle: number,
) {
  const glass = new T.Mesh(
    new T.PlaneGeometry(w, h),
    new T.ShaderMaterial({
      uniforms: k.mood,
      transparent: true,
      depthWrite: false,
      vertexShader: `
      varying vec2 st;varying vec3 wp,N;
      void main(){
        st=uv;wp=(modelMatrix*vec4(position,1.)).xyz;
        N=mat3(modelMatrix)*normal;
        gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
      }
    `,
      fragmentShader: `${dateFog}
      varying vec2 st; varying vec3 N;
      void main(){
        vec3 eye=normalize(cameraPosition-wp);
        vec3 ray=reflect(-eye,N);
        float fresnel=pow(1.-max(0.,dot(N,eye)),3.);
        float sideDot=ray.x*N.z-ray.z*N.x;
        float stripe=abs(sin(sideDot*6.8-ray.y*1.7+.22));
        float light=(.7*(1.-smoothstep(.09,.18,stripe))+.3*(1.-smoothstep(.15,.67,stripe)));
        float rim=1.-smoothstep(.003,.045,min(min(st.x,1.-st.x),min(st.y,1.-st.y)));
        float alpha=.048+.13*light+.28*fresnel+.09*rim;
        vec3 reflected=mix(vec3(.35,.61,.76),vec3(.96,.83,.63),light);
        gl_FragColor=vec4(air(lamps(reflected)),alpha);
        #include <colorspace_fragment>
      }
    `,
    }),
  );
  glass.position.set(x, y, z);
  glass.rotation.y = angle;
  k.root.add(glass);
}

export function checkoutScreen(
  k: Kit,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  angle: number,
  pitch: number,
  brand: string,
  flower = false,
) {
  const screen = paint(400, 248, (c, width, height) => {
    c.fillStyle = "#d2ddd5";
    c.fillRect(0, 0, width, height);
    c.fillStyle = flower ? "#9d5145" : "#214e46";
    c.fillRect(0, 0, width, 52);
    c.fillStyle = "#eef7de";
    c.font = "bold 28px Microsoft YaHei";
    c.fillText(brand, 20, 36);
    c.textAlign = "right";
    c.font = "bold 25px Georgia";
    c.fillText("03", 377, 36);
    c.textAlign = "left";
    c.font = "24px Microsoft YaHei";
    c.fillStyle = "#34433f";
    c.fillText(flower ? "白玫瑰 × 9" : "手冲咖啡 × 1", 20, 92);
    c.fillText(flower ? "代写贺卡 × 1" : "茉莉鸳鸯 × 1", 20, 132);
    c.fillText(flower ? "赠送" : "28.00", 306, 132);
    c.fillText(flower ? "89.00" : "29.00", 306, 92);
    c.fillRect(18, 160, 362, 2);
    c.font = "bold 24px Microsoft YaHei";
    c.fillText("合计", 20, 210);
    c.font = "bold 42px Georgia";
    c.textAlign = "right";
    c.fillText(flower ? "¥89.00" : "¥57.00", 379, 216);
  });
  const device = k.board(x, y, z, w, h, angle, screen);
  device.rotation.set(pitch, angle, 0, "YXZ");
}

export function vendingScreen(k: Kit, x: number, y: number, z: number, angle: number) {
  const map = paint(190, 254, (c, w, h) => {
    c.fillStyle = "#123140";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#71dddd";
    c.font = "bold 25px Microsoft YaHei";
    c.textAlign = "center";
    c.fillText("请选择饮品", 95, 48);
    c.lineWidth = 5;
    c.strokeStyle = "#78e4ce";
    for (let i = 0; i < 3; i++) {
      c.beginPath();
      c.arc(56, 135, 20 + 18 * i, -pi * 0.21, pi * 0.21);
      c.stroke();
    }
    c.fillStyle = "#ccede2";
    c.fillRect(131, 110, 25, 46);
    c.font = "20px Microsoft YaHei";
    c.fillText("支持感应支付", 95, 219);
  });
  k.board(x, y, z, 0.171, 0.228, angle, map);
}

export function chargeStrip(k: Kit) {
  return paint(1600, 64, (c, w, h) => {
    c.fillStyle = "#d7e8de";
    c.fillRect(0, 0, w, h);
    const products = ["凉茶", "桃汁", "苏打水", "冻咖啡", "柠檬茶"];
    for (let i = 0; i < 10; i++) {
      const x = i * 160;
      c.fillStyle = "#236865";
      c.fillRect(x + 5, 6, 149, 18);
      c.fillStyle = "#fcffe5";
      c.font = "bold 16px Microsoft YaHei";
      c.textAlign = "center";
      c.fillText(products[i % 5], x + 80, 21);
      c.fillStyle = "#192d31";
      c.font = "bold 25px Georgia";
      c.fillText(`¥${4 + (i % 5)}.00`, x + 80, 51);
      c.fillStyle = k.random() > 0.12 ? "#2ba672" : "#c66443";
      c.fillRect(x + 132, 38, 11, 11);
    }
  });
}

export function receipt(k: Kit, x: number, z: number, y: number, angle: number) {
  const map = paint(196, 282, (c, w, h) => {
    c.fillStyle = "#e8e5d7";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#312a26";
    c.textAlign = "center";
    c.font = "bold 24px Microsoft YaHei";
    c.fillText("取餐号", 98, 48);
    c.font = "bold 52px Georgia";
    c.fillText("03", 98, 108);
    for (let i = 0; i < 3; i++) {
      c.fillRect(17, 135 + i * 19, 64 + 13 * i, 4);
      c.fillRect(137, 135 + i * 19, 39, 4);
    }
    for (let i = 0; i < 36; i++) c.fillRect(i * 4 + 23, 203, 1 + 2 * k.random(), 43);
  });
  const ticket = k.board(x, y, z, 0.123, 0.177, angle, map);
  ticket.rotation.set(-0.38, angle, 0, "YXZ");
}
