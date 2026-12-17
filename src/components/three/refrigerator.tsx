"use client";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { AdaptiveDpr } from "@react-three/drei/core/AdaptiveDpr";
import {
  Group,
  Color,
  CanvasTexture,
  SRGBColorSpace,
  MathUtils,
  PMREMGenerator,
} from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { Block, Stock } from "./stock";
import type { StageProps } from "../landing/stage";

function Studio() {
  const { gl, get } = useThree();
  useLayoutEffect(() => {
    const { scene } = get();
    const room = new RoomEnvironment(),
      gen = new PMREMGenerator(gl);
    const target = gen.fromScene(room, 0.035);
    scene.environment = target.texture;
    scene.environmentIntensity = 0.56;
    room.dispose();
    gen.dispose();
    return () => {
      scene.environment = null;
      target.dispose();
    };
  }, [gl, get]);
  return (
    <>
      <hemisphereLight args={["#fcffff", "#b2c9bc", 0.56]} />
      <directionalLight position={[-4, 5, 4]} intensity={1.75} />
      <directionalLight position={[4, 3, -5]} intensity={1.2} />
    </>
  );
}

function Screen({ temp, warning }: { temp: number; warning: boolean }) {
  const map = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 1024;
    canvas.height = 152;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#101f21";
    ctx.fillRect(0, 0, 1024, 152);
    ctx.fillStyle = warning ? "#ffbd54" : "#67ffc8";
    ctx.font = "bold 108px monospace";
    ctx.fillText(temp.toFixed(1) + "°C", 53, 112);
    ctx.beginPath();
    ctx.arc(858, 76, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ebfffa";
    ctx.font = "bold 68px Arial";
    ctx.fillText("Probe", 595, 99);
    const texture = new CanvasTexture(canvas);
    texture.colorSpace = SRGBColorSpace;
    texture.anisotropy = 4;
    return texture;
  }, [temp, warning]);
  useEffect(() => () => map.dispose(), [map]);
  return (
    <mesh position={[0, 2.172, 0.971]}>
      <planeGeometry args={[1.78, 0.26]} />
      <meshBasicMaterial map={map} toneMapped={false} />
    </mesh>
  );
}
const heights = [0.97, 0.065, -0.81, -1.67];
const metal = "#d1dcd9",
  trim = "#304642",
  edge = "#809493";
