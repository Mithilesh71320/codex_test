"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "motion/react";

const wheelSpin = {
  rotate: 360,
  transition: {
    duration: 0.8,
    repeat: Infinity,
    ease: "linear",
  },
};

const LANES = [-90, -30, 30, 90];
const COIN_COUNT = 8;

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function randomLane() {
  return LANES[Math.floor(Math.random() * LANES.length)];
}

function createCoin(id) {
  return {
    id,
    x: randomLane(),
    z: 130 + Math.random() * 220,
  };
}

function projectCoin(coin) {
  const normalized = clamp((coin.z + 100) / 360, 0, 1);
  const depth = 1 - normalized;
  const y = 26 + depth * 124;
  const spread = 0.55 + depth * 0.45;
  const scale = 0.56 + depth * 0.82;
  const opacity = 0.4 + depth * 0.6;
  return {
    y,
    x: coin.x * spread,
    scale,
    opacity,
  };
}

function Wheel() {
  return (
    <motion.div
      animate={wheelSpin}
      className="size-8 rounded-full border-4 border-slate-950 bg-slate-200 shadow-inner"
    >
      <div className="mx-auto mt-2 h-2 w-2 rounded-full bg-slate-950" />
    </motion.div>
  );
}

export default function MovingCarShowcase() {
  const x = useMotionValue(0);
  const z = useMotionValue(0);
  const roadOffset = useMotionValue(0);
  const [coins, setCoins] = useState(() =>
    Array.from({ length: COIN_COUNT }, (_, index) => createCoin(index))
  );
  const [score, setScore] = useState(0);

  const springX = useSpring(x, { stiffness: 170, damping: 20, mass: 0.35 });
  const springZ = useSpring(z, { stiffness: 170, damping: 22, mass: 0.4 });
  const springRoad = useSpring(roadOffset, { stiffness: 120, damping: 22, mass: 0.55 });

  const rotateY = useTransform(springX, [-140, 140], [-10, 10]);
  const bodyTilt = useTransform(springX, [-140, 140], [1.6, -1.6]);
  const laneParallaxX = useTransform(springX, [-140, 140], [-16, 16]);
  const laneParallaxZ = useTransform(springZ, [-60, 60], [-10, 10]);
  const carScale = useTransform(springZ, [-60, 60], [1.2, 0.8]);
  const carLift = useTransform(springZ, [-60, 60], [-22, 18]);
  const carPitch = useTransform(springZ, [-60, 60], [-4, 5]);

  const keysRef = useRef({
    ArrowLeft: false,
    ArrowRight: false,
    ArrowUp: false,
    ArrowDown: false,
  });
  const velocityRef = useRef({ x: 0, z: 0 });
  const lastFrameTimeRef = useRef(0);

  useEffect(() => {
    let frameId;

    const tick = (now) => {
      const maxX = 140;
      const maxZ = 60;
      const accel = 0.9;
      const friction = 0.88;
      const maxVelocity = 5;
      const delta = lastFrameTimeRef.current ? (now - lastFrameTimeRef.current) / 16.67 : 1;
      const { ArrowLeft, ArrowRight, ArrowUp, ArrowDown } = keysRef.current;
      const velocity = velocityRef.current;
      lastFrameTimeRef.current = now;

      if (ArrowLeft) velocity.x -= accel * delta;
      if (ArrowRight) velocity.x += accel * delta;
      if (ArrowUp) velocity.z -= accel * delta;
      if (ArrowDown) velocity.z += accel * delta;

      velocity.x = Math.max(-maxVelocity, Math.min(maxVelocity, velocity.x));
      velocity.z = Math.max(-maxVelocity, Math.min(maxVelocity, velocity.z));

      velocity.x *= friction;
      velocity.z *= friction;

      const nextX = x.get() + velocity.x;
      const nextZ = z.get() + velocity.z;

      if (nextX < -maxX || nextX > maxX) {
        velocity.x *= -0.35;
      }

      if (nextZ < -maxZ || nextZ > maxZ) {
        velocity.z *= -0.35;
      }

      x.set(Math.max(-maxX, Math.min(maxX, nextX)));
      z.set(Math.max(-maxZ, Math.min(maxZ, nextZ)));
      roadOffset.set(roadOffset.get() + (2.3 + Math.abs(velocity.z) * 1.1) * delta);

      setCoins((previous) => {
        let collectedCount = 0;
        const carX = x.get();
        const carZ = z.get();
        const updated = previous.map((coin) => {
          let nextCoin = {
            ...coin,
            z: coin.z - (1.35 + Math.abs(velocity.z) * 0.45) * delta,
          };

          if (Math.abs(nextCoin.x - carX) < 24 && Math.abs(nextCoin.z - carZ) < 18) {
            collectedCount += 1;
            nextCoin = createCoin(coin.id);
          } else if (nextCoin.z < -110) {
            nextCoin = createCoin(coin.id);
          }

          return nextCoin;
        });

        if (collectedCount > 0) {
          setScore((current) => current + collectedCount);
        }

        return updated;
      });

      frameId = window.requestAnimationFrame(tick);
    };

    frameId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(frameId);
      lastFrameTimeRef.current = 0;
    };
  }, [roadOffset, x, z]);

  function handleKeyDown(event) {
    if (event.key in keysRef.current) {
      event.preventDefault();
      keysRef.current[event.key] = true;
    }
  }

  function handleKeyUp(event) {
    if (event.key in keysRef.current) {
      event.preventDefault();
      keysRef.current[event.key] = false;
    }
  }

  function resetControls() {
    Object.keys(keysRef.current).forEach((key) => {
      keysRef.current[key] = false;
    });
  }

  return (
    <div className="rounded-3xl border border-[#dfe3e8] bg-white p-6 shadow-lg sm:p-8">
      <div className="mb-5">
        <h3 className="text-xl font-semibold text-slate-900">Interactive 3D Motion Demo</h3>
        <p className="mt-1 text-sm text-slate-500">
          Click the scene and use arrow keys to drive in 3D space:
          <span className="font-medium text-slate-700"> left/right</span> for lane
          control and <span className="font-medium text-slate-700">up/down</span> for
          depth movement. Collect coins to increase score.
        </p>
        <div className="mt-3 inline-flex items-center gap-2 rounded-full border border-amber-300 bg-amber-50 px-3 py-1 text-sm font-medium text-amber-900">
          Coins collected:
          <span className="rounded-full bg-amber-200 px-2 py-0.5">{score}</span>
        </div>
      </div>

      <div className="[perspective:1200px]">
        <div
          tabIndex={0}
          onKeyDown={handleKeyDown}
          onKeyUp={handleKeyUp}
          onBlur={resetControls}
          className="relative h-56 overflow-hidden rounded-2xl border border-slate-200 bg-gradient-to-b from-sky-100 to-slate-100 outline-none ring-primary/25 transition focus:ring-4 [transform:rotateX(6deg)]"
        >
          <div className="absolute inset-x-0 bottom-9 h-16 bg-gradient-to-b from-slate-500 to-slate-700" />
          <div className="absolute inset-x-0 bottom-17 h-2 bg-yellow-200/80" />

          <motion.div
            style={{ y: springRoad }}
            className="absolute inset-x-0 bottom-11 top-0 opacity-85"
          >
            <div className="absolute inset-x-[46%] top-0 h-[240%] w-[8%]">
              <div className="h-full w-full bg-[repeating-linear-gradient(to_bottom,rgba(255,255,255,0.9)_0px,rgba(255,255,255,0.9)_10px,transparent_10px,transparent_32px)]" />
            </div>
            <div className="absolute inset-x-[18%] top-0 h-[240%] w-[7%]">
              <div className="h-full w-full bg-[repeating-linear-gradient(to_bottom,rgba(255,255,255,0.45)_0px,rgba(255,255,255,0.45)_8px,transparent_8px,transparent_28px)]" />
            </div>
            <div className="absolute inset-x-[75%] top-0 h-[240%] w-[7%]">
              <div className="h-full w-full bg-[repeating-linear-gradient(to_bottom,rgba(255,255,255,0.45)_0px,rgba(255,255,255,0.45)_8px,transparent_8px,transparent_28px)]" />
            </div>
          </motion.div>

          <div className="absolute inset-0">
            {coins.map((coin) => {
              const projected = projectCoin(coin);
              return (
                <motion.div
                  key={coin.id}
                  style={{
                    left: "50%",
                    bottom: projected.y,
                    x: projected.x,
                    scale: projected.scale,
                    opacity: projected.opacity,
                  }}
                  className="absolute z-10 size-5 -translate-x-1/2 rounded-full border border-amber-400 bg-gradient-to-b from-amber-200 to-amber-500 shadow-[0_0_12px_rgba(245,158,11,0.45)]"
                >
                  <div className="absolute left-1/2 top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border border-amber-700/70" />
                </motion.div>
              );
            })}
          </div>

          <motion.div
            style={{ x: springX, y: carLift, rotateY, scale: carScale }}
            className="absolute bottom-16 left-1/2 z-20 w-44 -translate-x-1/2 [transform-style:preserve-3d]"
          >
            <motion.div
              style={{ rotateZ: bodyTilt, rotateX: carPitch }}
              animate={{ y: [0, -2, 0] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
              className="relative"
            >
              <div className="absolute -top-6 left-8 h-6 w-24 rounded-t-2xl bg-blue-500 shadow-md" />
              <div className="relative h-12 rounded-2xl bg-blue-600 shadow-xl">
                <div className="absolute left-4 top-3 h-3.5 w-8 rounded-full bg-sky-100/95" />
                <div className="absolute right-4 top-3 h-3.5 w-8 rounded-full bg-sky-100/95" />
                <div className="absolute -left-1 top-4 h-4 w-2 rounded-r bg-amber-300/90" />
                <div className="absolute -right-1 top-4 h-4 w-2 rounded-l bg-red-300/90" />
              </div>

              <div className="mt-1 flex items-center justify-between px-3">
                <Wheel />
                <Wheel />
              </div>
            </motion.div>
          </motion.div>

          <motion.div
            animate={{ x: ["0%", "140%"] }}
            transition={{ duration: 12, repeat: Infinity, ease: "linear" }}
            className="absolute bottom-12 left-0 h-1.5 w-20 rounded bg-white/40"
          />

          <motion.div
            style={{ x: laneParallaxX, y: laneParallaxZ }}
            className="absolute inset-x-0 bottom-9 h-16 bg-gradient-to-b from-slate-500 to-slate-700 opacity-70"
          />
        </div>
      </div>
    </div>
  );
}
