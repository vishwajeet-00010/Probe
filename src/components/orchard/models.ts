import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { fruits } from "./fruit-data";

// Coordinates and colours are baked into a few draw calls for each fruit.
// Paint uses display-space colours and analytic softboxes instead of an HDR download.
const vertexShader = `
varying vec3 vN, vP, vTint;
uniform vec2 pull;
uniform vec3 anchor;
void main(){
 vN=normalMatrix*normal;
 vP=position;
 vTint=color;
 vec4 point = modelViewMatrix*vec4(position,1.);
 // Stretch only the skin facing the pull. Each mesh uses the same centre,
 // so the eyes, seeds and leaves follow the flesh as it stretches.
 if (anchor.z > 0. && dot(pull,pull) > .00001) {
   vec2 offset=(point.xy-anchor.xy)/anchor.z;
   vec2 direction=normalize(pull);
   float weight=smoothstep(-.08,1.02,dot(offset,direction));
   point.xy+=pull*(weight*weight+.08)*anchor.z;
   vN.xy-=pull*weight*.43*length(vN);
 }
 gl_Position=projectionMatrix*point;
}`;
const fragmentShader = `
varying vec3 vN, vP, vTint;
uniform float shine;
uniform float peel;
float panel(vec3 r, vec3 d, vec2 size){
 vec3 a=normalize(cross(d,vec3(0.,1.,0.)));
 vec2 p = abs(vec2(dot(r,a),dot(r,cross(a,d))))-size;
 float box=length(max(p,0.))+min(max(p.x,p.y),0.);
 return (1.-smoothstep(-.02,.055,box))*smoothstep(.3,.7,dot(r,d));
}
void main(){
 vec3 n=normalize(vN);
 vec3 p=vP*82.;
 float grain=sin(p.x)*sin(p.y)*cos(p.z);
 n=normalize(n+peel*.007*vec3(grain,cos(p.x+p.y)*sin(p.z),0.));
 float f=clamp(n.z,0.,1.);
 vec3 r=reflect(vec3(0.,0.,-1.),n);
 vec3 c=vTint;
 float key=dot(n,normalize(vec3(-.55,.78,.52)));
 float rim=pow(1.-f,1.8);
 float ring=exp(-((f-.31)*(f-.31)*100.));
 float low=smoothstep(.1,.94,-n.y);
 vec3 col=c*(.83+.23*key+.12*f-.40*ring);
 col+=pow(c,vec3(.67))*low*(.19+shine*.135);
 // Internal reflections near the curved edge of the skin.
 float inner = smoothstep(.25,.35,f)*(1.-smoothstep(.44,.52,f));
 col=mix(col,col*vec3(.89,.72,.82),inner*shine);
 col+=vec3(.99,.76,.62)*inner*pow(max(0.,-n.y),4.)*.36*shine;
 col+=pow(c,vec3(.57))*pow(max(0.,dot(n,normalize(vec3(.39,.48,.74)))),11.)*.12;
 col+=vec3(.96,.87,1.)*panel(r,normalize(vec3(-.30,-.68,-.66)),vec2(.49,.11))*.15*shine;
 col+=vec3(1.,.81,.64)*pow(max(0.,dot(n,normalize(vec3(.44,-.84,.25)))),12.)*.18*shine;
 col+=c*rim*.23;
 col+=vec3(1.,.91,.83)*pow(1.-f,4.)*.94;
 col+=vec3(.75,.85,1.)*pow(max(dot(n,normalize(vec3(.9,.2,.27))),0.),15.)*.45*shine;
 col+=vec3(1.,.83,.75)*pow(max(dot(n,normalize(vec3(-.95,-.04,.2))),0.),26.)*.64*shine;
 vec3 lamp=normalize(vec3(-.51,.86,.24));
 float gloss=panel(r,lamp,vec2(.347,.132))*.94+panel(r,normalize(vec3(.82,.45,-.2)),vec2(.07,.26))*.81+
  panel(r,normalize(vec3(-.50,.48,-.77)),vec2(.50,.047))*.98+
  panel(r,normalize(vec3(.08,-.81,-.61)),vec2(.23,.034))*.7;
 gloss+=pow(max(0.,dot(r,lamp)),9.)*.28;
 gloss+=pow(max(0.,dot(r,normalize(vec3(-.75,.20,.60)))),130.)*.7;
 col=mix(col,vec3(1.,.995,.976),clamp(gloss*shine,0.,1.));
 gl_FragColor=vec4(col,1.);
}`;

function material(shine = 1, peel = 0) {
  return new T.ShaderMaterial({
    vertexShader,
    fragmentShader,
    vertexColors: true,
    uniforms: {
      pull: { value: new T.Vector2() },
      anchor: { value: new T.Vector3() },
      shine: { value: shine },
      peel: { value: peel },
    },
  });
}

