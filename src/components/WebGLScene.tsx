import { useEffect, useRef } from "react";
import * as THREE from "three";

interface WebGLSceneProps {
  theme: "dark" | "light";
}

function createStarSprite(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, "rgba(255, 255, 255, 1)");
    grad.addColorStop(0.28, "rgba(125, 211, 252, 0.7)");
    grad.addColorStop(0.7, "rgba(14, 165, 233, 0.1)");
    grad.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Clean atmospheric deep-space particle field (zero cluttered wireframe grids behind text).
 */
export function WebGLScene({ theme }: WebGLSceneProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const themeRef = useRef(theme);
  themeRef.current = theme;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      55,
      window.innerWidth / Math.max(1, window.innerHeight),
      0.1,
      140
    );
    camera.position.set(0, 0, 12);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: false,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const count = 520;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const c1 = new THREE.Color(0x38bdf8);
    const c2 = new THREE.Color(0xfbbf24);
    const c3 = new THREE.Color(0xa78bfa);

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      positions[i3] = (Math.random() - 0.5) * 34;
      positions[i3 + 1] = (Math.random() - 0.5) * 24;
      positions[i3 + 2] = (Math.random() - 0.5) * 65 - 10;

      const c = i % 9 === 0 ? c2 : i % 5 === 0 ? c3 : c1;
      colors[i3] = c.r;
      colors[i3 + 1] = c.g;
      colors[i3 + 2] = c.b;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    const sprite = createStarSprite();
    const mat = new THREE.PointsMaterial({
      size: 0.22,
      map: sprite,
      vertexColors: true,
      transparent: true,
      opacity: 0.6,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const stars = new THREE.Points(geo, mat);
    scene.add(stars);

    let lastScroll = window.scrollY || 0;
    let vel = 0;
    let mouseX = 0;
    let mouseY = 0;

    const onPointer = (e: PointerEvent) => {
      mouseX = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 0.6;
      mouseY = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 0.4;
    };

    const onResize = () => {
      camera.aspect = window.innerWidth / Math.max(1, window.innerHeight);
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };

    window.addEventListener("pointermove", onPointer, { passive: true });
    window.addEventListener("resize", onResize);

    const clock = new THREE.Clock();
    let rafId = 0;

    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      const currScroll = window.scrollY || 0;
      const delta = Math.abs(currScroll - lastScroll);
      lastScroll = currScroll;
      vel = vel * 0.9 + delta * 0.1;

      const isLight = themeRef.current === "light";
      mat.opacity = isLight ? 0.35 : 0.62;
      mat.blending = isLight ? THREE.NormalBlending : THREE.AdditiveBlending;

      if (!prefersReduced) {
        const attr = geo.attributes.position as THREE.BufferAttribute;
        const step = 0.015 + Math.min(0.45, vel * 0.02);
        for (let i = 0; i < count; i++) {
          let z = attr.getZ(i) + step;
          if (z > 14) z = -45;
          attr.setZ(i, z);
        }
        attr.needsUpdate = true;
        stars.rotation.z = t * 0.012;
      }

      camera.position.x += (mouseX - camera.position.x) * 0.04;
      camera.position.y += (-mouseY - camera.position.y) * 0.04;
      renderer.render(scene, camera);
    };

    animate();

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("resize", onResize);
      geo.dispose();
      mat.dispose();
      sprite.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div ref={mountRef} className="webgl-stage" aria-hidden="true" />;
}
