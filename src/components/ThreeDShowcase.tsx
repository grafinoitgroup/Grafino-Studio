import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

interface ThreeDShowcaseProps {
  theme: 'dark' | 'light';
  className?: string;
}

/**
 * Continuous idle-rotating + scroll-boosted + cursor-reactive 3D geometric orbital sculpture.
 * Uses a smooth continuous rAF loop on hardware GPUs so the sculpture is always alive,
 * while retaining the safe software-WebGL (on-demand requestRender + afterDraw) path so
 * headless Chromium and CPU WebGL never stall.
 */
export function ThreeDShowcase({ theme, className = '' }: ThreeDShowcaseProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const themeRef = useRef(theme);
  themeRef.current = theme;

  const requestRenderRef = useRef<(() => void) | null>(null);
  const materialsRef = useRef<{
    coreMat?: THREE.MeshStandardMaterial;
    wireMat?: THREE.LineBasicMaterial;
    ringMat?: THREE.MeshStandardMaterial;
    outerRingMat?: THREE.MeshStandardMaterial;
  }>({});

  useEffect(() => {
    const mats = materialsRef.current;
    if (mats.coreMat) {
      mats.coreMat.color.set(theme === 'dark' ? 0x161618 : 0x1f2024);
    }
    if (mats.wireMat) {
      mats.wireMat.color.set(theme === 'dark' ? 0xffffff : 0x0a0a0a);
      mats.wireMat.opacity = theme === 'dark' ? 0.34 : 0.28;
    }
    if (mats.outerRingMat) {
      mats.outerRingMat.color.set(theme === 'dark' ? 0x3a3a40 : 0x26262a);
    }
    requestRenderRef.current?.();
  }, [theme]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas');
        const gl = probe.getContext('webgl2') || probe.getContext('webgl');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    const getPixelRatio = () =>
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, window.innerWidth < 768 ? 1.5 : 2);

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(getPixelRatio());
    renderer.setClearColor(0x000000, 0);

    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 320);
    renderer.setSize(width, height);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
    camera.position.set(0, 0.25, 7.35);
    camera.lookAt(0, 0, 0);

    // Warm key + cool hemisphere fill + brand orange rim light
    const hemiLight = new THREE.HemisphereLight(0xdce8ff, 0x161618, 0.9);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff4e6, 2.2);
    keyLight.position.set(4.5, 5.2, 5.5);
    scene.add(keyLight);

    const orangeRim = new THREE.PointLight(0xee7104, 6.5, 18);
    orangeRim.position.set(-3.2, -1.6, 3.0);
    scene.add(orangeRim);

    const cyanFill = new THREE.PointLight(0x30b7f5, 2.2, 16);
    cyanFill.position.set(3.4, 2.2, -2.5);
    scene.add(cyanFill);

    // Composite multi-part sculptural emblem (THREE.Group with varied PBR materials)
    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    // 1. Primary silhouette: faceted brushed obsidian icosahedron core
    const coreGeo = new THREE.IcosahedronGeometry(1.18, 1);
    const coreMat = new THREE.MeshStandardMaterial({
      color: themeRef.current === 'dark' ? 0x161618 : 0x1f2024,
      roughness: 0.42,
      metalness: 0.78,
      flatShading: true,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    rootGroup.add(coreMesh);

    // 2. Crisp architectural edge wireframe cage slightly offset
    const cageGeo = new THREE.IcosahedronGeometry(1.42, 1);
    const wireGeo = new THREE.EdgesGeometry(cageGeo);
    const wireMat = new THREE.LineBasicMaterial({
      color: themeRef.current === 'dark' ? 0xffffff : 0x0a0a0a,
      transparent: true,
      opacity: themeRef.current === 'dark' ? 0.34 : 0.28,
    });
    const wireMesh = new THREE.LineSegments(wireGeo, wireMat);
    rootGroup.add(wireMesh);

    // 3. Machined brand-orange anodized primary orbital ring (#EE7104)
    const ringGeo = new THREE.TorusGeometry(1.92, 0.055, 20, 96);
    const ringMat = new THREE.MeshStandardMaterial({
      color: 0xee7104,
      emissive: 0xee7104,
      emissiveIntensity: 0.22,
      roughness: 0.2,
      metalness: 0.85,
    });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.rotation.set(Math.PI * 0.34, Math.PI * 0.14, 0);
    rootGroup.add(ringMesh);

    // 4. Counter-tilted brushed graphite structural ring
    const outerRingGeo = new THREE.TorusGeometry(2.26, 0.025, 16, 96);
    const outerRingMat = new THREE.MeshStandardMaterial({
      color: themeRef.current === 'dark' ? 0x3a3a40 : 0x26262a,
      roughness: 0.65,
      metalness: 0.45,
    });
    const outerRingMesh = new THREE.Mesh(outerRingGeo, outerRingMat);
    outerRingMesh.rotation.set(-Math.PI * 0.28, Math.PI * 0.42, 0.3);
    rootGroup.add(outerRingMesh);

    // 5. Three precision orbital accent nodes matching logo palette (#EE7104, #EB448B, #30B7F5)
    const nodeGeo = new THREE.OctahedronGeometry(0.11, 0);
    const nodeSpecs = [
      { color: 0xee7104, pos: [1.92, 0, 0] as const },
      { color: 0xeb448b, pos: [-1.45, 1.25, 0.4] as const },
      { color: 0x30b7f5, pos: [0.25, -1.78, 0.85] as const },
    ];
    const nodeMats: THREE.MeshStandardMaterial[] = [];
    for (const spec of nodeSpecs) {
      const m = new THREE.MeshStandardMaterial({
        color: spec.color,
        emissive: spec.color,
        emissiveIntensity: 0.3,
        roughness: 0.18,
        metalness: 0.75,
      });
      nodeMats.push(m);
      const mesh = new THREE.Mesh(nodeGeo, m);
      mesh.position.set(spec.pos[0], spec.pos[1], spec.pos[2]);
      rootGroup.add(mesh);
    }

    materialsRef.current = { coreMat, wireMat, ringMat, outerRingMat };

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Continuous idle rotation + scroll-progress + scroll-velocity boost + cursor parallax
    let idleSpin = 0;
    let scrollAngle = 0;
    let lastScrollY = window.scrollY;
    let scrollVelocity = 0;
    let pointerX = 0;
    let pointerY = 0;
    let currentRotY = 0.55;
    let currentRotX = 0.28;
    let currentTiltZ = 0;
    let currentWireScale = 1;
    let currentRimIntensity = 6.5;
    let lastTime = performance.now();

    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let disposed = false;

    const useContinuousLoop = !prefersReducedMotion && !isSoftwareGl;

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) return;
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 8);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 8);
      } else {
        frameId = window.setTimeout(cb, 80);
      }
    };

    const applyPose = (dt: number) => {
      if (useContinuousLoop) {
        // Gentle constant idle rotation accelerated by scroll velocity
        idleSpin += dt * (0.28 + Math.min(Math.abs(scrollVelocity) * 0.012, 2.2));
        scrollVelocity *= Math.exp(-5.5 * dt);
      }

      const scrollPulse = Math.sin(scrollAngle * Math.PI);
      const targetRotY = 0.55 + idleSpin + scrollAngle * Math.PI * 1.9 + pointerX * 0.52;
      const targetRotX = 0.28 + scrollAngle * 0.72 + pointerY * 0.34;
      const targetTiltZ = THREE.MathUtils.clamp(scrollVelocity * 0.0028, -0.35, 0.35);
      // Outward radial expansion of the wireframe cage (1.0 -> 1.16) driven by scroll
      const targetWireScale = 1 + scrollPulse * 0.16;
      // Dynamic #EE7104 rim-light intensity pulse driven by scroll progress & velocity
      const targetRimIntensity =
        5.8 + scrollPulse * 4.6 + Math.min(Math.abs(scrollVelocity) * 0.035, 2.2);

      if (prefersReducedMotion || isSoftwareGl) {
        currentRotY = targetRotY;
        currentRotX = targetRotX;
        currentTiltZ = targetTiltZ;
        currentWireScale = targetWireScale;
        currentRimIntensity = targetRimIntensity;
      } else {
        const k = 1 - Math.exp(-7.5 * dt);
        currentRotY += (targetRotY - currentRotY) * k;
        currentRotX += (targetRotX - currentRotX) * k;
        currentTiltZ += (targetTiltZ - currentTiltZ) * k;
        currentWireScale += (targetWireScale - currentWireScale) * k;
        currentRimIntensity += (targetRimIntensity - currentRimIntensity) * k;
      }

      rootGroup.rotation.set(currentRotX, currentRotY, currentTiltZ);
      ringMesh.rotation.z = currentRotY * 0.65;
      outerRingMesh.rotation.z = -currentRotY * 0.45;
      wireMesh.rotation.y = -currentRotY * 0.32;
      wireMesh.scale.setScalar(currentWireScale);
      orangeRim.intensity = currentRimIntensity;
      ringMat.emissiveIntensity = 0.2 + scrollPulse * 0.32;
    };

    let isInView = true;

    // Continuous GPU loop
    const tickContinuous = (now: number) => {
      if (disposed || !isInView) {
        frameId = 0;
        return;
      }
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      applyPose(dt);
      renderer.render(scene, camera);
      frameId = window.requestAnimationFrame(tickContinuous);
    };

    const startContinuous = () => {
      if (disposed || !useContinuousLoop || !isInView || frameId !== 0) return;
      lastTime = performance.now();
      frameId = window.requestAnimationFrame(tickContinuous);
    };

    const stopContinuous = () => {
      if (frameId !== 0) {
        window.cancelAnimationFrame(frameId);
        frameId = 0;
      }
    };

    // On-demand Software-WebGL / reduced-motion path
    const renderOnDemand = () => {
      if (disposed) return;
      renderDirty = false;
      applyPose(0.016);
      renderer.render(scene, camera);

      const done = () => {
        renderBusy = false;
        if (renderDirty) {
          requestRender();
        }
      };

      if (isSoftwareGl) {
        afterDraw(done);
      } else {
        done();
      }
    };

    const requestRender = () => {
      if (disposed || useContinuousLoop) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = window.requestAnimationFrame(renderOnDemand);
    };

    requestRenderRef.current = requestRender;

    const handleScroll = () => {
      const currentY = window.scrollY;
      const deltaY = currentY - lastScrollY;
      lastScrollY = currentY;
      scrollVelocity = THREE.MathUtils.clamp(scrollVelocity + deltaY * 0.6, -140, 140);

      const rect = container.getBoundingClientRect();
      const vh = window.innerHeight || 900;
      scrollAngle = Math.min(Math.max((vh - rect.top) / (vh + rect.height), 0), 1);

      if (!useContinuousLoop) {
        requestRender();
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (prefersReducedMotion) return;
      const rect = container.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      pointerX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      pointerY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      if (!useContinuousLoop) {
        requestRender();
      }
    };

    const handleResize = () => {
      if (!container || disposed) return;
      const w = Math.max(container.clientWidth, 280);
      const h = Math.max(container.clientHeight, 280);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(getPixelRatio());
      renderer.setSize(w, h);
      if (!useContinuousLoop) {
        requestRender();
      }
    };

    let io: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver(
        (entries) => {
          const visible = entries[0]?.isIntersecting ?? true;
          isInView = visible;
          if (useContinuousLoop) {
            if (visible) {
              startContinuous();
            } else {
              stopContinuous();
            }
          } else if (visible) {
            requestRender();
          }
        },
        { rootMargin: '120px 0px' }
      );
      io.observe(container);
    }

    window.addEventListener('scroll', handleScroll, { passive: true });
    container.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('resize', handleResize);

    // Initialize scroll angle and kick off rendering
    handleScroll();
    if (useContinuousLoop) {
      startContinuous();
    } else {
      requestRender();
    }

    return () => {
      disposed = true;
      requestRenderRef.current = null;
      io?.disconnect();
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      window.removeEventListener('scroll', handleScroll);
      container.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('resize', handleResize);

      coreGeo.dispose();
      coreMat.dispose();
      cageGeo.dispose();
      wireGeo.dispose();
      wireMat.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      outerRingGeo.dispose();
      outerRingMat.dispose();
      nodeGeo.dispose();
      nodeMats.forEach((m) => m.dispose());
      envTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      data-testid="three-orbital-sculpture"
      data-cursor="expand"
      className={`relative w-full h-full min-h-[340px] select-none ${className}`}
      aria-label="Interactive 3D orbital geometric sculpture responding to scroll and cursor"
    >
      <div ref={mountRef} className="w-full h-full" />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-3 left-3 font-mono-tech text-xs text-[#EE7104]"
      >
        +
      </span>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-3 right-3 font-mono-tech text-xs text-[#EE7104]"
      >
        +
      </span>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-3 left-3 font-mono-tech text-xs text-[#EE7104]"
      >
        +
      </span>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-3 right-3 font-mono-tech text-xs text-[#EE7104]"
      >
        +
      </span>
    </div>
  );
}
