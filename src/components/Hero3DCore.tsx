import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

interface Hero3DCoreProps {
  theme: "dark" | "light";
}

export function Hero3DCore({ theme }: Hero3DCoreProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const themeRef = useRef(theme);
  themeRef.current = theme;
  const [orbitInfo, setOrbitInfo] = useState({ azimuth: 0, polar: 90, interacting: false });

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const width = Math.max(300, host.clientWidth);
    const height = Math.max(360, host.clientHeight);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(0, 0.7, 9.1);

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
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    renderer.setClearColor(0x000000, 0);
    host.appendChild(renderer.domElement);

    // Studio IBL environment for liquid chrome / titanium reflections
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envScene = new RoomEnvironment();
    const envRT = pmrem.fromScene(envScene, 0.04);
    scene.environment = envRT.texture;

    // Dramatic 3-point colored studio lighting
    const cyanLight = new THREE.PointLight(0x38bdf8, 45, 30);
    cyanLight.position.set(4.5, 4.0, 5.0);
    scene.add(cyanLight);

    const amberLight = new THREE.PointLight(0xfbbf24, 38, 30);
    amberLight.position.set(-4.5, -3.0, 4.5);
    scene.add(amberLight);

    const violetLight = new THREE.PointLight(0xa78bfa, 32, 30);
    violetLight.position.set(0, 4.5, -4.5);
    scene.add(violetLight);

    // Real 360° OrbitControls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.rotateSpeed = 0.85;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 1.35;

    const onStart = () =>
      setOrbitInfo((prev) => ({ ...prev, interacting: true }));
    const onEnd = () =>
      setOrbitInfo((prev) => ({ ...prev, interacting: false }));
    controls.addEventListener("start", onStart);
    controls.addEventListener("end", onEnd);

    // Master Sculptural Group
    const sculpture = new THREE.Group();
    scene.add(sculpture);

    // Centerpiece: Iridescent Titanium TorusKnot
    const knotGeo = new THREE.TorusKnotGeometry(1.12, 0.34, 240, 48, 2, 3);
    const knotMat = new THREE.MeshPhysicalMaterial({
      color: 0xdbeafe,
      metalness: 0.94,
      roughness: 0.09,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      iridescence: 0.9,
      iridescenceIOR: 1.35,
      emissive: 0x075985,
      emissiveIntensity: 0.25,
    });
    const knotMesh = new THREE.Mesh(knotGeo, knotMat);
    sculpture.add(knotMesh);

    // Precision Wireframe Containment Cage
    const cageGeo = new THREE.IcosahedronGeometry(2.15, 1);
    const cageWire = new THREE.WireframeGeometry(cageGeo);
    const cageMat = new THREE.LineBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.22,
    });
    const cageMesh = new THREE.LineSegments(cageWire, cageMat);
    sculpture.add(cageMesh);

    // 3 Precision Orbital Astrolabe Rings + Satellites
    const orbitGroup = new THREE.Group();
    sculpture.add(orbitGroup);

    const makeRing = (
      radius: number,
      tube: number,
      color: number,
      opacity: number,
      rx: number,
      ry: number
    ) => {
      const group = new THREE.Group();
      const geo = new THREE.TorusGeometry(radius, tube, 20, 140);
      const mat = new THREE.MeshStandardMaterial({
        color,
        metalness: 0.8,
        roughness: 0.2,
        emissive: color,
        emissiveIntensity: 0.65,
        transparent: true,
        opacity,
      });
      const ring = new THREE.Mesh(geo, mat);
      group.add(ring);

      // Orbiting emissive satellite bead mounted directly on the ring perimeter
      const satGeo = new THREE.SphereGeometry(0.085, 20, 20);
      const satMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
      const sat = new THREE.Mesh(satGeo, satMat);
      sat.position.set(radius, 0, 0);
      group.add(sat);

      // Subtle halo around satellite
      const haloGeo = new THREE.SphereGeometry(0.16, 16, 16);
      const haloMat = new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: 0.35,
      });
      const halo = new THREE.Mesh(haloGeo, haloMat);
      sat.add(halo);

      group.rotation.set(rx, ry, 0);
      return { group, geo, mat, satGeo, satMat, haloGeo, haloMat };
    };

    const r1 = makeRing(2.38, 0.018, 0x38bdf8, 0.92, Math.PI * 0.36, 0.2);
    const r2 = makeRing(2.68, 0.015, 0xfbbf24, 0.82, -Math.PI * 0.28, Math.PI * 0.42);
    const r3 = makeRing(2.96, 0.012, 0xa78bfa, 0.68, Math.PI * 0.52, -Math.PI * 0.25);
    orbitGroup.add(r1.group, r2.group, r3.group);

    // Subtle localized orbital star dust
    const dustCount = 180;
    const dustPos = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const r = 2.6 + Math.random() * 2.2;
      dustPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      dustPos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      dustPos[i * 3 + 2] = r * Math.cos(phi);
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
    const dustMat = new THREE.PointsMaterial({
      color: 0x7dd3fc,
      size: 0.045,
      transparent: true,
      opacity: 0.7,
    });
    const dust = new THREE.Points(dustGeo, dustMat);
    sculpture.add(dust);

    const onResize = () => {
      if (!host) return;
      const w = Math.max(300, host.clientWidth);
      const h = Math.max(360, host.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    const resizeObs = new ResizeObserver(onResize);
    resizeObs.observe(host);

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const clock = new THREE.Clock();
    let rafId = 0;
    let tick = 0;

    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      const scrollRatio = Math.min(
        1,
        (window.scrollY || 0) / Math.max(1, window.innerHeight)
      );

      const isLight = themeRef.current === "light";
      cageMat.opacity = isLight ? 0.35 : 0.22;
      dustMat.opacity = isLight ? 0.45 : 0.72;

      if (!prefersReduced) {
        knotMesh.rotation.x = t * 0.22 + scrollRatio * 1.4;
        knotMesh.rotation.y = t * 0.34 + scrollRatio * 2.2;
        cageMesh.rotation.y = -t * 0.14;

        r1.group.rotation.z = t * 0.55;
        r2.group.rotation.z = -t * 0.42;
        r3.group.rotation.z = t * 0.31;
        dust.rotation.y = t * 0.08;
      } else {
        controls.autoRotate = false;
      }

      controls.update();
      renderer.render(scene, camera);

      tick++;
      if (tick % 8 === 0) {
        const az = Math.round(
          ((controls.getAzimuthalAngle() * 180) / Math.PI + 360) % 360
        );
        const pol = Math.round((controls.getPolarAngle() * 180) / Math.PI);
        setOrbitInfo((prev) =>
          prev.azimuth === az && prev.polar === pol
            ? prev
            : { ...prev, azimuth: az, polar: pol }
        );
      }
    };

    animate();

    return () => {
      window.cancelAnimationFrame(rafId);
      resizeObs.disconnect();
      controls.removeEventListener("start", onStart);
      controls.removeEventListener("end", onEnd);
      controls.dispose();
      knotGeo.dispose();
      knotMat.dispose();
      cageGeo.dispose();
      cageWire.dispose();
      cageMat.dispose();
      for (const r of [r1, r2, r3]) {
        r.geo.dispose();
        r.mat.dispose();
        r.satGeo.dispose();
        r.satMat.dispose();
        r.haloGeo.dispose();
        r.haloMat.dispose();
      }
      dustGeo.dispose();
      dustMat.dispose();
      envScene.dispose();
      envRT.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div className="hero-orb-stage">
      <div className="hero-orb-halo" aria-hidden="true" />
      <div
        ref={hostRef}
        className="hero-orb-canvas-host"
        aria-label="Interactive 3D orbital core — drag to rotate 360 degrees"
      />
      <div className="hero-orb-hud">
        <span className="orb-status-badge">
          <span className="pulse-dot" />
          {orbitInfo.interacting ? "ORBITING 3D CORE" : "DRAG TO ORBIT 360°"}
        </span>
        <span className="orb-angle-readout">
          AZ {orbitInfo.azimuth}° · POL {orbitInfo.polar}°
        </span>
      </div>
    </div>
  );
}
