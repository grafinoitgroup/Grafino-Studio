import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight, Star } from 'lucide-react';
import {
  GLOBAL_TRUST_BADGES,
  GlobalTrustBadge,
  RoutePath,
} from '../data/studioData';
import { Reveal } from './Reveal';

interface GlobalTrustGlobeProps {
  theme: 'dark' | 'light';
  onNavigate?: (path: RoutePath) => void;
}

/**
 * Tight spherical anchor coordinates relative to the centered square globe wrapper
 * so all 8 badges sit directly on the globe's circular silhouette and surface.
 */
const SPHERICAL_BADGE_LAYOUT: ReadonlyArray<{
  positionClass: string;
  duration: number;
  delay: number;
}> = [
  { positionClass: 'top-[4%] left-[4%] sm:top-[10%] sm:left-[16%]', duration: 4.4, delay: 0.0 },
  { positionClass: 'top-[2%] right-[6%] sm:top-[5%] sm:right-[20%]', duration: 5.1, delay: 0.6 },
  { positionClass: 'top-[24%] left-[4%] sm:top-[32%] sm:left-[14%]', duration: 4.8, delay: 1.1 },
  { positionClass: 'top-[28%] right-[4%] sm:top-[35%] sm:right-[6%]', duration: 5.5, delay: 0.3 },
  { positionClass: 'top-[45%] left-[37%] sm:top-[50%] sm:left-[42%]', duration: 4.2, delay: 0.9 },
  { positionClass: 'top-[62%] left-[4%] sm:top-[56%] sm:left-[5%]', duration: 5.3, delay: 1.4 },
  { positionClass: 'bottom-[16%] right-[4%] sm:bottom-[16%] sm:right-[16%]', duration: 4.6, delay: 0.5 },
  { positionClass: 'bottom-[2%] left-[24%] sm:bottom-[4%] sm:left-[26%]', duration: 5.8, delay: 1.2 },
];

function ReviewPlatformLogo({ badge }: { badge: GlobalTrustBadge }) {
  if (badge.platform === 'google') {
    return (
      <div className="flex flex-col items-center justify-center gap-0.5 leading-none scale-[0.64] sm:scale-[0.9] md:scale-[0.82] lg:scale-100">
        <div className="whitespace-nowrap font-display text-[13px] font-bold tracking-tight">
          <span className="text-[#4285F4]">G</span>
          <span className="text-[#EA4335]">o</span>
          <span className="text-[#FBBC05]">o</span>
          <span className="text-[#4285F4]">g</span>
          <span className="text-[#34A853]">l</span>
          <span className="text-[#EA4335]">e</span>
          <span className="ml-1 text-[10px] font-medium text-[#0A0A0A]/80 dark:text-white/85">
            Reviews
          </span>
        </div>
        <div className="flex items-center gap-[2px]" aria-label="5 stars">
          {[0, 1, 2, 3, 4].map((s) => (
            <Star
              key={s}
              className="h-[10px] w-[10px] fill-[#FBBC05] text-[#FBBC05]"
              aria-hidden="true"
            />
          ))}
        </div>
      </div>
    );
  }

  if (badge.platform === 'trustpilot') {
    return (
      <div className="flex flex-col items-center justify-center gap-1 leading-none scale-[0.72] sm:scale-[0.9] md:scale-[0.82] lg:scale-100">
        <div className="flex items-center gap-1">
          <svg
            viewBox="0 0 24 24"
            className="h-3 w-3 shrink-0"
            aria-hidden="true"
          >
            <path
              fill="#00B67A"
              d="M12 2l2.9 6.6 7.1.6-5.4 4.7 1.6 7-6.2-3.7-6.2 3.7 1.6-7L2 9.2l7.1-.6L12 2z"
            />
          </svg>
          <span className="font-display text-[11px] font-bold tracking-tight text-[#0A0A0A] dark:text-white">
            Trustpilot
          </span>
        </div>
        <div className="flex items-center gap-[2px]" aria-label="5 Trustpilot stars">
          {[0, 1, 2, 3, 4].map((s) => (
            <span
              key={s}
              className="flex h-[11px] w-[11px] items-center justify-center rounded-[1.5px] bg-[#00B67A]"
            >
              <Star
                className="h-[7.5px] w-[7.5px] fill-white text-white"
                aria-hidden="true"
              />
            </span>
          ))}
        </div>
      </div>
    );
  }

  if (badge.platform === 'quora') {
    return (
      <div className="flex flex-col items-center justify-center gap-0.5 leading-none scale-[0.72] sm:scale-[0.9] md:scale-[0.82] lg:scale-100">
        <span
          className="font-serif text-[14px] font-black tracking-tight leading-none text-[#E0443E] dark:text-[#DC3B35]"
          style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
        >
          Quora
        </span>
        <div className="flex items-center gap-[2px]" aria-label="5 stars on Quora">
          {[0, 1, 2, 3, 4].map((s) => (
            <Star
              key={s}
              className="h-[10px] w-[10px] fill-[#DC3B35] text-[#DC3B35]"
              aria-hidden="true"
            />
          ))}
        </div>
      </div>
    );
  }

  // Reddit logo badge
  return (
    <div className="flex items-center justify-center gap-1.5 leading-none scale-[0.74] sm:scale-[0.9] md:scale-[0.84] lg:scale-100">
      <svg
        viewBox="0 0 24 24"
        className="h-[18px] w-[18px] shrink-0"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="11" fill="#FF4500" />
        <circle cx="16.8" cy="6.6" r="1.4" fill="#FFFFFF" />
        <path
          d="M12.2 10.1l1.2-3.9 2.7.6"
          stroke="#FFFFFF"
          strokeWidth="1.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
        <ellipse cx="12" cy="14" rx="5.5" ry="3.8" fill="#FFFFFF" />
        <circle cx="6.8" cy="12.7" r="1.3" fill="#FFFFFF" />
        <circle cx="17.2" cy="12.7" r="1.3" fill="#FFFFFF" />
        <circle cx="9.9" cy="13.5" r="0.95" fill="#FF4500" />
        <circle cx="14.1" cy="13.5" r="0.95" fill="#FF4500" />
        <path
          d="M9.6 15.8c.7.6 1.5.8 2.4.8s1.7-.2 2.4-.8"
          stroke="#FF4500"
          strokeWidth="1.05"
          strokeLinecap="round"
          fill="none"
        />
      </svg>
      <span className="font-display text-[12px] font-extrabold lowercase tracking-tight text-[#0A0A0A] dark:text-white">
        reddit
      </span>
    </div>
  );
}

