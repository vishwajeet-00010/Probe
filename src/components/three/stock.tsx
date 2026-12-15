import { useLayoutEffect, useRef } from "react";
import { Color, InstancedMesh, Object3D } from "three";
import { RoundedBox } from "@react-three/drei/core/RoundedBox";

type Vec = [number, number, number];
export function Block({
  size,
  at,
  color = "#e7eeeb",
  radius = 0.026,
  metal = 0,
  alpha = 1,
}: {
  size: Vec;
  at: Vec;
  color?: string;
  radius?: number;
  metal?: number;
  alpha?: number;
}) {
  return (
    <RoundedBox
      position={at}
      args={size}
      radius={Math.min(radius, Math.min(...size) * 0.45)}
      smoothness={2}
      bevelSegments={2}
    >
      <meshStandardMaterial
        color={color}
        roughness={metal ? 0.29 : 0.48}
        metalness={metal}
        transparent={alpha < 1}
        opacity={alpha}
        depthWrite={alpha === 1}
      />
    </RoundedBox>
  );
}
// Combine individual fruit, stems and salad leaves into one draw call per shelf.
type Piece = [Vec, Vec, string, number?, number?];
function Produce({ pieces }: { pieces: Piece[] }) {
  const ref = useRef<InstancedMesh>(null);
  useLayoutEffect(() => {
    const dummy = new Object3D();
    pieces.forEach(([[x, y, z], [w, h, d], color, rz = 0, rx = 0], i) => {
      dummy.position.set(x, y, z);
      dummy.scale.set(w, h, d);
      dummy.rotation.set(rx, i * 1.82, rz);
      dummy.updateMatrix();
      ref.current!.setMatrixAt(i, dummy.matrix);
      ref.current!.setColorAt(i, new Color(color));
    });
    ref.current!.instanceMatrix.needsUpdate = true;
    if (ref.current!.instanceColor)
      ref.current!.instanceColor.needsUpdate = true;
    ref.current!.computeBoundingSphere();
  }, [pieces]);
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, pieces.length]}>
      <sphereGeometry args={[1, 16, 12]} />
      <meshStandardMaterial roughness={0.48} />
    </instancedMesh>
  );
}
const harvest: Piece[] = [],
  greens: Piece[] = [],
  citrus: Piece[] = [];
for (let i = 0; i < 24; i++) {
  const x = -0.86 + (i % 6) * 0.34 + 0.025 * Math.sin(i * 7),
    y = 0.185 + (i > 17 ? 0.235 : 0),
    z = i > 17 ? 0.11 : Math.floor(i / 6) * 0.3 - 0.36;
  const tint = ["#ec3a10", "#ff5820", "#ac1810", "#e03013"];
  harvest.push([[x, y, z], [0.178, 0.166, 0.177], tint[i % 4]]);
  for (let k = 0; k < 5; k++)
    harvest.push([
      [x, y + 0.16, z],
      [0.015, 0.025, 0.093],
      "#47751a",
      0.3 * k,
      0.13,
    ]);
  citrus.push([
    [x, y, z],
    [0.175, 0.176, 0.175],
    ["#ff9704", "#f58106", "#fbbc18", "#ff9f00"][i % 4],
  ]);
  citrus.push([[x, y + 0.17, z], [0.045, 0.02, 0.087], "#397730", 0.6, 0.12]);
}
for (let i = 0; i < 92; i++) {
  const t = i * 2.4,
    r = 0.09 + (i % 9) * 0.028;
  const x = [-0.65, 0, 0.65][i % 3] + Math.cos(t) * r,
    z = Math.sin(t) * r + 0.08;
  const color = [
    "#55a338",
    "#227139",
    "#92c73c",
    "#569c1d",
    "#b5d851",
    "#38712b",
  ][i % 6];
  greens.push([
    [x, 0.26 + 0.055 * Math.sin(i), z],
    [0.134, 0.31, 0.073],
    color,
    Math.sin(t) * 1.14,
    Math.cos(t) * 0.92,
  ]);
  for (let j = 0; j < 3; j++)
    greens.push([
      [
        x + 0.08 * Math.sin(j * 2),
        0.44 + 0.05 * Math.sin(i + j),
        z + 0.06 * Math.cos(j * 2),
      ],
      [0.115, 0.1, 0.094],
      color,
    ]);
}
function Crate() {
  return (
    <>
      <Block
        at={[0, 0.117, 0.06]}
        size={[2.12, 0.21, 1.13]}
        color="#b8dacf"
        alpha={0.34}
      />
      <Block
        at={[0, 0.22, 0.63]}
        size={[2.12, 0.034, 0.042]}
        color="#b4cecb"
        metal={0.36}
      />
    </>
  );
}
function Bottle({ x }: { x: number }) {
  return (
    <group position={[x, 0, 0.26]}>
      <mesh position={[0, 0.255, 0]}>
        <cylinderGeometry args={[0.142, 0.15, 0.49, 32]} />
        <meshStandardMaterial color="#fffceb" />
      </mesh>
      <mesh position={[0, 0.496, 0]} scale={[0.142, 0.115, 0.142]}>
        <sphereGeometry args={[1, 32, 14]} />
        <meshStandardMaterial color="#fffceb" />
      </mesh>
      <mesh position={[0, 0.603, 0]}>
        <cylinderGeometry args={[0.08, 0.083, 0.1, 24]} />
        <meshStandardMaterial color="#f6f5de" />
      </mesh>
      <mesh position={[0, 0.66, 0]}>
        <cylinderGeometry args={[0.094, 0.094, 0.074, 24]} />
        <meshStandardMaterial color="#127b64" />
      </mesh>
      <mesh position={[0, 0.27, 0]}>
        <cylinderGeometry args={[0.151, 0.153, 0.18, 32]} />
        <meshStandardMaterial color="#bedbd1" />
      </mesh>
      <Block
        size={[0.089, 0.094, 0.016]}
        at={[0, 0.27, 0.152]}
        color="#126f59"
      />
    </group>
  );
}
export function Stock({ index }: { index: number }) {
  switch (index) {
    case 0:
      return (
        <>
          <Produce pieces={harvest} />
          <Crate />
        </>
      );
    case 1:
      return (
        <>
          <Produce pieces={greens} />
          <Crate />
        </>
      );
    case 2:
      return (
        <>
          {[-0.86, -0.53, -0.2].map((x) => (
            <Bottle key={x} x={x} />
          ))}
          {[0, 1].map((i) => (
            <group key={i} position={[0.51, i * 0.32, 0]}>
              <Block
                size={[0.97, 0.27, 1.06]}
                at={[0, 0.15, 0]}
                color={i ? "#ffca76" : "#f9ece0"}
                radius={0.08}
              />
              <Block
                size={[1, 0.064, 1.085]}
                at={[0, 0.292, 0]}
                color="#2d7663"
              />
              <Block
                size={[0.38, 0.135, 0.02]}
                at={[0, 0.15, 0.533]}
                color="#fffef0"
              />
            </group>
          ))}
        </>
      );
    default:
      return (
        <>
          <Produce pieces={citrus} />
          <Crate />
        </>
      );
  }
}
