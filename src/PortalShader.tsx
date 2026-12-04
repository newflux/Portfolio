import { useEffect, useRef } from 'react';

// Full-screen WebGL fill seen through the portal hole: slow molten-red domain-warped noise that leans toward the cursor.
const FRAG = `
precision highp float;
uniform vec2 uRes; uniform float uTime; uniform vec2 uMouse;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
  return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y);
}
float fbm(vec2 p){ float v = 0.0, a = 0.5; for (int i = 0; i < 5; i++){ v += a*noise(p); p *= 2.03; a *= 0.5; } return v; }
void main(){
  vec2 uv = gl_FragCoord.xy / uRes; vec2 p = (gl_FragCoord.xy - 0.5*uRes) / uRes.y;
  float t = uTime * 0.06;
  vec2 m = (uMouse - 0.5) * 0.35;
  vec2 q = vec2(fbm(p*1.6 + t), fbm(p*1.6 - t + 4.7));
  vec2 r = vec2(fbm(p*2.2 + 2.0*q + m + vec2(1.7, 9.2) + t*1.3), fbm(p*2.2 + 2.0*q - m + vec2(8.3, 2.8)));
  float f = fbm(p*1.4 + 2.4*r);
  vec3 deep = vec3(0.32, 0.02, 0.02), red = vec3(0.92, 0.12, 0.08), ember = vec3(1.0, 0.45, 0.22);
  vec3 col = mix(deep, red, smoothstep(0.15, 0.75, f));
  col = mix(col, ember, smoothstep(0.62, 0.95, f*length(r)));
  col *= 0.75 + 0.35*smoothstep(1.1, 0.1, length(uv - vec2(0.5, 0.75)));
  col += (hash(gl_FragCoord.xy + uTime) - 0.5) * 0.025;
  gl_FragColor = vec4(col, 1.0);
}`;
const VERT = 'attribute vec2 a; void main(){ gl_Position = vec4(a, 0.0, 1.0); }';

export default function PortalShader() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const gl = canvas.getContext('webgl', { antialias: false, alpha: false });
    if (!gl) { canvas.style.background = '#b3140c'; return; } // no WebGL: flat red fallback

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

    // Render at reduced resolution: the field is soft, so half-res is invisible and much cheaper.
    const SCALE = 0.5;
    const resize = () => {
      canvas.width = Math.max(1, innerWidth * SCALE); canvas.height = Math.max(1, innerHeight * SCALE);
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    const mouse = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 };
    const onMove = (e: MouseEvent) => { mouse.tx = e.clientX / innerWidth; mouse.ty = 1 - e.clientY / innerHeight; };
    resize(); addEventListener('resize', resize); addEventListener('mousemove', onMove, { passive: true });

    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0; const t0 = performance.now();
    const frame = () => {
      mouse.x += (mouse.tx - mouse.x) * 0.04; mouse.y += (mouse.ty - mouse.y) * 0.04;
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uTime, still ? 12 : (performance.now() - t0) / 1000);
      gl.uniform2f(uMouse, mouse.x, mouse.y);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (!still) raf = requestAnimationFrame(frame);
    };
    frame();
    return () => { cancelAnimationFrame(raf); removeEventListener('resize', resize); removeEventListener('mousemove', onMove); };
  }, []);

  return <canvas ref={ref} aria-hidden="true" style={{ width: '100%', height: '100%', display: 'block' }} />;
}
