import { useEffect, useRef } from "react";

const VERT_SRC = `#version 300 es
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

// Cinematic Dawn Misty-Blue Sea ("奶油黄 #ECDDAD × 雾蓝 #8AB4CD × 陶土棕 #944529"):
// oil-painted misty slate-blue swells, butter-cream morning light crests,
// and warm terracotta dawn horizon undertones — cohesive with the travel photo-book palette.
const FRAG_SRC = `#version 300 es
precision highp float;
precision highp int;

uniform vec2 u_res;
uniform float u_time;

out vec4 out_color;

uint pcg(uint v) {
  uint s = v * 747796405u + 2891336453u;
  uint w = ((s >> ((s >> 28u) + 4u)) ^ s) * 277803737u;
  return (w >> 22u) ^ w;
}

float hash2(vec2 p) {
  uvec2 v = uvec2(ivec2(p) + 65536);
  return float(pcg(v.x + pcg(v.y))) / 4294967295.0;
}

float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash2(i);
  float b = hash2(i + vec2(1.0, 0.0));
  float c = hash2(i + vec2(0.0, 1.0));
  float d = hash2(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

float fbm(vec2 p) {
  float s = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    s += a * vnoise(p);
    p = mat2(1.6, 1.2, -1.2, 1.6) * p + vec2(17.1, 31.7);
    a *= 0.5;
  }
  return s;
}

float waveCrest(vec2 p, vec2 dir, float freq, float speed, float t, float warp) {
  float ph = dot(p, dir) * freq - t * speed + warp;
  float s = 0.5 + 0.5 * sin(ph);
  return pow(s, 1.75);
}