function Housing() {
  return (
    <>
      <Block
        size={[2.74, 4.86, 0.24]}
        at={[0, 0, -0.76]}
        radius={0.13}
        metal={0.68}
        color={metal}
      />
      <Block
        size={[2.76, 0.65, 1.78]}
        at={[0, 2.105, 0]}
        radius={0.112}
        metal={0.62}
        color={metal}
      />
      <Block
        size={[2.75, 0.65, 1.78]}
        at={[0, -2.08, 0]}
        radius={0.09}
        metal={0.67}
        color={metal}
      />
      <Block size={[2.47, 0.12, 1.58]} at={[0, -2.439, 0]} color={trim} />
      {[-1, 1].map((s) => (
        <group key={s}>
          <Block
            size={[0.216, 4.73, 1.7]}
            at={[s * 1.266, 0, -0.027]}
            radius={0.085}
            metal={0.65}
            color={metal}
          />
          <Block
            size={[0.047, 3.61, 0.052]}
            at={[s * 1.137, 0, 0.52]}
            color="#fcfffd"
          />
          <Block
            size={[0.052, 3.59, 0.021]}
            at={[s * 1.139, 0, 0.553]}
            color="#bafff1"
          />
          {[-0.54, 0.54].map((z) => (
            <Block
              key={z}
              size={[0.215, 0.129, 0.23]}
              at={[s * 1.015, -2.542, z]}
              color="#1a3833"
            />
          ))}
        </group>
      ))}
      <Block size={[2.25, 3.59, 0.063]} at={[0, 0, -0.62]} color="#6d8583" />
      <Block
        size={[2.7, 0.52, 0.108]}
        at={[0, 2.17, 0.862]}
        color={metal}
        metal={0.72}
        radius={0.05}
      />
      <Block
        size={[1.91, 0.344, 0.08]}
        at={[0, 2.17, 0.927]}
        color="#101f21"
        radius={0.039}
      />
      <Block
        size={[2.37, 0.317, 0.06]}
        at={[0, -2.164, 0.89]}
        color="#243633"
      />
      {Array.from({ length: 6 }, (_, i) => (
        <Block
          key={i}
          size={[2.39, 0.024, 0.043]}
          at={[0, -2.301 + i * 0.054, 0.928]}
          metal={0.68}
          color={edge}
        />
      ))}
      <Block
        size={[0.057, 0.311, 0.027]}
        at={[0.856, -2.164, 0.945]}
        color={edge}
        metal={0.48}
      />
      <Block
        size={[0.057, 0.311, 0.027]}
        at={[-0.856, -2.164, 0.945]}
        color={edge}
        metal={0.48}
      />
      <Block
        size={[0.16, 0.36, 0.13]}
        at={[1.06, 1.453, 0.38]}
        color="#304545"
      />
      <Block
        size={[0.08, 0.07, 0.02]}
        at={[1.06, 1.49, 0.451]}
        color="#0cfbaf"
      />
    </>
  );
}
function Glass() {
  return (
    <group position={[-1.349, 0, 0]}>
      {[-1, 1].map((s) => (
        <group key={s}>
          <Block
            size={[0.164, 3.78, 0.166]}
            at={[s * 1.255, 0, 0]}
            color={metal}
            metal={0.8}
            radius={0.043}
          />
          <Block
            size={[0.065, 3.62, 0.099]}
            at={[s * 1.152, 0, -0.01]}
            color={trim}
          />
          <Block
            size={[2.66, 0.15, 0.164]}
            at={[0, s * 1.835, 0]}
            color={metal}
            metal={0.81}
            radius={0.039}
          />
          <Block
            size={[2.36, 0.064, 0.094]}
            at={[0, s * 1.746, -0.02]}
            color={trim}
          />
          <Block
            size={[0.094, 0.096, 0.234]}
            at={[-1.25, s * 0.957, 0.174]}
            metal={0.82}
            color={edge}
          />
          <Block
            size={[0.116, 0.26, 0.219]}
            at={[1.304, s * 1.47, 0]}
            metal={0.6}
            color={edge}
          />
        </group>
      ))}
      <Block
        size={[0.104, 2.17, 0.128]}
        at={[-1.25, 0, 0.284]}
        color={metal}
        metal={0.93}
        radius={0.05}
      />
      <mesh>
        <planeGeometry args={[2.29, 3.46]} />
        <meshStandardMaterial
          color="#bbfff9"
          transparent
          opacity={0.073}
          depthWrite={false}
          roughness={0.08}
          metalness={0.7}
        />
      </mesh>
      <mesh position={[-0.58, 0, 0.007]} rotation={[0, 0, -0.198]}>
        <planeGeometry args={[0.217, 3.48]} />
        <meshBasicMaterial
          color="#ffffff"
          transparent
          opacity={0.095}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}
type Props = Omit<StageProps, "setRotation"> & {
  visible: boolean;
  ready: () => void;
  lost: () => void;
};
function Unit({
  rig,
  rotation,
  temp,
  warning,
  shelf,
  visible,
  reduced,
  ready,
  lost,
}: Props) {
  const door = useRef<Group>(null),
    body = useRef<Group>(null),
    scanner = useRef<Group>(null),
    rack = useRef<Group>(null);
  const { gl, invalidate } = useThree();
  useEffect(() => {
    const canvas = gl.domElement;
    canvas.addEventListener("webglcontextlost", lost);
    const state = rig.current;
    state.frames.add(invalidate);
    const frame = requestAnimationFrame(() => {
      invalidate();
      ready();
    });
    return () => {
      cancelAnimationFrame(frame);
      canvas.removeEventListener("webglcontextlost", lost);
      state.frames.delete(invalidate);
    };
  }, [gl, rig, invalidate, ready, lost]);
  useEffect(() => {
    if (visible) invalidate();
  }, [visible, rotation, shelf, temp, warning, invalidate]);
  useFrame(({ camera, performance }, delta) => {
    if (!visible) return;
    const { x, y, zoom, open, scan } = rig.current;
    const k = reduced ? 1 : 1 - Math.exp(-10 * Math.min(delta, 0.06));
    let moving = false;
    function smooth(a: number, b: number) {
      if (Math.abs(a - b) < 0.0006) return b;
      moving = true;
      return MathUtils.lerp(a, b, k);
    }
    body.current!.rotation.y = smooth(
      body.current!.rotation.y,
      -0.41 + rotation + 0.29 * open + 0.08 * x,
    );
    body.current!.position.x = smooth(body.current!.position.x, -open * 0.67);
    door.current!.rotation.y = smooth(door.current!.rotation.y, open * 2.06);
    camera.position.set(
      smooth(camera.position.x, x * 0.46),
      smooth(camera.position.y, 2.54 - 1.52 * open - y * 0.36),
      smooth(camera.position.z, 13.65 - zoom * 0.54),
    );
    camera.lookAt(0, -0.05 - open * 0.22, 0);
    scanner.current!.visible = scan > 0 && scan < 1;
    scanner.current!.position.y = 1.68 - 3.36 * scan;
    rack.current!.children.forEach((row, i) => {
      row.position.z = smooth(row.position.z, shelf === i ? 0.53 : 0);
    });
    if (moving) {
      invalidate();
      if (delta > 0.045 && delta < 0.12) performance.regress();
    }
  });
  const indicator = warning ? "#ff9821" : "#14f8aa";
  return (
    <group ref={body} rotation={[0, -0.41, 0]}>
      <Housing />
      <Screen temp={temp} warning={warning} />
      <group ref={rack}>
        {heights.map((h, i) => (
          <group key={h} position={[0, h, 0]}>
            <Block
              size={[2.25, 0.055, 1.337]}
              at={[0, -0.027, 0.062]}
              color="#bbdcd6"
              metal={0.27}
            />
            <Block
              size={[2.265, 0.074, 0.057]}
              at={[0, -0.033, 0.741]}
              color={shelf === i ? indicator : metal}
              metal={0.55}
            />
            <Block
              size={[2.16, 0.036, 1.22]}
              at={[0, 0.006, 0.078]}
              color="#728d83"
            />
            <Stock index={i} />
          </group>
        ))}
      </group>
      <group position={[1.349, 0, 0.928]} ref={door}>
        <Glass />
      </group>
      <group ref={scanner}>
        <mesh position={[0, 0, 1.014]}>
          <planeGeometry args={[2.29, 0.02]} />
          <meshBasicMaterial color={indicator} toneMapped={false} />
        </mesh>
        <mesh position={[0, 0.09, 1.01]}>
          <planeGeometry args={[2.29, 0.18]} />
          <meshBasicMaterial color={indicator} transparent opacity={0.19} />
        </mesh>
      </group>
      <pointLight
        position={[0, 1, 1.43]}
        distance={3.6}
        intensity={1.25}
        color={warning ? "#ffa643" : new Color("#f1fffc")}
      />
    </group>
  );
}
export default function Refrigerator(props: Props) {
  return (
    <Canvas
      frameloop={props.visible ? "demand" : "never"}
      camera={{ fov: 25, near: 0.2, far: 40, position: [0, 2.54, 13.65] }}
      dpr={[1, window.innerWidth < 800 ? 1.2 : 1.75]}
      performance={{ min: 0.68, debounce: 500 }}
      gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}
      fallback={null}
    >
      <Studio />
      <AdaptiveDpr />
      <Unit {...props} />
    </Canvas>
  );
}
