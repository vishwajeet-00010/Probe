"use client";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { AdaptiveDpr } from "@react-three/drei/core/AdaptiveDpr";
import { useEffect, useMemo, useRef } from "react";
import { keeper, disposeObject, studio } from "./keeper.mjs";
type Controls = {
  angle: number;
  opened: boolean;
  idle: boolean;
  visible: boolean;
  still: boolean;
  lost: () => void;
  ready: () => void;
};
function Turntable({
  angle,
  opened,
  idle,
  visible,
  still,
  lost,
  ready,
}: Controls) {
  const model = useMemo(() => keeper(), []);
  const { gl, get, invalidate } = useThree();
  const opening = useRef(0),
    spin = useRef(0);
  useEffect(() => {
    const destroy = studio(gl, get().scene);
    gl.domElement.addEventListener("webglcontextlost", lost);
    const raf = requestAnimationFrame(() => {
      invalidate();
      ready();
    });
    return () => {
      cancelAnimationFrame(raf);
      gl.domElement.removeEventListener("webglcontextlost", lost);
      destroy();
      disposeObject(model.root);
    };
  }, [get, gl, invalidate, lost, ready, model]);
  useEffect(() => {
    if (visible) invalidate();
  }, [angle, opened, idle, visible, invalidate]);
  useFrame(({ camera, performance }, dt) => {
    if (!visible) return;
    const delta = Math.min(0.05, dt);
    if (idle && !still) spin.current += delta * 0.32;
    const progress = Number(opened);
    opening.current +=
      (progress - opening.current) * (still ? 1 : 1 - Math.exp(-7 * delta));
    model.pose(opening.current);
    camera.lookAt(0, 0, 0);
    model.root.rotation.set(0.06, angle + spin.current - 0.42, 0.045);
    if ((idle && !still) || Math.abs(progress - opening.current) > 0.001) {
      invalidate();
      if (dt > 0.05 && dt < 0.18) performance.regress();
    }
  });
  return <primitive object={model.root} />;
}
export default function Inspection(props: Controls) {
  return (
    <Canvas
      frameloop={props.visible ? "demand" : "never"}
      dpr={[1, 1.5]}
      camera={{ fov: 30, position: [0, 3.55, 10.8] }}
      gl={{ alpha: true, antialias: true, powerPreference: "low-power" }}
    >
      <hemisphereLight args={["#ffffff", "#ffcfab", 0.64]} />
      <directionalLight position={[-4, 6, 5]} intensity={1.34} />
      <AdaptiveDpr />
      <Turntable {...props} />
    </Canvas>
  );
}