float oceanHeight(vec2 p, float t) {
  // Smooth organic domain warp so swells curve gently like painted water ribbons
  float w0 = fbm(p * 1.15 + vec2(-t * 0.08, t * 0.06)) * 2.8;
  float w1 = vnoise(p * 2.6 + vec2(t * 0.11, -t * 0.09)) * 1.35;

  float h = 0.0;
  // Sweeping diagonal swells matching Dérive's top-left -> bottom-right flow
  h += 0.34 * waveCrest(p, normalize(vec2(0.76, -0.65)), 5.2, 0.85, t, w0);
  h += 0.25 * waveCrest(p, normalize(vec2(0.62, -0.78)), 8.6, 1.2, t, w0 * 0.75 + w1);
  h += 0.18 * waveCrest(p, normalize(vec2(0.86, -0.51)), 13.0, 1.55, t, w1);
  // Secondary cross-ripples creating realistic diamond sunlit wave facets
  h += 0.11 * waveCrest(p, normalize(vec2(0.42, -0.91)), 19.5, 2.05, t, w1 * 1.2);
  h += 0.07 * waveCrest(p, normalize(vec2(0.92, -0.39)), 27.0, 2.5, t, w0 * 0.9);
  h += 0.05 * waveCrest(p, normalize(vec2(0.70, -0.71)), 38.0, 3.0, t, w1 * 1.6);
  return h;
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_res;
  float aspect = u_res.x / max(u_res.y, 1.0);
  vec2 p = (uv - 0.5) * vec2(aspect, 1.0) * 2.15;
  float t = u_time;

  // Subtle hand-painted brush texture along the diagonal swell tangent
  mat2 diag = mat2(0.65, 0.76, -0.76, 0.65);
  vec2 flow = diag * p;
  float strokeWarp = (vnoise(vec2(flow.x * 9.0 - t * 0.28, flow.y * 20.0)) - 0.5) * 0.018;
  vec2 sp = p + vec2(0.65, 0.76) * strokeWarp;

  // True 3D wave normal from heightfield gradient
  float eps = 0.011;
  float hC = oceanHeight(sp, t);
  float hR = oceanHeight(sp + vec2(eps, 0.0), t);
  float hU = oceanHeight(sp + vec2(0.0, eps), t);
  vec3 N = normalize(vec3((hC - hR) * 3.2, (hC - hU) * 3.2, 1.0));

  // Nordic Minimalist Sea: misty blue (#8AB4CD), deep fjord slate troughs,
  // crisp porcelain-white (#F2F5F8) sunlit wave crests, zero yellow muddiness.
  vec3 deepSlateBlue  = vec3(0.141, 0.263, 0.365); // #24435d
  vec3 oceanMid       = vec3(0.286, 0.467, 0.592); // #497797
  vec3 mistyBlue      = vec3(0.541, 0.706, 0.804); // #8AB4CD
  vec3 paleMistFoam   = vec3(0.765, 0.859, 0.914); // #c3dbe9
  vec3 porcelainWhite = vec3(0.949, 0.961, 0.973); // #F2F5F8

  vec3 sunDir = normalize(vec3(0.45, 0.58, 0.68));
  vec3 viewDir = vec3(0.0, 0.0, 1.0);
  vec3 halfVec = normalize(sunDir + viewDir);

  float diff = clamp(dot(N, sunDir), 0.0, 1.0);
  float fresnel = pow(1.0 - clamp(dot(N, viewDir), 0.0, 1.0), 2.2);

  // Diagonal morning mist & crisp polar sunlight sweep across the sea
  float sunGradient = smoothstep(-0.15, 1.12, uv.x * 0.50 + (1.0 - uv.y) * 0.50);
  float morningHalo = exp(-length((uv - vec2(0.80, 0.84)) * vec2(1.0, 1.25)) * 1.45);
  float lowerMist   = exp(-length((uv - vec2(0.84, 0.16)) * vec2(1.1, 1.35)) * 1.70);

  vec3 sea = mix(deepSlateBlue, oceanMid, clamp(0.26 + diff * 0.58 + sunGradient * 0.34, 0.0, 1.0));
  sea = mix(sea, mistyBlue, clamp(smoothstep(0.28, 0.80, hC) * 0.64 + morningHalo * 0.36, 0.0, 1.0));
  sea = mix(sea, paleMistFoam, clamp(fresnel * 0.44 + lowerMist * 0.36 + smoothstep(0.62, 0.92, hC) * 0.24, 0.0, 0.60));

  // Soft painterly ribbon modulation (cohesive oil-on-linen brushwork)
  float ribbon = fbm(vec2(flow.x * 5.2 - t * 0.22, flow.y * 14.5 + hC * 1.8));
  sea *= 0.94 + 0.12 * ribbon;

  // Subtle deep fjord shadow in lower-left corner for clean depth
  float shoal = exp(-length((uv - vec2(0.14, 0.26)) * vec2(1.55, 1.15)) * 2.15);
  float shoalTex = fbm(flow * vec2(8.0, 16.0) + vec2(-t * 0.06, 0.0));
  sea = mix(sea, vec3(0.12, 0.24, 0.33), shoal * 0.22 * smoothstep(0.36, 0.72, shoalTex));

  // Crisp frost-white wave-crest sparkles on sun-facing ridges
  float spec = pow(max(dot(N, halfVec), 0.0), 50.0);
  float fineRipple = vnoise(vec2(flow.x * 22.0 - t * 0.55, flow.y * 44.0 + hC * 3.0));
  float microGlint = vnoise(vec2(flow.x * 38.0 - t * 0.85, flow.y * 62.0 + fineRipple * 1.8));

  float crestLight = smoothstep(0.22, 0.68, spec) * smoothstep(0.45, 0.82, fineRipple);
  float diamondSpark = smoothstep(0.46, 0.86, spec) * smoothstep(0.64, 0.92, microGlint);

  vec3 pureWhite = vec3(0.985, 0.992, 1.0);
  sea = mix(sea, porcelainWhite, clamp(crestLight * 0.62, 0.0, 0.62));
  sea += mix(porcelainWhite, pureWhite, 0.5 + 0.4 * morningHalo) * (diamondSpark * 0.70);

  // Clean silvery-mist morning horizon glow from upper-right
  sea += porcelainWhite * (morningHalo * 0.105);

  // Ultra-fine film grain
  float tooth = (hash2(gl_FragCoord.xy * 0.5) - 0.5) * 0.014;
  sea += tooth;

  // Gentle vignette framing preserving crisp misty-blue clarity
  float vig = smoothstep(1.30, 0.40, length((uv - 0.5) * vec2(1.15, 1.08)));
  sea *= mix(0.88, 1.0, vig);

  out_color = vec4(clamp(sea, 0.0, 1.0), 1.0);
}`;

function compileShader(
  gl: WebGL2RenderingContext,
  type: number,
  source: string,
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export function OceanBackdrop() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const gl = canvas.getContext("webgl2", {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: "low-power",
    });
    if (!gl) return;

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
    if (!vs || !fs) {
      if (vs) gl.deleteShader(vs);
      if (fs) gl.deleteShader(fs);
      return;
    }

    const program = gl.createProgram();
    const vao = gl.createVertexArray();
    if (!program || !vao) return;

    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      gl.deleteVertexArray(vao);
      return;
    }

    gl.bindVertexArray(vao);
    gl.useProgram(program);
    const resLoc = gl.getUniformLocation(program, "u_res");
    const timeLoc = gl.getUniformLocation(program, "u_time");

    let width = 0;
    let height = 0;
    let rafId = 0;
    let disposed = false;
    let startTime = performance.now();

    const draw = (timeSec: number) => {
      if (width <= 0 || height <= 0) return;
      gl.viewport(0, 0, width, height);
      gl.uniform2f(resLoc, width, height);
      gl.uniform1f(timeLoc, timeSec);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.4);
      const nextW = Math.max(1, Math.round(rect.width * dpr));
      const nextH = Math.max(1, Math.round(rect.height * dpr));
      if (nextW === width && nextH === height) return;
      width = nextW;
      height = nextH;
      canvas.width = width;
      canvas.height = height;
      if (reduceMotion) {
        draw(4.5);
      }
    };

    const tick = (now: number) => {
      if (disposed) return;
      if (!document.hidden) {
        draw((now - startTime) * 0.001);
      }
      rafId = window.requestAnimationFrame(tick);
    };

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();

    if (reduceMotion) {
      draw(4.5);
    } else {
      startTime = performance.now();
      rafId = window.requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      observer.disconnect();
      gl.deleteVertexArray(vao);
      gl.deleteProgram(program);
    };
  }, []);

  return <canvas className="ocean-backdrop" ref={canvasRef} aria-hidden="true" />;
}
