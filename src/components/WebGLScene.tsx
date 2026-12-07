import { useEffect, useRef } from "react";
import * as THREE from "three";

interface WebGLSceneProps {
  theme: "dark" | "light";
  onMetrics?: (metrics: { camZ: number; velocity: number }) => void;
}

function createGlowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, "rgba(255, 255, 255, 1)");
    grad.addColorStop(0.28, "rgba(56, 189, 248, 0.85)");
    grad.addColorStop(0.65, "rgba(14, 165, 233, 0.22)");
    grad.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

export function WebGLScene({ theme, onMetrics }: WebGLSceneProps) {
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
      52,
      window.innerWidth / Math.max(1, window.innerHeight),
      0.1,
      180
    );
    camera.position.set(0, 0.2, 11);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
    scene.add(ambientLight);

    const keyLight = new THREE.PointLight(0x38bdf8, 42, 45);
    keyLight.position.set(6, 5, 8);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0xf59e0b, 32, 45);
    rimLight.position.set(-6, -4, 6);
    scene.add(rimLight);

    const backLight = new THREE.PointLight(0x8b5cf6, 26, 45);
    backLight.position.set(0, 6, -6);
    scene.add(backLight);

    // Architectural 3D Gyroscope Core
    const coreGroup = new THREE.Group();
    scene.add(coreGroup);

    const coreGeo = new THREE.OctahedronGeometry(1.35, 0);
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0x0ea5e9,
      metalness: 0.78,
      roughness: 0.18,
      emissive: 0x0369a1,
      emissiveIntensity: 0.55,
      flatShading: true,
    });
    const innerCore = new THREE.Mesh(coreGeo, coreMat);
    coreGroup.add(innerCore);

    const shellGeo = new THREE.IcosahedronGeometry(2.15, 1);
    const shellWire = new THREE.WireframeGeometry(shellGeo);
    const shellMat = new THREE.LineBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.42,
    });
    const shellMesh = new THREE.LineSegments(shellWire, shellMat);
    coreGroup.add(shellMesh);

    const ringGeo1 = new THREE.TorusGeometry(2.95, 0.025, 16, 120);
    const ringMat1 = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.55,
    });
    const ring1 = new THREE.Mesh(ringGeo1, ringMat1);
    ring1.rotation.x = Math.PI * 0.35;
    coreGroup.add(ring1);

    const ringGeo2 = new THREE.TorusGeometry(3.45, 0.02, 16, 120);
    const ringMat2 = new THREE.MeshBasicMaterial({
      color: 0xf59e0b,
      transparent: true,
      opacity: 0.45,
    });
    const ring2 = new THREE.Mesh(ringGeo2, ringMat2);
    ring2.rotation.y = Math.PI * 0.4;
    ring2.rotation.x = -Math.PI * 0.22;
    coreGroup.add(ring2);

    const ringGeo3 = new THREE.TorusGeometry(3.95, 0.015, 12, 120);
    const ringMat3 = new THREE.MeshBasicMaterial({
      color: 0xa78bfa,
      transparent: true,
      opacity: 0.3,
    });
    const ring3 = new THREE.Mesh(ringGeo3, ringMat3);
    ring3.rotation.z = Math.PI * 0.28;
    coreGroup.add(ring3);

    // Orbiting satellite nodes
    const satGroup = new THREE.Group();
    const satGeo = new THREE.SphereGeometry(0.09, 14, 14);
    const satMatSky = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    const satMatAmber = new THREE.MeshBasicMaterial({ color: 0xf59e0b });
    for (let i = 0; i < 8; i++) {
      const sat = new THREE.Mesh(
        satGeo,
        i % 2 === 0 ? satMatSky : satMatAmber
      );
      const angle = (i / 8) * Math.PI * 2;
      const radius = 3.1 + (i % 3) * 0.45;
      sat.position.set(
        Math.cos(angle) * radius,
        Math.sin(angle * 2) * 0.9,
        Math.sin(angle) * radius
      );
      satGroup.add(sat);
    }
    coreGroup.add(satGroup);

    // Deep 3D Warp Particle Tunnel
    const particleCount = 1350;
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const cSky = new THREE.Color(0x38bdf8);
    const cAmber = new THREE.Color(0xf59e0b);
    const cViolet = new THREE.Color(0xa78bfa);

    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3;
      const radius = 2.8 + Math.random() * 24;
      const theta = Math.random() * Math.PI * 2;
      positions[i3] = Math.cos(theta) * radius;
      positions[i3 + 1] = Math.sin(theta) * radius * 0.75;
      positions[i3 + 2] = (Math.random() - 0.5) * 90;

      const pick = i % 7 === 0 ? cAmber : i % 5 === 0 ? cViolet : cSky;
      colors[i3] = pick.r;
      colors[i3 + 1] = pick.g;
      colors[i3 + 2] = pick.b;
    }

    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    particleGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    const glowTexture = createGlowTexture();
    const particleMat = new THREE.PointsMaterial({
      size: 0.24,
      map: glowTexture,
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    // 3D Animated Perspective Terrain Mesh
    const planeGeo = new THREE.PlaneGeometry(58, 58, 36, 36);
    const planeMat = new THREE.MeshBasicMaterial({
      color: 0x0ea5e9,
      wireframe: true,
      transparent: true,
      opacity: 0.12,
    });
    const terrain = new THREE.Mesh(planeGeo, planeMat);
    terrain.rotation.x = -Math.PI * 0.45;
    terrain.position.set(0, -6.2, -10);
    scene.add(terrain);

    // Pointer & Scroll State
    let targetMouseX = 0;
    let targetMouseY = 0;
    let smoothMouseX = 0;
    let smoothMouseY = 0;
    let lastScrollY = window.scrollY || 0;
    let scrollVelocity = 0;
    let smoothProgress = 0;

    const onPointerMove = (e: PointerEvent) => {
      targetMouseX = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      targetMouseY = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
    };

    const onResize = () => {
      camera.aspect = window.innerWidth / Math.max(1, window.innerHeight);
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("resize", onResize);

    const clock = new THREE.Clock();
    let frameId = 0;
    let metricFrame = 0;

    const animate = () => {
      frameId = window.requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();

      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const currentScroll = window.scrollY || 0;
      const targetProgress = Math.min(1, Math.max(0, currentScroll / maxScroll));
      const instantVel = Math.abs(currentScroll - lastScrollY);
      lastScrollY = currentScroll;
      scrollVelocity = scrollVelocity * 0.88 + instantVel * 0.12;
      smoothProgress += (targetProgress - smoothProgress) * 0.08;

      smoothMouseX += (targetMouseX - smoothMouseX) * 0.06;
      smoothMouseY += (targetMouseY - smoothMouseY) * 0.06;

      // Adapt material opacity subtly for light theme readability
      const isLight = themeRef.current === "light";
      shellMat.opacity = isLight ? 0.28 : 0.44;
      planeMat.opacity = isLight ? 0.07 : 0.12;
      particleMat.opacity = isLight ? 0.45 : 0.85;
      particleMat.blending = isLight
        ? THREE.NormalBlending
        : THREE.AdditiveBlending;

      // Scroll-driven 3D camera flight & core staging
      const isDesktop = window.innerWidth >= 960;
      const baseCoreX = isDesktop
        ? Math.cos(smoothProgress * Math.PI * 2.2) * 2.3
        : 0;
      const baseCoreY = Math.sin(smoothProgress * Math.PI * 1.6) * 0.85;
      const baseCoreZ = -smoothProgress * 2.2;

      coreGroup.position.set(
        baseCoreX + smoothMouseX * 0.45,
        baseCoreY - smoothMouseY * 0.35,
        baseCoreZ
      );

      const coreScale = 1 + Math.sin(smoothProgress * Math.PI) * 0.25;
      coreGroup.scale.setScalar(coreScale);

      if (!prefersReduced) {
        const spinBoost = 1 + Math.min(4, scrollVelocity * 0.045);
        innerCore.rotation.y = elapsed * 0.45 + smoothProgress * 6.5;
        innerCore.rotation.x = elapsed * 0.28 + smoothProgress * 3.2;
        shellMesh.rotation.y = -elapsed * 0.22 - smoothProgress * 4.5;
        shellMesh.rotation.z = elapsed * 0.14 + smoothProgress * 2.4;

        ring1.rotation.z = elapsed * 0.55 * spinBoost + smoothProgress * 5;
        ring2.rotation.z = -elapsed * 0.42 * spinBoost - smoothProgress * 4;
        ring3.rotation.x = elapsed * 0.35 + smoothProgress * 6;
        satGroup.rotation.y = elapsed * 0.5 + smoothProgress * 8;

        // Animate terrain wave
        const posAttr = planeGeo.attributes.position as THREE.BufferAttribute;
        for (let i = 0; i < posAttr.count; i++) {
          const x = posAttr.getX(i);
          const y = posAttr.getY(i);
          const wave =
            Math.sin(x * 0.25 + elapsed * 1.1) *
            Math.cos(y * 0.25 + smoothProgress * 8) *
            0.75;
          posAttr.setZ(i, wave);
        }
        posAttr.needsUpdate = true;

        // Warp particles along Z based on scroll velocity
        const pAttr = particleGeo.attributes.position as THREE.BufferAttribute;
        const warpSpeed = 0.03 + Math.min(0.95, scrollVelocity * 0.03);
        for (let i = 0; i < particleCount; i++) {
          let z = pAttr.getZ(i) + warpSpeed;
          if (z > 20) z = -70;
          pAttr.setZ(i, z);
        }
        pAttr.needsUpdate = true;
        particles.rotation.z = elapsed * 0.02 + smoothProgress * 1.4;
      }

      // Camera parallax + scroll zoom breath
      const camZ = 11.2 - Math.sin(smoothProgress * Math.PI) * 2.4;
      camera.position.x = smoothMouseX * 0.9;
      camera.position.y = 0.2 - smoothMouseY * 0.65;
      camera.position.z = camZ;
      camera.lookAt(0, 0, -2);

      // Shift accent light color with scroll section
      const hue = (0.55 + smoothProgress * 0.38) % 1;
      keyLight.color.setHSL(hue, 0.88, 0.58);

      renderer.render(scene, camera);

      metricFrame++;
      if (onMetrics && metricFrame % 6 === 0) {
        onMetrics({
          camZ: Number(camZ.toFixed(2)),
          velocity: Math.round(scrollVelocity),
        });
      }
    };

    animate();

    return () => {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", onResize);
      particleGeo.dispose();
      particleMat.dispose();
      glowTexture.dispose();
      coreGeo.dispose();
      coreMat.dispose();
      shellGeo.dispose();
      shellWire.dispose();
      shellMat.dispose();
      ringGeo1.dispose();
      ringMat1.dispose();
      ringGeo2.dispose();
      ringMat2.dispose();
      ringGeo3.dispose();
      ringMat3.dispose();
      satGeo.dispose();
      satMatSky.dispose();
      satMatAmber.dispose();
      planeGeo.dispose();
      planeMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [onMetrics]);

  return <div ref={mountRef} className="webgl-stage" aria-hidden="true" />;
}