type Shape = (p: T.Vector3) => void;
function solid(
  color: string,
  scale: number[],
  offset: number[],
  shape?: Shape,
  detail = 24,
  turn = [0, 0, 0],
) {
  const g = new T.SphereGeometry(1, detail, Math.round(detail * 0.67));
  const v = g.getAttribute("position"),
    tint = new T.Color(color).convertLinearToSRGB();
  const colors = new Float32Array(v.count * 3);
  const p = new T.Vector3();
  for (let i = 0; i < v.count; i++) {
    p.fromBufferAttribute(v, i);
    shape?.(p);
    v.setXYZ(i, p.x * scale[0], p.y * scale[1], p.z * scale[2]);
    tint.toArray(colors, i * 3);
  }
  g.setAttribute("color", new T.BufferAttribute(colors, 3));
  if (shape) g.computeVertexNormals();
  g.rotateZ(turn[2]).rotateX(turn[0]).rotateY(turn[1]);
  g.translate(offset[0], offset[1], offset[2]);
  return g;
}

function sprout(
  x: number,
  y: number,
  z: number,
  length: number,
  width: number,
  angle: number,
  yaw: number,
  bend: number,
  tint: string,
) {
  return solid(
    tint,
    [width, length / 2, 0.066],
    [x, y, z],
    (p) => {
      p.y += 1;
      p.x *= 1.06 - 0.27 * p.y;
      p.z += bend * p.y * p.y + Math.abs(p.x) * 0.85;
    },
    32,
    [0, yaw, angle],
  );
}

