// Shared, deterministic asset factory for the offline turntable and live inspection.
import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
export function studio(renderer, scene) {
  const room = new RoomEnvironment(),
    pm = new T.PMREMGenerator(renderer);
  const map = pm.fromScene(room, 0.025);
  room.dispose();
  pm.dispose();
  scene.environment = map.texture;
  scene.environmentIntensity = 0.45;
  return () => {
    scene.environment = null;
    map.dispose();
  };
}
function rim(w, d, r) {
  const s = new T.Shape(),
    a = w / 2,
    b = d / 2;
  s.moveTo(-a + r, -b);
  s.lineTo(a - r, -b);
  s.absarc(a - r, -b + r, r, -Math.PI / 2, 0, false);
  s.lineTo(a, b - r);
  s.absarc(a - r, b - r, r, 0, Math.PI / 2, false);
  s.lineTo(-a + r, b);
  s.absarc(-a + r, b - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(-a, -b + r);
  s.absarc(-a + r, -b + r, r, Math.PI, Math.PI * 1.5, false);
  return s;
}
export function keeper() {
  const root = new T.Group(),
    lid = new T.Group(),
    seal = new T.Group(),
    stock = new T.Group(),
    base = new T.Group();
  root.add(lid, seal, stock, base);
  const materials = new Map();
  function finish(color, roughness = 0.34, metalness = 0.08) {
    const k = color + "-" + roughness;
    if (!materials.has(k))
      materials.set(
        k,
        new T.MeshStandardMaterial({ color, roughness, metalness }),
      );
    return materials.get(k);
  }
  const glass = new T.MeshPhysicalMaterial({
    transparent: true,
    opacity: 0.22,
    color: 0xdbfff6,
    roughness: 0.11,
    metalness: 0.35,
    clearcoat: 1,
    side: T.DoubleSide,
    depthWrite: false,
  });
  const edge = new T.MeshPhysicalMaterial({
    transparent: true,
    opacity: 0.61,
    color: 0xc3efea,
    roughness: 0.09,
    metalness: 0.63,
    clearcoat: 1,
  });
  const green = finish(0x054833, 0.26),
    rubber = finish(0x8de8bf),
    light = finish(0xf7fff0);
  function put(parent, g, m, x, y, z) {
    const part = new T.Mesh(g, m);
    part.position.set(x, y, z);
    parent.add(part);
    return part;
  }
  function box(p, w, h, d, m, y, r = 0.09, x = 0, z = 0) {
    return put(p, new RoundedBoxGeometry(w, h, d, 3, r), m, x, y, z);
  }
  function ring(p, w, h, d, r, m, y, t = 0.065) {
    const outline = rim(w, d, r);
    outline.holes.push(rim(w - t * 2, d - t * 2, r - t));
    const geo = new T.ExtrudeGeometry(outline, {
      depth: h,
      bevelSegments: 3,
      bevelSize: 0.012,
      bevelThickness: 0.012,
      curveSegments: 10,
    });
    geo.rotateX(-Math.PI / 2);
    return put(p, geo, m, 0, y, 0);
  }
  box(lid, 3.74, 0.19, 2.6, green, 0.725, 0.13);
  ring(lid, 3.69, 0.06, 2.55, 0.26, green, 0.803, 0.115);
  ring(lid, 3.49, 0.08, 2.34, 0.25, green, 0.593, 0.08);
  ring(seal, 3.64, 0.083, 2.49, 0.235, rubber, 0.535, 0.124);
  for (const sign of [-1, 1]) {
    box(lid, 0.18, 0.39, 1.12, green, 0.589, 0.07, 1.858 * sign);
    box(lid, 0.035, 0.05, 0.68, rubber, 0.51, 0.02, 1.95 * sign);
    for (let i = -3; i < 4; i++)
      box(lid, 0.038, 0.09, 0.02, green, 0.647, 0.009, 1.945 * sign, i * 0.073);
  }
  ring(base, 3.56, 1.23, 2.4, 0.31, glass, -0.76, 0.052);
  ring(base, 3.6, 0.067, 2.45, 0.29, edge, 0.455, 0.105);
  ring(base, 3.55, 0.077, 2.397, 0.31, edge, -0.773, 0.093);
  box(base, 3.46, 0.1, 2.29, glass, -0.748);
  const stamp = document.createElement("canvas");
  stamp.width = 512;
  stamp.height = 160;
  const c = stamp.getContext("2d");
  c.fillStyle = "#fff";
  c.font = "bold 125px Arial";
  c.textAlign = "center";
  c.fillText("Probe", 256, 122);
  const tex = new T.CanvasTexture(stamp);
  tex.colorSpace = T.SRGBColorSpace;
  put(
    base,
    new T.PlaneGeometry(1.73, 0.54),
    new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }),
    0,
    -0.15,
    1.225,
  ).renderOrder = 4;
  const sphere = new T.SphereGeometry(1, 32, 22),
    berry = new T.SphereGeometry(1, 36, 30),
    pos = berry.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const k = 1 + pos.getY(i) * 0.34;
    pos.setX(i, pos.getX(i) * k);
    pos.setZ(i, pos.getZ(i) * k);
  }
  berry.computeVertexNormals();
  const seeds = [],
    leaves = [];
  function fruit(x, y, z, i) {
    const obj = new T.Group();
    obj.position.set(x, y, z);
    obj.rotation.set(0.21 * Math.sin(i), i * 0.7, 0.8 * Math.cos(i * 5));
    stock.add(obj);
    const red = finish([0xb91010, 0xc7180a, 0xdc2411][i % 3], 0.245);
    put(obj, berry, red, 0, 0, 0).scale.set(0.315, 0.394, 0.311);
    for (let j = 0; j < 80; j++) {
      const v = j / 43 - 0.9,
        a = j * 2.4,
        rad = Math.sqrt(1 - v * v) * (1 + v * 0.34);
      const m = new T.Object3D();
      m.position.set(
        0.32 * rad * Math.cos(a),
        v * 0.405,
        0.315 * rad * Math.sin(a),
      );
      m.scale.set(0.008, 0.015, 0.009);
      obj.updateMatrix();
      m.updateMatrix();
      seeds.push(obj.matrix.clone().multiply(m.matrix));
    }
    for (let n = 0; n < 6; n++) {
      const a = (n * Math.PI) / 3,
        m = new T.Object3D();
      m.position.set(0.13 * Math.cos(a), 0.366, 0.13 * Math.sin(a));
      m.rotation.set(0, -a, -0.29);
      m.scale.set(0.185, 0.027, 0.064);
      m.updateMatrix();
      leaves.push(obj.matrix.clone().multiply(m.matrix));
    }
  }
  function batch(arr, mat) {
    const batch = new T.InstancedMesh(
      new T.SphereGeometry(1, 6, 4),
      mat,
      arr.length,
    );
    arr.forEach((m, i) => batch.setMatrixAt(i, m));
    stock.add(batch);
  }
  for (let i = 0; i < 30; i++) {
    const x = -1.28 + (i % 5) * 0.64,
      y = i > 14 ? 0.087 : -0.403,
      z = ((Math.floor(i / 5) % 3) - 1) * 0.67;
    if (i % 4 === 1) {
      put(stock, sphere, finish(0xff7406, 0.43), x, y, z).scale.set(
        0.336,
        0.313,
        0.36,
      );
      continue;
    }
    fruit(x, y, z, i);
  }
  batch(seeds, finish(0xd89843));
  batch(leaves, finish(0x317819));
  for (let i = 0; i < 17; i++) {
    const a = i * 2.4;
    put(
      stock,
      sphere,
      finish(0x293458),
      1.32 * Math.cos(a),
      0.285,
      0.856 * Math.sin(a),
    ).scale.setScalar(0.123);
  }
  for (let i = 0; i < 3; i++)
    box(
      lid,
      0.115,
      0.022,
      0.115,
      i === 0 ? light : rubber,
      0.827,
      0.02,
      (i - 1) * 0.18,
    );
  function pose(f) {
    lid.position.y = 1.38 * f;
    lid.rotation.x = -0.12 * f;
    lid.rotation.z = 0.075 * f;
    seal.position.y = 0.81 * f;
    stock.position.y = 0.31 * f;
    base.position.y = -0.62 * f;
    root.position.y = -0.32 * f;
  }
  return { root, pose };
}
export function disposeObject(root) {
  const resources = new Set();
  root.traverse((m) => {
    if (m.geometry) resources.add(m.geometry);
    if (m.material) {
      resources.add(m.material);
      if (m.material.map) resources.add(m.material.map);
    }
    if (m.isInstancedMesh) resources.add(m);
  });
  resources.forEach((r) => r.dispose());
}
