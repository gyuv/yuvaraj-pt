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
    grad.addColorStop(0.25, "rgba(56, 189, 248, 0.95)");
    grad.addColorStop(0.6, "rgba(14, 165, 233, 0.35)");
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
      50,
      window.innerWidth / Math.max(1, window.innerHeight),
      0.1,
      200
    );
    camera.position.set(0, 0.35, 11.5);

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

    // High-contrast Cinematic Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.15);
    scene.add(ambientLight);

    const keyLight = new THREE.PointLight(0x38bdf8, 85, 60);
    keyLight.position.set(5, 5, 9);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0xf59e0b, 70, 60);
    rimLight.position.set(-6, -3, 7);
    scene.add(rimLight);

    const backLight = new THREE.PointLight(0xa78bfa, 55, 60);
    backLight.position.set(0, 7, -5);
    scene.add(backLight);

    // Hero & Scroll-Choreographed 3D Centerpiece Group
    const coreGroup = new THREE.Group();
    scene.add(coreGroup);

    // Glowing Faceted Crystal Core
    const coreGeo = new THREE.OctahedronGeometry(1.45, 0);
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      metalness: 0.65,
      roughness: 0.14,
      emissive: 0x0ea5e9,
      emissiveIntensity: 0.9,
      flatShading: true,
    });
    const innerCore = new THREE.Mesh(coreGeo, coreMat);
    coreGroup.add(innerCore);

    // Inner bright core edges
    const innerEdgeGeo = new THREE.EdgesGeometry(coreGeo);
    const innerEdgeMat = new THREE.LineBasicMaterial({
      color: 0xfef08a,
      transparent: true,
      opacity: 0.85,
    });
    const innerEdges = new THREE.LineSegments(innerEdgeGeo, innerEdgeMat);
    innerCore.add(innerEdges);

    // Outer Architectural Geodesic Wireframe
    const shellGeo = new THREE.IcosahedronGeometry(2.35, 1);
    const shellWire = new THREE.WireframeGeometry(shellGeo);
    const shellMat = new THREE.LineBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.72,
    });
    const shellMesh = new THREE.LineSegments(shellWire, shellMat);
    coreGroup.add(shellMesh);

    // Interlocking Luminous Gyroscope Rings
    const ringGeo1 = new THREE.TorusGeometry(3.05, 0.045, 16, 128);
    const ringMat1 = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.88,
    });
    const ring1 = new THREE.Mesh(ringGeo1, ringMat1);
    ring1.rotation.x = Math.PI * 0.36;
    coreGroup.add(ring1);

    const ringGeo2 = new THREE.TorusGeometry(3.6, 0.038, 16, 128);
    const ringMat2 = new THREE.MeshBasicMaterial({
      color: 0xf59e0b,
      transparent: true,
      opacity: 0.8,
    });
    const ring2 = new THREE.Mesh(ringGeo2, ringMat2);
    ring2.rotation.y = Math.PI * 0.42;
    ring2.rotation.x = -Math.PI * 0.22;
    coreGroup.add(ring2);

    const ringGeo3 = new THREE.TorusGeometry(4.15, 0.025, 12, 128);
    const ringMat3 = new THREE.MeshBasicMaterial({
      color: 0xa78bfa,
      transparent: true,
      opacity: 0.65,
    });
    const ring3 = new THREE.Mesh(ringGeo3, ringMat3);
    ring3.rotation.z = Math.PI * 0.28;
    coreGroup.add(ring3);

    // Orbiting Glowing Satellites + Floating 3D Shards
    const satGroup = new THREE.Group();
    const satGeo = new THREE.OctahedronGeometry(0.16, 0);
    const satMatSky = new THREE.MeshBasicMaterial({ color: 0x7dd3fc });
    const satMatAmber = new THREE.MeshBasicMaterial({ color: 0xfbbf24 });
    const satMatViolet = new THREE.MeshBasicMaterial({ color: 0xc4b5fd });

    for (let i = 0; i < 12; i++) {
      const mat =
        i % 3 === 0 ? satMatAmber : i % 3 === 1 ? satMatViolet : satMatSky;
      const sat = new THREE.Mesh(satGeo, mat);
      const angle = (i / 12) * Math.PI * 2;
      const radius = 3.25 + (i % 3) * 0.5;
      sat.position.set(
        Math.cos(angle) * radius,
        Math.sin(angle * 2) * 1.1,
        Math.sin(angle) * radius
      );
      satGroup.add(sat);
    }
    coreGroup.add(satGroup);

    // Floating Foreground/Midground 3D Geometric Shards
    const shardGroup = new THREE.Group();
    const shardGeo = new THREE.TetrahedronGeometry(0.24, 0);
    const shardMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.7,
      wireframe: true,
    });
    const shards: { mesh: THREE.Mesh; speed: number; baseY: number }[] = [];
    for (let i = 0; i < 18; i++) {
      const mesh = new THREE.Mesh(shardGeo, shardMat);
      const angle = (i / 18) * Math.PI * 2;
      const r = 5.5 + (i % 4) * 2.1;
      const y = (Math.random() - 0.5) * 8;
      mesh.position.set(
        Math.cos(angle) * r,
        y,
        (Math.random() - 0.5) * 14 - 2
      );
      mesh.scale.setScalar(0.7 + Math.random() * 1.1);
      shardGroup.add(mesh);
      shards.push({ mesh, speed: 0.4 + Math.random() * 0.9, baseY: y });
    }
    scene.add(shardGroup);

    // Deep 3D Warp Particle Tunnel
    const particleCount = 1600;
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const cSky = new THREE.Color(0x38bdf8);
    const cAmber = new THREE.Color(0xfbbf24);
    const cViolet = new THREE.Color(0xc084fc);

    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3;
      const radius = 2.6 + Math.random() * 24;
      const theta = Math.random() * Math.PI * 2;
      positions[i3] = Math.cos(theta) * radius;
      positions[i3 + 1] = Math.sin(theta) * radius * 0.78;
      positions[i3 + 2] = (Math.random() - 0.5) * 95;

      const pick = i % 6 === 0 ? cAmber : i % 4 === 0 ? cViolet : cSky;
      colors[i3] = pick.r;
      colors[i3 + 1] = pick.g;
      colors[i3 + 2] = pick.b;
    }

    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute(
      "position",
      new THREE.BufferAttribute(positions, 3)
    );
    particleGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    const glowTexture = createGlowTexture();
    const particleMat = new THREE.PointsMaterial({
      size: 0.34,
      map: glowTexture,
      vertexColors: true,
      transparent: true,
      opacity: 0.95,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    // Luminous 3D Cybernetic Terrain Wave
    const planeGeo = new THREE.PlaneGeometry(66, 66, 40, 40);
    const planeMat = new THREE.MeshBasicMaterial({
      color: 0x0ea5e9,
      wireframe: true,
      transparent: true,
      opacity: 0.24,
    });
    const terrain = new THREE.Mesh(planeGeo, planeMat);
    terrain.rotation.x = -Math.PI * 0.43;
    terrain.position.set(0, -4.3, -10);
    scene.add(terrain);

    // Interactive Pointer & Drag Rotation + Scroll Velocity
    let targetMouseX = 0;
    let targetMouseY = 0;
    let smoothMouseX = 0;
    let smoothMouseY = 0;
    let dragOffsetX = 0;
    let dragOffsetY = 0;
    let isDragging = false;
    let prevPointerX = 0;
    let prevPointerY = 0;
    let lastScrollY = window.scrollY || 0;
    let scrollVelocity = 0;
    let smoothProgress = 0;

    const onPointerDown = (e: PointerEvent) => {
      // Allow dragging on Hero 3D stage or non-interactive background
      const target = e.target as HTMLElement | null;
      if (target && target.closest(".hero-3d-viewport")) {
        isDragging = true;
        prevPointerX = e.clientX;
        prevPointerY = e.clientY;
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      targetMouseX = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      targetMouseY = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
      if (isDragging) {
        dragOffsetX += (e.clientX - prevPointerX) * 0.008;
        dragOffsetY += (e.clientY - prevPointerY) * 0.008;
        prevPointerX = e.clientX;
        prevPointerY = e.clientY;
      }
    };

    const onPointerUp = () => {
      isDragging = false;
    };

    const onResize = () => {
      camera.aspect = window.innerWidth / Math.max(1, window.innerHeight);
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };

    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });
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
      smoothProgress += (targetProgress - smoothProgress) * 0.085;

      smoothMouseX += (targetMouseX - smoothMouseX) * 0.07;
      smoothMouseY += (targetMouseY - smoothMouseY) * 0.07;

      const isLight = themeRef.current === "light";
      shellMat.opacity = isLight ? 0.45 : 0.72;
      planeMat.opacity = isLight ? 0.12 : 0.24;
      particleMat.opacity = isLight ? 0.65 : 0.95;
      particleMat.blending = isLight
        ? THREE.NormalBlending
        : THREE.AdditiveBlending;

      // Hero: centered inside the Hero right-column 3D Viewport
      // As you scroll: flies across a cinematic 3D S-curve through the page!
      const isDesktop = window.innerWidth >= 960;
      const heroX = isDesktop ? 2.95 : 0;
      const scrollArcX = isDesktop
        ? Math.cos(smoothProgress * Math.PI * 2.5) * heroX
        : 0;
      const scrollArcY = isDesktop
        ? 0.05 + Math.sin(smoothProgress * Math.PI * 2) * 1.15
        : 1.4 - smoothProgress * 2.4;
      const scrollArcZ = isDesktop ? -smoothProgress * 2.0 : -1.4;

      coreGroup.position.set(
        scrollArcX + smoothMouseX * 0.35,
        scrollArcY - smoothMouseY * 0.3,
        scrollArcZ
      );

      // Subtle breathing scale + scroll expansion
      const coreScale =
        (isDesktop ? 0.78 : 0.6) + Math.sin(smoothProgress * Math.PI) * 0.22;
      coreGroup.scale.setScalar(coreScale);

      if (!prefersReduced) {
        const spinBoost = 1 + Math.min(5, scrollVelocity * 0.05);
        innerCore.rotation.y =
          elapsed * 0.55 + smoothProgress * 7.5 + dragOffsetX;
        innerCore.rotation.x =
          elapsed * 0.32 + smoothProgress * 3.8 + dragOffsetY;

        shellMesh.rotation.y =
          -elapsed * 0.26 - smoothProgress * 5.0 + dragOffsetX * 0.7;
        shellMesh.rotation.z = elapsed * 0.16 + smoothProgress * 2.6;

        ring1.rotation.z = elapsed * 0.62 * spinBoost + smoothProgress * 5.5;
        ring1.rotation.y = dragOffsetX * 0.5;
        ring2.rotation.z = -elapsed * 0.48 * spinBoost - smoothProgress * 4.5;
        ring2.rotation.x = -Math.PI * 0.22 + dragOffsetY * 0.5;
        ring3.rotation.x = elapsed * 0.38 + smoothProgress * 6.5;
        satGroup.rotation.y = elapsed * 0.58 + smoothProgress * 8.5;

        // Float shards
        shardGroup.rotation.y = elapsed * 0.08 + smoothProgress * 2.5;
        for (const s of shards) {
          s.mesh.rotation.x += 0.01 * s.speed;
          s.mesh.rotation.y += 0.014 * s.speed;
          s.mesh.position.y =
            s.baseY + Math.sin(elapsed * s.speed + s.baseY) * 0.55;
        }

        // Animate terrain wave
        const posAttr = planeGeo.attributes.position as THREE.BufferAttribute;
        for (let i = 0; i < posAttr.count; i++) {
          const x = posAttr.getX(i);
          const y = posAttr.getY(i);
          const wave =
            Math.sin(x * 0.22 + elapsed * 1.25) *
            Math.cos(y * 0.22 + smoothProgress * 9) *
            0.9;
          posAttr.setZ(i, wave);
        }
        posAttr.needsUpdate = true;

        // Warp particles along Z based on scroll velocity
        const pAttr = particleGeo.attributes.position as THREE.BufferAttribute;
        const warpSpeed = 0.045 + Math.min(1.2, scrollVelocity * 0.035);
        for (let i = 0; i < particleCount; i++) {
          let z = pAttr.getZ(i) + warpSpeed;
          if (z > 20) z = -75;
          pAttr.setZ(i, z);
        }
        pAttr.needsUpdate = true;
        particles.rotation.z = elapsed * 0.025 + smoothProgress * 1.6;
      }

      const camZ = 11.5 - Math.sin(smoothProgress * Math.PI) * 2.6;
      camera.position.x = smoothMouseX * 0.85;
      camera.position.y = 0.35 - smoothMouseY * 0.6;
      camera.position.z = camZ;
      camera.lookAt(0, 0, -2);

      const hue = (0.55 + smoothProgress * 0.38) % 1;
      keyLight.color.setHSL(hue, 0.9, 0.6);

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
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("resize", onResize);
      particleGeo.dispose();
      particleMat.dispose();
      glowTexture.dispose();
      coreGeo.dispose();
      coreMat.dispose();
      innerEdgeGeo.dispose();
      innerEdgeMat.dispose();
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
      satMatViolet.dispose();
      shardGeo.dispose();
      shardMat.dispose();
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
