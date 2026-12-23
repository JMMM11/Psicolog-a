"use client";

import { useEffect, useRef } from "react";
import { cn } from "../ui";

/** Ciclo de respiración 4-4: crece al inhalar, se encoge al exhalar. */
const CYCLE = 8;

const noise = /* glsl */ `
vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 permute(vec4 x){return mod289(((x*34.0)+1.0)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1.0/6.0,1.0/3.0);const vec4 D=vec4(0.0,0.5,1.0,2.0);
  vec3 i=floor(v+dot(v,C.yyy));vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz);vec3 l=1.0-g;vec3 i1=min(g.xyz,l.zxy);vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx;vec3 x2=x0-i2+C.yyy;vec3 x3=x0-D.yyy;
  i=mod289(i);
  vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
  float n_=0.142857142857;vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.0*floor(p*ns.z*ns.z);vec4 x_=floor(j*ns.z);vec4 y_=floor(j-7.0*x_);
  vec4 x=x_*ns.x+ns.yyyy;vec4 y=y_*ns.x+ns.yyyy;vec4 h=1.0-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy);vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.0+1.0;vec4 s1=floor(b1)*2.0+1.0;vec4 sh=-step(h,vec4(0.0));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x);vec3 p1=vec3(a0.zw,h.y);vec3 p2=vec3(a1.xy,h.z);vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
  vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0);m=m*m;
  return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}`;

const vertexShader = /* glsl */ `
uniform float uTime;
varying vec3 vNormal;
varying vec3 vView;
varying float vNoise;
${noise}
void main(){
  float n = snoise(position * 1.35 + vec3(0.0, uTime * 0.16, uTime * 0.08));
  vec3 displaced = position * (1.0 + n * 0.11);
  vNoise = n;
  vec4 mv = modelViewMatrix * vec4(displaced, 1.0);
  vNormal = normalize(normalMatrix * normal);
  vView = normalize(-mv.xyz);
  gl_Position = projectionMatrix * mv;
}`;

const fragmentShader = /* glsl */ `
precision mediump float;
uniform vec3 uDeep;
uniform vec3 uMid;
uniform vec3 uLight;
varying vec3 vNormal;
varying vec3 vView;
varying float vNoise;
void main(){
  vec3 n = normalize(vNormal);
  float fresnel = pow(1.0 - max(dot(n, vView), 0.0), 2.4);
  float up = n.y * 0.5 + 0.5;
  vec3 color = mix(uDeep, uMid, smoothstep(0.05, 0.95, up + vNoise * 0.28));
  color = mix(color, uLight, fresnel * 0.85);
  vec3 lightDir = normalize(vec3(-0.45, 0.75, 0.55));
  float spec = pow(max(dot(reflect(-lightDir, n), vView), 0.0), 28.0);
  color += vec3(spec * 0.45);
  gl_FragColor = vec4(color, 1.0);
}`;

/** Colores en sRGB directos: el ShaderMaterial no convierte espacios de color. */
const srgb = (hex: number) => [((hex >> 16) & 255) / 255, ((hex >> 8) & 255) / 255, (hex & 255) / 255] as const;