export function buildFruit(index: number) {
  const group = new T.Group();
  const body: T.BufferGeometry[] = [],
    decor: T.BufferGeometry[] = [],
    features: T.BufferGeometry[] = [];
  const skin = fruits[index].skin;
  let depth = 0.75,
    eyeY = -0.1;
  if (index === 0) {
    const profile = (v: number) => 0.82 + 0.248 * v - 0.035 * v * v;
    body.push(
      solid(
        skin,
        [1, 0.86, 0.94],
        [0, -0.09, 0],
        (p) => {
          const w = profile(p.y);
          p.x *= w;
          p.z *= w;
          p.y -= Math.pow(Math.max(0, p.y), 16) * 0.12;
        },
        96,
      ),
    );
    for (let i = 0; i < 8; i++) {
      const angle = (i * Math.PI) / 4 + 0.21;
      decor.push(
        sprout(
          0,
          0.655,
          0,
          i % 2 ? 0.61 : 0.68,
          0.161,
          -1.34,
          angle,
          -1.32,
          i % 2 ? "#32ba41" : "#6dd71e",
        ),
      );
    }
    decor.push(sprout(-0.012, 0.6, 0, 0.41, 0.075, -0.24, 0.2, 0.3, "#2fa834"));
    for (let row = 0; row < 6; row++) {
      const v = 0.72 - row * 0.295;
      const radius = Math.sqrt(1 - v * v) * profile(v);
      const count = [10, 13, 14, 12, 10, 7][row];
      for (let i = 0; i < count; i++) {
        const a = ((i + 0.5 * (row % 2)) * Math.PI * 2) / count;
        const x = radius * Math.sin(a),
          z = radius * 0.94 * Math.cos(a),
          y = v * 0.86 - 0.09;
        if (z > 0 && Math.abs(x) < 0.52 && y < 0.25 && y > -0.49) continue;
        decor.push(
          solid(
            "#ffcd62",
            [0.027, 0.052, 0.019],
            [x, y, z],
            (p) => {
              p.x *= 1 - p.y * 0.21;
            },
            14,
            [(row - 2.8) * 0.27, a, -0.18 * Math.sin(a)],
          ),
        );
      }
    }
  } else if (index === 2) {
    depth = 0.273;
    eyeY = 0.005;
    const disc: Shape = (p) => {
      const radius = Math.hypot(p.x, p.y);
      if (radius > 0) {
        const s = Math.sqrt(1 - Math.pow(p.z, 6)) / radius;
        p.x *= s;
        p.y *= s;
      }
      p.z = Math.sign(p.z) * Math.pow(Math.abs(p.z), 0.53);
    };
    body.push(
      solid("#97602e", [0.912, 0.952, 0.233], [0, 0, -0.028], disc, 88),
    );
    body.push(solid(skin, [0.86, 0.9, 0.066], [0, 0, 0.173], disc, 80));
    body.push(
      solid("#d4ff70", [0.73, 0.76, 0.041], [0, 0, 0.207], undefined, 64),
    );
    decor.push(
      solid("#fffcbb", [0.375, 0.414, 0.035], [0, 0, 0.24], undefined, 56),
    );
    for (let i = 0; i < 40; i++) {
      const a = (i * Math.PI) / 20;
      const ring = 0.56 + 0.038 * Math.sin(i * 8.5);
      decor.push(
        solid(
          "#edff8b",
          [0.028, 0.206, 0.013],
          [0.56 * Math.sin(a), 0.59 * Math.cos(a), 0.236],
          undefined,
          12,
          [0, 0, -a],
        ),
      );
      if (i % 2 === 0 || i % 5 !== 0)
        decor.push(
          solid(
            "#3a321b",
            [0.024, 0.064, 0.018],
            [ring * Math.sin(a), ring * 1.05 * Math.cos(a), 0.247],
            undefined,
            14,
            [0, 0, -a],
          ),
        );
    }
  } else if (index === 4) {
    depth = 0.834;
    eyeY = -0.095;
    body.push(
      solid(
        skin,
        [0.93, 0.844, 0.895],
        [0, -0.05, 0],
        (p) => {
          p.y -= Math.pow(Math.max(0, p.y), 13) * 0.22;
        },
        80,
      ),
    );
    for (let i = 0; i < 6; i++) {
      decor.push(
        sprout(0, 0.61, 0, 0.443, 0.14, -1.12, i * 1.047, 0.18, "#3530a7"),
      );
    }
    decor.push(solid("#191767", [0.19, 0.085, 0.19], [0, 0.64, 0]));
  } else {
    const lemon = index === 3,
      pear = index === 5;
    const scale = lemon
      ? [0.9, 0.674, 0.71]
      : pear
        ? [0.734, 0.861, 0.755]
        : [0.909, 0.861, 0.896];
    depth = lemon ? 0.665 : pear ? 0.705 : 0.853;
    eyeY = pear ? -0.215 : -0.144;
    body.push(
      solid(
        skin,
        scale,
        [0, -0.111, 0],
        (p) => {
          if (lemon) p.x *= 1 + Math.pow(p.x, 18) * 0.15;
          if (pear) {
            const f =
              1 -
              0.366 * p.y -
              0.164 * Math.exp(-Math.pow(4 * (p.y - 0.51), 2));
            p.x *= f;
            p.z *= f;
          }
          p.y -= Math.pow(Math.max(0, p.y), 14) * 0.128;
        },
        88,
      ),
    );
    const top = lemon ? 0.472 : 0.621;
    decor.push(sprout(-0.02, top, 0, 0.367, 0.062, 0.39, 0, -0.24, "#51811a"));
    decor.push(
      sprout(-0.02, top + 0.06, 0, 0.75, 0.168, -1.12, -0.4, -0.35, "#3fc338"),
    );
    if (!pear)
      decor.push(
        sprout(-0.02, top + 0.02, 0, 0.431, 0.121, 1.12, 0.3, -0.26, "#79d527"),
      );
  }
  const eyes: T.BufferGeometry[] = [];
  for (const side of [-1, 1]) {
    const x = 0.238 * side;
    eyes.push(
      solid("#251322", [0.081, 0.122, 0.07], [x, 0, depth], undefined, 32),
    );
    eyes.push(
      solid(
        "#ffffff",
        [0.024, 0.033, 0.014],
        [x - 0.021, 0.042, depth + 0.065],
        undefined,
        16,
      ),
    );
    eyes.push(
      solid(
        "#fff5ee",
        [0.012, 0.014, 0.007],
        [x + 0.027, -0.041, depth + 0.066],
        undefined,
        14,
      ),
    );
  }
  const mouth = new T.TubeGeometry(
    new T.QuadraticBezierCurve3(
      new T.Vector3(-0.068, eyeY - 0.121, depth + 0.026),
      new T.Vector3(0, eyeY - 0.215, depth + 0.049),
      new T.Vector3(0.068, eyeY - 0.121, depth + 0.034),
    ),
    18,
    0.013,
    9,
    false,
  );
  const dark = new T.Color("#38142b").convertLinearToSRGB();
  const colors = new Float32Array(mouth.attributes.position.count * 3);
  for (let i = 0; i < colors.length; i += 3) dark.toArray(colors, i);
  mouth.setAttribute("color", new T.BufferAttribute(colors, 3));
  features.push(mouth);
  function add(
    parts: T.BufferGeometry[],
    name: string,
    shine: number,
    grain = 0,
  ) {
    const mesh = new T.Mesh(mergeGeometries(parts)!, material(shine, grain));
    mesh.name = name;
    group.add(mesh);
    parts.forEach((g) => g.dispose());
    return mesh;
  }
  add(body, "body", 1, Number(index === 1 || index === 3));
  add(decor, "detail", 0.66);
  add(eyes, "eyes", 0.37).position.y = eyeY;
  add(features, "smile", 0.18);
  return group;
}

export function drop(index: number) {
  return new T.Mesh(
    solid(fruits[index].skin, [1, 1, 1], [0, 0, 0], undefined, 18),
    material(),
  );
}
