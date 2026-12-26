import { paint, pi } from "./art";

// A memory on the far side of the bedroom glass. The silhouettes occupy
// different depths in the shader, so a sidestep separates the hands.
export function figuresInGlass() {
  return paint(900, 640, (c, w, h) => {
    c.fillStyle = "#000";
    c.fillRect(0, 0, w, h);
    const stroke = (size: number, ...points: number[]) => {
      c.lineWidth = size;
      c.beginPath();
      c.moveTo(points[0], points[1]);
      for (let i = 2; i < points.length; i += 2) c.lineTo(points[i], points[i + 1]);
      c.stroke();
    };
    const oval = (x: number, y: number, width: number, height: number, tilt = 0) => {
      c.beginPath();
      c.ellipse(x, y, width, height, tilt, 0, pi * 2);
      c.fill();
    };
    function adult(x: number, y: number, s: number) {
      c.save();
      c.translate(x, y);
      c.scale(s, 1);
      oval(0, 0, 25, 34, 0.11);
      oval(-3, -14, 25, 24);
      if (s < 0) {
        stroke(15, -21, 0, -32, 14, -41, 27, -42, 68);
        oval(-30, 2, 14, 11);
        oval(1, 4, 30, 35);
      }
      stroke(27, 0, 20, 0, 65);
      stroke(54, -35, 66, 33, 69);
      c.beginPath();
      c.moveTo(-55, 64);
      c.bezierCurveTo(-46, 123, -48, 135, -59, 226);
      c.lineTo(59, 226);
      c.bezierCurveTo(57, 158, 51, 136, 55, 67);
      c.fill();
      stroke(29, 43, 70, 68, 135, 113, 204);
      stroke(22, 109, 201, 124, 218);
      stroke(38, -44, 70, -67, 146, -62, 216);
      stroke(20, -62, 212, -63, 248);
      for (const side of [-1, 1]) {
        stroke(51, side * 28, 212, side * 34, 322);
        stroke(40, side * 34, 310, side * 37, 455);
      }
      if (s < 0) {
        c.beginPath();
        c.moveTo(-47, 171);
        c.lineTo(-71, 321);
        c.lineTo(79, 323);
        c.lineTo(50, 179);
        c.fill();
      }
      c.restore();
    }
    c.lineJoin = "round";
    c.lineCap = "round";
    c.fillStyle = "#f00";
    c.strokeStyle = c.fillStyle;
    c.filter = "blur(5px)";
    adult(245, 214, 1);
    adult(643, 229, -1);
    c.globalCompositeOperation = "lighter";
    c.fillStyle = "#0f0";
    c.strokeStyle = c.fillStyle;
    c.filter = "blur(3px)";
    oval(444, 384, 27, 31);
    oval(444, 373, 28, 22);
    stroke(20, 444, 403, 444, 429);
    stroke(65, 444, 447, 444, 521);
    for (const s of [-1, 1]) {
      stroke(20, 444 + s * 22, 438, 444 + s * 45, 453, 444 + s * 76, 439 + s * 7);
      stroke(16, 444 + s * 72, 437 + s * 7, 444 + s * 80, 435 + s * 7);
      stroke(26, 444 + s * 19, 520, 444 + s * 22, 635);
    }
    // The hand is on the glass, in front of the people on the other side.
    c.fillStyle = "#00f";
    c.strokeStyle = c.fillStyle;
    c.filter = "blur(5px)";
    for (const s of [-1, 1]) {
      c.save();
      c.translate(452 + s * 164, 365 + 36 * s);
      c.scale(0.79 * s, 0.79);
      c.rotate(0.14 * s);
      oval(0, 0, 36, 43);
      stroke(24, -21, 16, -46, -24, -69, -43);
      for (let i = 0; i < 4; i++) {
        const x = (i - 1.5) * 18;
        stroke(15, x * 0.89, -21, x * 1.23, -48, x * 1.74, [-93, -110, -103, -82][i]);
      }
      c.restore();
    }
  });
}

export const behindGlass = `
  if(zone<.5 && impression.x>.01) {
    float lateral=point.z-100.;
    vec2 panel=vec2((abs(lateral)-1.19)/3.02,(point.y+7.09)/2.64);
    float vignette=smoothstep(0.,.13,min(panel.x,1.-panel.x));
    float movement=view.x*.082*sign(lateral);
    float lean=.003*cos(weather.x*1.87);
    vec2 arrive=panel+vec2(movement+lean, view.y*.043);
    // One pane shows the whole family. In the other someone has climbed
    // right up to the glass, watching the person who rang the bell.
    float farPane=step(0.,lateral);
    vec2 closeGlass=vec2(.273+(panel.x-.51)*.317+.32*movement+lean,.384+.517*panel.y);
    float parents=texture2D(figures,mix(closeGlass,arrive,farPane)).r;
    vec2 childAt=panel+vec2(movement*.6-lean,view.y*.027);
    float child=texture2D(figures,childAt).g*(1.-impression.y)*farPane;
    float print=texture2D(figures,vec2(.476+.73*(panel.x-.5),panel.y)).b;
    float lamp=exp(-4.1*dot(arrive-vec2(.495,.47),arrive-vec2(.495,.47)));
    float folds=.15*pow(.5+.5*cos(panel.x*112.+1.6*panel.y),3.);
    float shade=1.-max(parents,child)*.962;
    shade*=1.-.94*print*max(1.-farPane,impression.y);
    float striped=.945-folds+.027*cos(panel.y*718.);
    vec3 wall=mix(vec3(.91,.47,.148),vec3(.70,.157,.07),impression.y);
    vec3 room=(vec3(.038,.012,.013)+wall*(.169+.848*lamp)*shade)*striped;
    float pane=vignette*smoothstep(.015,.11,panel.y)*smoothstep(.002,.183,1.-panel.y);
    float lightUp=impression.x*smoothstep(-.29,.14,2.*impression.x-panel.x);
    c=mix(c,room,.958*pane*lightUp);
  }
`;
