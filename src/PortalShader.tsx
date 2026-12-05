import { useEffect, useRef } from 'react';

// Full-screen WebGL fill seen through the portal hole and around the reveal frame:
// a calm, slowly breathing red gradient. Deliberately low-motion so it never competes with content.
const FRAG = `
precision mediump float;
uniform vec2 uRes; uniform float uTime; uniform vec2 uMouse;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
  return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y);
}
void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  float t = uTime * 0.025;
  float n = 0.6*noise(uv*1.4 + vec2(t, -t)) + 0.4*noise(uv*2.6 - vec2(t*0.6, t*0.4));
  vec2 glowAt = vec2(0.5, 0.8) + (uMouse - 0.5) * 0.08;
  float g = smoothstep(0.95, 0.0, distance(uv, glowAt));
  vec3 deep = vec3(0.26, 0.02, 0.02), red = vec3(0.86, 0.09, 0.06);
  vec3 col = mix(deep, red, clamp(0.25 + 0.55*g + 0.35*(n - 0.5), 0.0, 1.0));
  col += (hash(gl_FragCoord.xy) - 0.5) * 0.02;
  gl_FragColor = vec4(col, 1.0);
}`;
const VERT = 'attribute vec2 a; void main(){ gl_Position = vec4(a, 0.0, 1.0); }';

export default function PortalShader() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const gl = canvas.getContext('webgl', { antialias: false, alpha: false });
    if (!gl) { canvas.style.background = '#a8140c'; return; } // no WebGL: flat red fallback

    const sh = (type: number, src: string) => {
      const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || 'shader');
      return s;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog); gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'a'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const uRes = gl.getUniformLocation(prog, 'uRes'), uTime = gl.getUniformLocation(prog, 'uTime'), uMouse = gl.getUniformLocation(prog, 'uMouse');

    // The field is soft, so a quarter-resolution buffer is visually identical and far cheaper while scrolling.
    const SCALE = 0.25;
    const resize = () => {
      canvas.width = Math.max(1, innerWidth * SCALE); canvas.height = Math.max(1, innerHeight * SCALE);
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    const mouse = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 };
    const onMove = (e: MouseEvent) => { mouse.tx = e.clientX / innerWidth; mouse.ty = 1 - e.clientY / innerHeight; };
    resize(); addEventListener('resize', resize); addEventListener('mousemove', onMove, { passive: true });

    // Only draw while the hero or the reveal frame is on screen; the rest of the page covers this canvas.
    let visible = true;
    const seen = new Set<Element>();
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => e.isIntersecting ? seen.add(e.target) : seen.delete(e.target));
      visible = seen.size > 0;
    });
    ['hero', 'reveal-image-wrap'].forEach(id => { const el = document.getElementById(id); if (el) io.observe(el); });

    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0, last = 0; const t0 = performance.now();
    const draw = (now: number) => {
      mouse.x += (mouse.tx - mouse.x) * 0.05; mouse.y += (mouse.ty - mouse.y) * 0.05;
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uTime, still ? 8 : (now - t0) / 1000);
      gl.uniform2f(uMouse, mouse.x, mouse.y);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (!visible || now - last < 33) return; // ~30fps is plenty for motion this slow
      last = now; draw(now);
    };
    draw(performance.now());
    if (!still) raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); io.disconnect(); removeEventListener('resize', resize); removeEventListener('mousemove', onMove); };
  }, []);

  return <canvas ref={ref} aria-hidden="true" style={{ width: '100%', height: '100%', display: 'block' }} />;
}