export function BreathingOrb({ className }: { className?: string }) {
  const host = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let disposed = false;
    let cleanup = () => {};

    import("three").then((THREE) => {
      if (disposed) return;
      let renderer: InstanceType<typeof THREE.WebGLRenderer>;
      try {
        renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
      } catch {
        el.dataset.fallback = "true"; // sin WebGL queda el círculo CSS de respaldo
        return;
      }
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.domElement.setAttribute("aria-hidden", "true");
      renderer.domElement.className = "absolute inset-0 size-full";
      el.prepend(renderer.domElement);
      el.dataset.ready = "true";

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 50);
      camera.position.set(0, 0, 6.2);

      const uniforms = {
        uTime: { value: 0 },
        uDeep: { value: new THREE.Vector3(...srgb(0x0e2257)) },
        uMid: { value: new THREE.Vector3(...srgb(0x2b5fd9)) },
        uLight: { value: new THREE.Vector3(...srgb(0xbfe6f7)) },
      };
      const orb = new THREE.Mesh(
        new THREE.IcosahedronGeometry(1, 48),
        new THREE.ShaderMaterial({ uniforms, vertexShader, fragmentShader }),
      );
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(1.62, 0.008, 8, 160),
        new THREE.MeshBasicMaterial({ color: 0x6cc4ea, transparent: true, opacity: 0.55 }),
      );
      ring.rotation.set(1.18, 0.22, 0);
      const ring2 = new THREE.Mesh(
        new THREE.TorusGeometry(1.95, 0.005, 8, 160),
        new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.22 }),
      );
      ring2.rotation.set(1.35, -0.35, 0.2);
      scene.add(orb, ring, ring2);

      const resize = () => {
        const { width, height } = el.getBoundingClientRect();
        if (!width || !height) return;
        renderer.setSize(width, height, false);
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
      };
      const ro = new ResizeObserver(resize);
      ro.observe(el);
      resize();

      const pointer = { x: 0, y: 0 };
      const tilt = { x: 0, y: 0 };
      const onPointer = (e: PointerEvent) => {
        pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
        pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
      };

      let phase = "";
      const setPhase = (next: string) => {
        if (next === phase || !label.current) return;
        phase = next;
        label.current.textContent = next;
      };

      const draw = (seconds: number, delta: number) => {
        const t = reduced ? 1.6 : seconds;
        const breath = 0.5 - 0.5 * Math.cos((2 * Math.PI * t) / CYCLE);
        orb.scale.setScalar(0.86 + breath * 0.2);
        uniforms.uTime.value = t;
        // Suavizado independiente de los fotogramas por segundo
        const k = 1 - Math.pow(1 - 0.06, delta * 60);
        tilt.x += (pointer.y * 0.25 - tilt.x) * k;
        tilt.y += (pointer.x * 0.35 - tilt.y) * k;
        orb.rotation.set(tilt.x, t * 0.12 + tilt.y, 0);
        ring.rotation.z = t * 0.18;
        ring2.rotation.z = -t * 0.1;
        if (!reduced) setPhase(t % CYCLE < CYCLE / 2 ? "Inhala" : "Exhala");
        renderer.render(scene, camera);
      };

      let frame = 0;
      let visible = true;
      let last = performance.now();
      const start = last;
      const loop = (now: number) => {
        const delta = Math.min((now - last) / 1000, 0.1);
        last = now;
        draw((now - start) / 1000, delta);
        frame = requestAnimationFrame(loop);
      };
      const play = () => {
        if (reduced || frame || !visible || document.hidden) return;
        last = performance.now();
        frame = requestAnimationFrame(loop);
      };
      const pause = () => {
        cancelAnimationFrame(frame);
        frame = 0;
      };
      const io = new IntersectionObserver(([entry]) => {
        visible = Boolean(entry?.isIntersecting);
        if (visible) play();
        else pause();
      });
      io.observe(el);
      const onVisibility = () => (document.hidden ? pause() : play());
      document.addEventListener("visibilitychange", onVisibility);
      window.addEventListener("pointermove", onPointer, { passive: true });

      draw(0, 0);
      play();

      cleanup = () => {
        pause();
        io.disconnect();
        ro.disconnect();
        document.removeEventListener("visibilitychange", onVisibility);
        window.removeEventListener("pointermove", onPointer);
        scene.traverse((obj) => {
          if (obj instanceof THREE.Mesh) {
            obj.geometry.dispose();
            (obj.material as InstanceType<typeof THREE.Material>).dispose();
          }
        });
        renderer.dispose();
        renderer.domElement.remove();
      };
    });

    return () => {
      disposed = true;
      cleanup();
    };
  }, []);

  return (
    <div ref={host} className={cn("group/orb relative", className)}>
      {/* Respaldo sin WebGL o mientras carga three.js */}
      <div aria-hidden className="absolute left-1/2 top-1/2 size-[58%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-navy shadow-[inset_-1.5rem_-2rem_4rem_rgb(14_34_87/0.7),inset_1rem_1.5rem_3rem_rgb(191_230_247/0.45)] transition-opacity duration-500 group-data-[ready=true]/orb:opacity-0" />
      <span
        ref={label}
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 font-display text-lg tracking-[0.02em] text-white/90 motion-reduce:hidden"
      />
    </div>
  );
}