/**
 * Delicate Fibonacci-sphere 3D constellation web (75 nodes, radius 2.15) with
 * depth-modulated ultra-thin filaments, variable-size glowing circular node dots,
 * dual warm atmospheric backlights, and 8 compact frosted glass badges anchored
 * tightly to the spherical silhouette.
 */
export function GlobalTrustGlobe({ theme, onNavigate }: GlobalTrustGlobeProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotionHook = useReducedMotion();
  const themeRef = useRef(theme);
  themeRef.current = theme;

  const requestRenderRef = useRef<(() => void) | null>(null);
  const shaderRefs = useRef<{
    lineMat?: THREE.ShaderMaterial;
    pointsMat?: THREE.ShaderMaterial;
  }>({});

  // Sync shader colors smoothly if theme prop changes
  useEffect(() => {
    const isDark = theme === 'dark';
    const baseHex = isDark ? 0xffffff : 0x18181b;
    const accentHex = isDark ? 0xee7104 : 0xd46200;

    if (shaderRefs.current.lineMat) {
      shaderRefs.current.lineMat.uniforms.uBaseColor.value.setHex(baseHex);
      shaderRefs.current.lineMat.uniforms.uAccentColor.value.setHex(accentHex);
    }
    if (shaderRefs.current.pointsMat) {
      shaderRefs.current.pointsMat.uniforms.uBaseColor.value.setHex(baseHex);
      shaderRefs.current.pointsMat.uniforms.uAccentColor.value.setHex(accentHex);
    }
    requestRenderRef.current?.();
  }, [theme]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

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

    const pixelRatio = getPixelRatio();
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setPixelRatio(pixelRatio);
    renderer.setClearColor(0x000000, 0);

    const width = Math.max(container.clientWidth, 260);
    const height = Math.max(container.clientHeight, 260);
    renderer.setSize(width, height);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const CAMERA_Z = 6.2;
    const SPHERE_RADIUS = 2.15;
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 0, CAMERA_Z);
    camera.lookAt(0, 0, 0);

    const isDark = themeRef.current === 'dark';
    const baseColor = new THREE.Color(isDark ? 0xffffff : 0x18181b);
    const accentColor = new THREE.Color(isDark ? 0xee7104 : 0xd46200);

    const globeGroup = new THREE.Group();
    globeGroup.rotation.z = 0.14;
    scene.add(globeGroup);

    // 1. Generate 75 evenly distributed Fibonacci-sphere points (radius = 2.15)
    // with tiny deterministic angular perturbation for an organic worldwide web.
    const POINT_COUNT = 75;
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    const nodes: THREE.Vector3[] = [];
    const nodePositions = new Float32Array(POINT_COUNT * 3);
    const nodeHubFlags = new Float32Array(POINT_COUNT);
    const nodeSizeBoosts = new Float32Array(POINT_COUNT);

    for (let i = 0; i < POINT_COUNT; i++) {
      const yBase = 1 - ((i + 0.5) / POINT_COUNT) * 2;
      const jitterY = Math.sin(i * 19.31) * 0.035;
      const y = THREE.MathUtils.clamp(yBase + jitterY, -0.985, 0.985);
      const rAtY = Math.sqrt(Math.max(0, 1 - y * y));
      const jitterTheta = Math.cos(i * 31.73) * 0.11;
      const theta = goldenAngle * i + jitterTheta;

      const x = Math.cos(theta) * rAtY * SPHERE_RADIUS;
      const yPos = y * SPHERE_RADIUS;
      const z = Math.sin(theta) * rAtY * SPHERE_RADIUS;

      const vec = new THREE.Vector3(x, yPos, z).normalize().multiplyScalar(SPHERE_RADIUS);
      nodes.push(vec);

      nodePositions[i * 3] = vec.x;
      nodePositions[i * 3 + 1] = vec.y;
      nodePositions[i * 3 + 2] = vec.z;

      // Key hub nodes receive subtle #EE7104 warmth & slightly larger presence
      const isHub = i % 7 === 0 || i % 13 === 0 ? 1.0 : 0.0;
      nodeHubFlags[i] = isHub;
      nodeSizeBoosts[i] = isHub > 0.5 ? 1.18 : 0.82 + ((Math.sin(i * 47.17) + 1) * 0.5) * 0.34;
    }

    // 2. Connect nearby points using a nearest-neighbor distance threshold
    // to create an organic, airy worldwide connection web (not rigid triangles).
    const MAX_LINK_DIST = 1.16;
    const MAX_DEGREE = 5;
    const degrees = new Int32Array(POINT_COUNT);
    const lineCoords: number[] = [];
    const lineAccents: number[] = [];

    // Sort candidate pairs by distance so shortest organic edges connect first
    const candidateEdges: Array<{ a: number; b: number; d: number }> = [];
    for (let i = 0; i < POINT_COUNT; i++) {
      for (let j = i + 1; j < POINT_COUNT; j++) {
        const d = nodes[i].distanceTo(nodes[j]);
        if (d <= MAX_LINK_DIST) {
          candidateEdges.push({ a: i, b: j, d });
        }
      }
    }
    candidateEdges.sort((u, v) => u.d - v.d);

    let edgeIndex = 0;
    for (const edge of candidateEdges) {
      if (degrees[edge.a] >= MAX_DEGREE || degrees[edge.b] >= MAX_DEGREE) {
        continue;
      }
      degrees[edge.a]++;
      degrees[edge.b]++;

      const pa = nodes[edge.a];
      const pb = nodes[edge.b];
      lineCoords.push(pa.x, pa.y, pa.z, pb.x, pb.y, pb.z);

      // Subtle #EE7104 accent on a curated subset of hub-connected filaments
      const isAccentFilament =
        (nodeHubFlags[edge.a] > 0.5 || nodeHubFlags[edge.b] > 0.5) && edgeIndex % 3 === 0
          ? 1.0
          : 0.0;
      lineAccents.push(isAccentFilament, isAccentFilament);
      edgeIndex++;
    }

    // 3. Depth-modulated ultra-thin filament LineSegments shader
    const lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute('position', new THREE.Float32BufferAttribute(lineCoords, 3));
    lineGeo.setAttribute('aAccent', new THREE.Float32BufferAttribute(lineAccents, 1));

    const lineMat = new THREE.ShaderMaterial({
      uniforms: {
        uBaseColor: { value: baseColor.clone() },
        uAccentColor: { value: accentColor.clone() },
        uNearZ: { value: -(CAMERA_Z - SPHERE_RADIUS) },
        uFarZ: { value: -(CAMERA_Z + SPHERE_RADIUS) },
      },
      vertexShader: `
        attribute float aAccent;
        uniform float uNearZ;
        uniform float uFarZ;
        varying float vDepth;
        varying float vAccent;

        void main() {
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          vDepth = clamp((mvPosition.z - uFarZ) / (uNearZ - uFarZ), 0.0, 1.0);
          vAccent = aAccent;
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        uniform vec3 uBaseColor;
        uniform vec3 uAccentColor;
        varying float vDepth;
        varying float vAccent;

        void main() {
          float depthCurve = pow(vDepth, 1.35);
          float baseAlpha = mix(0.06, 0.28, depthCurve);
          float accentAlpha = mix(0.08, 0.34, depthCurve);
          vec3 col = mix(uBaseColor, uAccentColor, vAccent * 0.85);
          float alpha = mix(baseAlpha, accentAlpha, vAccent);
          gl_FragColor = vec4(col, alpha);
        }
      `,
      transparent: true,
      depthWrite: false,
    });

    const webLines = new THREE.LineSegments(lineGeo, lineMat);
    globeGroup.add(webLines);

    // 4. Depth-modulated variable-size circular node dots with soft radial halo
    const pointsGeo = new THREE.BufferGeometry();
    pointsGeo.setAttribute('position', new THREE.BufferAttribute(nodePositions, 3));
    pointsGeo.setAttribute('aHub', new THREE.BufferAttribute(nodeHubFlags, 1));
    pointsGeo.setAttribute('aSizeBoost', new THREE.BufferAttribute(nodeSizeBoosts, 1));

    const pointsMat = new THREE.ShaderMaterial({
      uniforms: {
        uBaseColor: { value: baseColor.clone() },
        uAccentColor: { value: accentColor.clone() },
        uPixelRatio: { value: pixelRatio },
        uNearZ: { value: -(CAMERA_Z - SPHERE_RADIUS) },
        uFarZ: { value: -(CAMERA_Z + SPHERE_RADIUS) },
      },
      vertexShader: `
        attribute float aHub;
        attribute float aSizeBoost;
        uniform float uPixelRatio;
        uniform float uNearZ;
        uniform float uFarZ;
        varying float vDepth;
        varying float vHub;

        void main() {
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          float depth = clamp((mvPosition.z - uFarZ) / (uNearZ - uFarZ), 0.0, 1.0);
          vDepth = depth;
          vHub = aHub;
          // Core dot scales from ~1.8px in back to ~5.6px in front; outer quad carries soft halo
          float corePx = mix(2.2, 6.2, pow(depth, 1.15)) * aSizeBoost;
          gl_PointSize = corePx * 2.4 * uPixelRatio;
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        uniform vec3 uBaseColor;
        uniform vec3 uAccentColor;
        varying float vDepth;
        varying float vHub;

        void main() {
          float dist = length(gl_PointCoord - vec2(0.5));
          if (dist > 0.5) discard;

          // Crisp circular core + delicate soft radial halo on foreground nodes
          float core = smoothstep(0.23, 0.12, dist);
          float halo = exp(-dist * dist * 18.0) * mix(0.08, 0.55, vDepth);
          float shape = clamp(core + halo, 0.0, 1.0);

          float depthOpacity = mix(0.24, 0.98, pow(vDepth, 1.1));
          vec3 tint = mix(uBaseColor, mix(uBaseColor, uAccentColor, 0.72), vHub);
          // Keep core bright crisp white even on subtle orange hub halos
          vec3 finalColor = mix(tint, uBaseColor, core * 0.55);

          gl_FragColor = vec4(finalColor, shape * depthOpacity);
        }
      `,
      transparent: true,
      depthWrite: false,
    });

    const webPoints = new THREE.Points(pointsGeo, pointsMat);
    globeGroup.add(webPoints);

    shaderRefs.current = { lineMat, pointsMat };

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let frameId = 0;
    let disposed = false;
    let renderBusy = false;
    let renderDirty = false;
    let rotY = 0.55;
    let targetPointerX = 0;
    let targetPointerY = 0;
    let smoothPointerX = 0;
    let smoothPointerY = 0;
    let lastTime = performance.now();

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
            frameId = window.setTimeout(cb, 90);
          }
        };
        frameId = window.setTimeout(poll, 8);
      } else {
        frameId = window.setTimeout(cb, 90);
      }
    };

    const applyPose = (dt: number) => {
      if (useContinuousLoop) {
        rotY += dt * 0.18;
        smoothPointerX += (targetPointerX - smoothPointerX) * Math.min(1, dt * 4.5);
        smoothPointerY += (targetPointerY - smoothPointerY) * Math.min(1, dt * 4.5);
      } else {
        smoothPointerX = targetPointerX;
        smoothPointerY = targetPointerY;
      }
      globeGroup.rotation.y = rotY + smoothPointerX * 0.24;
      globeGroup.rotation.x = 0.14 + smoothPointerY * 0.14;
    };

    let isInView = true;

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

    const renderOnDemand = () => {
      if (disposed) return;
      renderDirty = false;
      applyPose(0.016);
      renderer.render(scene, camera);

      const done = () => {
        renderBusy = false;
        if (renderDirty) requestRender();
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

    const handlePointerMove = (e: PointerEvent) => {
      if (prefersReducedMotion) return;
      const rect = container.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      targetPointerX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      targetPointerY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      if (!useContinuousLoop) requestRender();
    };

    const handlePointerLeave = () => {
      targetPointerX = 0;
      targetPointerY = 0;
      if (!useContinuousLoop) requestRender();
    };

    const handleResize = () => {
      if (!container || disposed) return;
      const w = Math.max(container.clientWidth, 240);
      const h = Math.max(container.clientHeight, 240);
      const nextRatio = getPixelRatio();
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(nextRatio);
      renderer.setSize(w, h);
      pointsMat.uniforms.uPixelRatio.value = nextRatio;
      if (!useContinuousLoop) requestRender();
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

    container.addEventListener('pointermove', handlePointerMove, { passive: true });
    container.addEventListener('pointerleave', handlePointerLeave, { passive: true });
    window.addEventListener('resize', handleResize);

    if (useContinuousLoop) {
      startContinuous();
    } else {
      requestRender();
    }

    return () => {
      disposed = true;
      requestRenderRef.current = null;
      shaderRefs.current = {};
      io?.disconnect();
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      container.removeEventListener('pointermove', handlePointerMove);
      container.removeEventListener('pointerleave', handlePointerLeave);
      window.removeEventListener('resize', handleResize);

      lineGeo.dispose();
      lineMat.dispose();
      pointsGeo.dispose();
      pointsMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <section
      data-testid="global-trust-globe-section"
      aria-label="Trusted by Global Brands"
      className="relative border-t border-[#E5E7EB] dark:border-[#262626] py-20 sm:py-28 overflow-x-clip"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-8 lg:gap-10 items-center">
          {/* Left Columns: Editorial Trust Narrative */}
          <Reveal className="md:col-span-6 lg:col-span-5 relative z-10">
            <div className="inline-flex items-center gap-3 mb-4">
              <span
                aria-hidden="true"
                className="h-[2px] w-7 rounded-full bg-[#EE7104]"
              />
              <span className="font-mono-tech text-[11px] font-semibold text-[#D46200] dark:text-[#EE7104]">
                TRUSTED BY GLOBAL BRANDS
              </span>
            </div>

            <h2 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-[#0A0A0A] dark:text-white leading-[1.04] text-balance">
              Grafino Studio is Trusted to Deliver{' '}
              <span className="font-editorial font-normal text-[#EE7104]">
                Excellence
              </span>{' '}
              Worldwide
            </h2>

            <p className="mt-5 text-base leading-relaxed text-[#52525B] dark:text-[#9CA3AF]">
              With over 2,000 happy clients served and an 85% repeat business rate, founders and growing teams rely on Grafino Studio for disciplined brand design, high-velocity web platforms, custom software, and Grafino AI Solutions.
            </p>

            <div className="mt-8 grid grid-cols-2 gap-4 border-y border-[#E5E7EB] dark:border-[#262626] py-5">
              <div>
                <p className="font-display text-3xl font-extrabold text-[#0A0A0A] dark:text-white tabular-nums">
                  2,000+
                </p>
                <p className="mt-1 font-mono-tech text-[10px] text-[#52525B] dark:text-[#9CA3AF]">
                  HAPPY CLIENTS SERVED
                </p>
              </div>
              <div>
                <p className="font-display text-3xl font-extrabold text-[#EE7104] tabular-nums">
                  85%
                </p>
                <p className="mt-1 font-mono-tech text-[10px] text-[#52525B] dark:text-[#9CA3AF]">
                  REPEAT BUSINESS RATE
                </p>
              </div>
            </div>

            {onNavigate && (
              <div className="mt-8">
                <button
                  type="button"
                  data-cursor="expand"
                  onClick={() => onNavigate('/appointments')}
                  className="inline-flex min-h-[46px] items-center gap-2.5 rounded-full bg-[#EE7104] px-6 py-3 font-mono-tech text-xs font-semibold text-white hover:bg-[#d86502] hover:shadow-[0_0_24px_rgba(238,113,4,0.42)] transition-all duration-200 cursor-pointer"
                >
                  <span>SCHEDULE A DISCOVERY CALL</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </Reveal>

          {/* Right Columns: Delicate 3D Fibonacci Constellation Globe + 8 Compact Frosted Badges */}
          <Reveal delay={0.1} className="md:col-span-6 lg:col-span-7 relative">
            <div className="relative mx-auto w-full max-w-[300px] min-[375px]:max-w-[330px] sm:max-w-[440px] md:max-w-[360px] lg:max-w-[520px] aspect-square">
              {/* Dual Soft Warm Atmospheric Backlights Behind the Globe */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-8 -left-8 z-0 h-[72%] w-[72%] rounded-full blur-3xl opacity-75 dark:opacity-100"
                style={{
                  background:
                    'radial-gradient(circle, rgba(238, 113, 4, 0.14) 0%, rgba(238, 113, 4, 0.04) 48%, rgba(238, 113, 4, 0) 74%)',
                }}
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-8 -right-8 z-0 h-[70%] w-[70%] rounded-full blur-3xl opacity-75 dark:opacity-100"
                style={{
                  background:
                    'radial-gradient(circle, rgba(194, 65, 12, 0.12) 0%, rgba(194, 65, 12, 0.04) 46%, rgba(194, 65, 12, 0) 74%)',
                }}
              />

              {/* Three.js Fibonacci Constellation Canvas */}
              <div
                ref={mountRef}
                data-testid="global-trust-globe-canvas"
                aria-label="Interactive rotating 3D worldwide connection web globe"
                className="relative z-10 h-full w-full"
              />

              {/* 8 Compact Frosted Glass Badges Tightly Anchored to the Globe Silhouette */}
              <div
                data-testid="global-trust-badges"
                className="pointer-events-none absolute inset-0 z-20"
              >
                {GLOBAL_TRUST_BADGES.slice(0, 8).map((badge, index) => {
                  const slot = SPHERICAL_BADGE_LAYOUT[index];
                  return (
                    <motion.div
                      key={badge.id}
                      data-testid={`trust-badge-${badge.id}`}
                      data-cursor="expand"
                      aria-label={badge.label}
                      animate={
                        prefersReducedMotionHook
                          ? undefined
                          : { y: [-4, 4, -4] }
                      }
                      transition={
                        prefersReducedMotionHook
                          ? undefined
                          : {
                              duration: slot.duration,
                              delay: slot.delay,
                              repeat: Infinity,
                              ease: 'easeInOut',
                            }
                      }
                      className={`pointer-events-auto absolute ${slot.positionClass} flex h-[36px] w-[84px] sm:h-[48px] sm:w-[114px] md:h-[44px] md:w-[104px] lg:h-[54px] lg:w-[126px] items-center justify-center gap-1 rounded-xl border border-black/10 dark:border-white/[0.14] bg-white/75 dark:bg-white/[0.06] px-1.5 py-1 sm:px-3 sm:py-2 backdrop-blur-md shadow-none transition-colors duration-300 hover:border-[#EE7104]/70 dark:hover:border-[#EE7104]/70 hover:bg-white/90 dark:hover:bg-white/[0.10]`}
                    >
                      <ReviewPlatformLogo badge={badge} />
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
