import { useEffect, useRef, useState } from "react";

export type OpeningTheme = "light" | "dark";

export const OPENING_CHART_ASSETS: Record<OpeningTheme, string> = {
  light: `${import.meta.env.BASE_URL}images/opening-chart-light.webp`,
  dark: `${import.meta.env.BASE_URL}images/opening-chart-dark.webp`,
};

const VERTEX_SHADER = `#version 300 es
void main() {
  vec2 point = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(point * 2.0 - 1.0, 0.0, 1.0);
}`;

const FIELD_FRAGMENT_SHADER = `#version 300 es
precision highp float;
precision highp int;

uniform vec2 u_res;
uniform vec2 u_seed;
uniform float u_unit;

out vec4 out_color;

uint pcg(uint value) {
  uint state = value * 747796405u + 2891336453u;
  uint word = ((state >> ((state >> 28u) + 4u)) ^ state) * 277803737u;
  return (word >> 22u) ^ word;
}

float hash2(vec2 cell) {
  uvec2 v = uvec2(ivec2(cell) + 65536);
  return float(pcg(v.x + pcg(v.y))) / 4294967295.0;
}

float valueNoise(vec2 p) {
  p += u_seed;
  vec2 cell = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash2(cell);
  float b = hash2(cell + vec2(1.0, 0.0));
  float c = hash2(cell + vec2(0.0, 1.0));
  float d = hash2(cell + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

float fbm(vec2 p, int octaves) {
  float total = 0.0;
  float amp = 0.5;
  float norm = 0.0;
  for (int i = 0; i < 5; i++) {
    if (i >= octaves) break;
    total += amp * valueNoise(p);
    norm += amp;
    p = mat2(1.6, 1.2, -1.2, 1.6) * p + 17.3;
    amp *= 0.5;
  }
  return total / norm;
}

void main() {
  vec2 point = (gl_FragCoord.xy - 0.5 * u_res) / u_unit;
  float wx = fbm(point * 1.85 + vec2(5.2, 11.4), 4);
  float wy = fbm(point * 1.85 + vec2(41.7, 23.9), 4);
  float mid = fbm(point * 5.0 + vec2(19.3, 7.1), 3);
  float fine = fbm(point * 13.8 + vec2(73.1, 31.8), 3);
  out_color = vec4(wx, wy, mid, fine);
}`;

const MASK_FRAGMENT_SHADER = `#version 300 es
precision highp float;

uniform vec2 u_res;
uniform float u_unit;
uniform sampler2D u_field;
uniform vec4 u_stains[10];

out vec4 out_color;

void main() {
  vec2 uv = gl_FragCoord.xy / u_res;
  vec2 point = (gl_FragCoord.xy - 0.5 * u_res) / u_unit;
  vec4 field = texture(u_field, uv);

  vec2 warped = point + (field.rg - 0.5) * 0.28;
  float reached = 0.998;

  for (int i = 0; i < 10; i++) {
    vec4 stain = u_stains[i];
    vec2 delta = warped - stain.xy;
    float dist = length(delta);
    float ragged =
      (field.b - 0.5) * (0.165 + 0.036 / max(stain.z, 0.14)) +
      (field.a - 0.5) * 0.082;
    float radius = dist / stain.z + ragged * (0.5 + dist * 0.8);
    if (radius < 1.0) {
      float t =
        stain.w +
        (1.0 - stain.w) * (1.0 - pow(max(0.0, 1.0 - radius), 0.52));
      reached = min(reached, clamp(t, 0.0, 0.995));
    }
  }

  float scaled = clamp(reached, 0.0, 1.0) * 255.0;
  float hi = floor(scaled);
  float lo = fract(scaled);
  out_color = vec4(hi / 255.0, lo, 0.0, 1.0);
}`;

const WASH_FRAGMENT_SHADER = `#version 300 es
precision highp float;
precision highp int;

uniform vec2 u_res;
uniform float u_unit;
uniform vec2 u_cover;
uniform vec2 u_seed;
uniform float u_progress;
uniform float u_amp;
uniform float u_time;
uniform float u_dark;
uniform sampler2D u_chart;
uniform sampler2D u_field;
uniform sampler2D u_mask;

out vec4 out_color;

uint pcg(uint value) {
  uint state = value * 747796405u + 2891336453u;
  uint word = ((state >> ((state >> 28u) + 4u)) ^ state) * 277803737u;
  return (word >> 22u) ^ word;
}

float hash3(vec3 cell) {
  uvec3 v = uvec3(ivec3(cell) + 65536);
  return float(pcg(v.x + pcg(v.y + pcg(v.z)))) / 4294967295.0;
}

float vn3(vec3 p) {
  p.xy += u_seed * 0.37;
  vec3 i = floor(p);
  vec3 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);

  float n000 = hash3(i + vec3(0.0, 0.0, 0.0));
  float n100 = hash3(i + vec3(1.0, 0.0, 0.0));
  float n010 = hash3(i + vec3(0.0, 1.0, 0.0));
  float n110 = hash3(i + vec3(1.0, 1.0, 0.0));
  float n001 = hash3(i + vec3(0.0, 0.0, 1.0));
  float n101 = hash3(i + vec3(1.0, 0.0, 1.0));
  float n011 = hash3(i + vec3(0.0, 1.0, 1.0));
  float n111 = hash3(i + vec3(1.0, 1.0, 1.0));

  float nx00 = mix(n000, n100, f.x);
  float nx10 = mix(n010, n110, f.x);
  float nx01 = mix(n001, n101, f.x);
  float nx11 = mix(n011, n111, f.x);
  float nxy0 = mix(nx00, nx10, f.y);
  float nxy1 = mix(nx01, nx11, f.y);
  return mix(nxy0, nxy1, f.z);
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_res;
  vec2 point = (gl_FragCoord.xy - 0.5 * u_res) / u_unit;
  vec4 maskSample = texture(u_mask, uv);
  float reached = maskSample.r + maskSample.g / 255.0;

  float feather = 0.008 + 0.013 * (1.0 - u_progress);
  float inside = 1.0 - smoothstep(u_progress - feather, u_progress + feather, reached);
  if (inside <= 0.001) {
    out_color = vec4(0.0);
    return;
  }

  vec4 field = texture(u_field, uv);
  float age = max(u_progress - reached, 0.0);
  float wetness = exp(-age / 0.22);

  vec2 swirl = vec2(0.0);
  if (u_amp > 0.0001) {
    vec3 p1 = vec3(point * 2.35, u_time * 0.52);
    vec3 p2 = vec3(point * 5.6, u_time * 0.84);
    vec2 broad = vec2(
      vn3(p1) - 0.5,
      vn3(p1 + vec3(19.7, 37.3, 11.1)) - 0.5
    );
    vec2 eddy = vec2(
      vn3(p2 + vec3(43.1, 12.6, 5.4)) - 0.5,
      vn3(p2 + vec3(89.4, 27.2, 16.8)) - 0.5
    );
    float localAmp = u_amp * mix(0.42, 1.48, wetness);
    swirl = (broad * 0.70 + eddy * 0.30) * localAmp;
  }

  vec2 chartUv = clamp((uv - 0.5) * u_cover + 0.5 + swirl, 0.002, 0.998);
  vec4 chart = texture(u_chart, chartUv);
  vec3 pigment = chart.rgb;

  float dryFade = 1.0 - smoothstep(0.90, 1.0, u_progress);
  float front = exp(-age / 0.042) * dryFade;
  float rim = exp(-age / 0.015) * dryFade;
  float sheenBand = exp(-pow((age - 0.022) / 0.018, 2.0)) * dryFade;
  float tooth = (field.a - 0.5) * 0.11;

  if (u_dark < 0.5) {
    // Rich Prussian-sepia backrun pooling along the advancing wet lip + warm sunlit water sheen.
    float luma = dot(pigment, vec3(0.299, 0.587, 0.114));
    vec3 wetPool = vec3(0.22, 0.36, 0.44);
    pigment = mix(pigment, pigment * (0.58 + 0.42 * wetPool), (0.34 * rim + 0.14 * front));
    // Boost chromatic richness slightly while paint is freshly wet.
    vec3 satColor = mix(vec3(luma), pigment, 1.0 + 0.22 * front);
    pigment = satColor * (1.0 - tooth * front * 0.9);
    // Subtle sunlit wet-paper specular glint trailing just inside the wet edge.
    pigment += vec3(0.98, 0.93, 0.80) * (0.075 * sheenBand * (0.4 + 0.6 * field.b));
  } else {
    // Rich nocturnal lift + deep indigo wet edge + luminous turquoise & antique-gold shimmer along the advancing front.
    float luma = dot(pigment, vec3(0.299, 0.587, 0.114));
    pigment = mix(vec3(luma), pigment, 1.14) * 1.08;
    pigment *= 1.0 - (0.32 * rim + tooth * front * 0.9);
    vec3 seaMist = vec3(0.32, 0.64, 0.74);
    vec3 goldGlint = vec3(0.84, 0.69, 0.40);
    float wake = front * smoothstep(0.0, 0.026, age);
    pigment += seaMist * (0.18 * wake) + goldGlint * (0.11 * sheenBand * (0.45 + 0.55 * field.b));
  }

  float edgeAlpha = clamp(
    inside + (field.a - 0.5) * 0.22 * (1.0 - inside) * inside * 4.0,
    0.0,
    1.0
  );
  out_color = vec4(pigment, chart.a * edgeAlpha);
}`;

interface AtlasWashProps {
  theme: OpeningTheme;
  startDelayMs?: number;
  durationMs?: number;
  onStart?: () => void;
  onComplete?: () => void;
}

// 10-stain dramatic sweeping cascade: opens around the center, rushes across both oceans and compasses, finishes cleanly at the corners.
const BASE_STAINS = [
  [0.0, 0.02, 0.58, 0.0],
  [-0.32, 0.14, 0.48, 0.05],
  [0.34, -0.1, 0.48, 0.09],
  [-0.58, -0.34, 0.42, 0.16],
  [0.54, 0.34, 0.42, 0.2],
  [0.08, -0.44, 0.38, 0.26],
  [-0.14, 0.48, 0.38, 0.3],
  [-0.74, 0.46, 0.36, 0.36],
  [0.74, -0.46, 0.36, 0.4],
  [0.0, 0.0, 1.42, 0.46],
] as const;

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

function createProgram(
  gl: WebGL2RenderingContext,
  vertexSrc: string,
  fragmentSrc: string,
): WebGLProgram | null {
  const vertex = compileShader(gl, gl.VERTEX_SHADER, vertexSrc);
  const fragment = compileShader(gl, gl.FRAGMENT_SHADER, fragmentSrc);
  if (!vertex || !fragment) {
    if (vertex) gl.deleteShader(vertex);
    if (fragment) gl.deleteShader(fragment);
    return null;
  }
  const program = gl.createProgram();
  if (!program) return null;
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }
  return program;
}

function createDataTexture(
  gl: WebGL2RenderingContext,
  filter: number,
): WebGLTexture | null {
  const texture = gl.createTexture();
  if (!texture) return null;
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return texture;
}

export function AtlasWash({
  theme,
  startDelayMs = 620,
  durationMs = 3150,
  onStart,
  onComplete,
}: AtlasWashProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [fallbackActive, setFallbackActive] = useState(false);
  const [fallbackLoaded, setFallbackLoaded] = useState(false);

  const onStartRef = useRef(onStart);
  const onCompleteRef = useRef(onComplete);
  onStartRef.current = onStart;
  onCompleteRef.current = onComplete;

  const assetUrl = OPENING_CHART_ASSETS[theme];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const gl = canvas.getContext("webgl2", {
      alpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: "high-performance",
      premultipliedAlpha: false,
    });

    if (!gl) {
      setFallbackActive(true);
      return;
    }

    const fieldProgram = createProgram(gl, VERTEX_SHADER, FIELD_FRAGMENT_SHADER);
    const maskProgram = createProgram(gl, VERTEX_SHADER, MASK_FRAGMENT_SHADER);
    const washProgram = createProgram(gl, VERTEX_SHADER, WASH_FRAGMENT_SHADER);
    const vao = gl.createVertexArray();
    const chartTex = createDataTexture(gl, gl.LINEAR);
    const fieldTex = createDataTexture(gl, gl.LINEAR);
    const maskTex = createDataTexture(gl, gl.NEAREST);
    const fieldFbo = gl.createFramebuffer();
    const maskFbo = gl.createFramebuffer();

    if (
      !fieldProgram ||
      !maskProgram ||
      !washProgram ||
      !vao ||
      !chartTex ||
      !fieldTex ||
      !maskTex ||
      !fieldFbo ||
      !maskFbo
    ) {
      setFallbackActive(true);
      return;
    }

    gl.bindVertexArray(vao);

    const seedX = theme === "dark" ? 241.3 : 118.7;
    const seedY = theme === "dark" ? 419.8 : 284.5;

    const fieldLoc = {
      res: gl.getUniformLocation(fieldProgram, "u_res"),
      seed: gl.getUniformLocation(fieldProgram, "u_seed"),
      unit: gl.getUniformLocation(fieldProgram, "u_unit"),
    };
    const maskLoc = {
      res: gl.getUniformLocation(maskProgram, "u_res"),
      unit: gl.getUniformLocation(maskProgram, "u_unit"),
      field: gl.getUniformLocation(maskProgram, "u_field"),
      stains: gl.getUniformLocation(maskProgram, "u_stains[0]"),
    };
    const washLoc = {
      res: gl.getUniformLocation(washProgram, "u_res"),
      unit: gl.getUniformLocation(washProgram, "u_unit"),
      cover: gl.getUniformLocation(washProgram, "u_cover"),
      seed: gl.getUniformLocation(washProgram, "u_seed"),
      progress: gl.getUniformLocation(washProgram, "u_progress"),
      amp: gl.getUniformLocation(washProgram, "u_amp"),
      time: gl.getUniformLocation(washProgram, "u_time"),
      dark: gl.getUniformLocation(washProgram, "u_dark"),
      chart: gl.getUniformLocation(washProgram, "u_chart"),
      field: gl.getUniformLocation(washProgram, "u_field"),
      mask: gl.getUniformLocation(washProgram, "u_mask"),
    };

    let width = 0;
    let height = 0;
    let imgWidth = 1376;
    let imgHeight = 768;
    let imageReady = false;
    let disposed = false;
    let animationFrame = 0;
    let mountedAt = performance.now();
    let washStartedAt = 0;
    let startedNotified = false;
    let completedNotified = false;

    const bakeFieldAndMask = () => {
      if (width <= 0 || height <= 0) return;

      const fieldW = Math.max(128, Math.min(width, 960));
      const fieldH = Math.max(128, Math.round((fieldW * height) / width));
      const fieldUnit = 0.5 * Math.sqrt(fieldW * fieldH);
      const maskUnit = 0.5 * Math.sqrt(width * height);

      gl.disable(gl.BLEND);

      // Pass 1: Pre-bake 4-channel FBM noise field.
      gl.bindTexture(gl.TEXTURE_2D, fieldTex);
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA8,
        fieldW,
        fieldH,
        0,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        null,
      );
      gl.bindFramebuffer(gl.FRAMEBUFFER, fieldFbo);
      gl.framebufferTexture2D(
        gl.FRAMEBUFFER,
        gl.COLOR_ATTACHMENT0,
        gl.TEXTURE_2D,
        fieldTex,
        0,
      );
      if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
        setFallbackActive(true);
        return;
      }
      gl.viewport(0, 0, fieldW, fieldH);
      gl.useProgram(fieldProgram);
      gl.uniform2f(fieldLoc.res, fieldW, fieldH);
      gl.uniform2f(fieldLoc.seed, seedX, seedY);
      gl.uniform1f(fieldLoc.unit, fieldUnit);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      // Pass 2: Pre-bake 16-bit arrival-time mask (RG channels in RGBA8) across 10 cascading stains.
      gl.bindTexture(gl.TEXTURE_2D, maskTex);
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA8,
        width,
        height,
        0,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        null,
      );
      gl.bindFramebuffer(gl.FRAMEBUFFER, maskFbo);
      gl.framebufferTexture2D(
        gl.FRAMEBUFFER,
        gl.COLOR_ATTACHMENT0,
        gl.TEXTURE_2D,
        maskTex,
        0,
      );
      if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
        setFallbackActive(true);
        return;
      }
      gl.viewport(0, 0, width, height);
      gl.useProgram(maskProgram);
      gl.uniform2f(maskLoc.res, width, height);
      gl.uniform1f(maskLoc.unit, maskUnit);

      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, fieldTex);
      gl.uniform1i(maskLoc.field, 1);

      const halfW = width / 2 / maskUnit;
      const halfH = height / 2 / maskUnit;
      const diagonal = Math.hypot(halfW, halfH);
      const scaledStains = new Float32Array(BASE_STAINS.length * 4);
      for (let i = 0; i < BASE_STAINS.length; i += 1) {
        const [cx, cy, rad, start] = BASE_STAINS[i];
        scaledStains[i * 4] = cx * halfW;
        scaledStains[i * 4 + 1] = cy * halfH;
        scaledStains[i * 4 + 2] = rad * diagonal;
        scaledStains[i * 4 + 3] = start;
      }
      gl.uniform4fv(maskLoc.stains, scaledStains);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, width, height);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    };

    const drawFrame = (progress: number, swirlAmp: number, timeSec: number) => {
      if (!imageReady || width <= 0 || height <= 0) return;

      const viewAspect = width / height;
      const imgAspect = imgWidth / imgHeight;
      const coverX = viewAspect < imgAspect ? viewAspect / imgAspect : 1.0;
      const coverY = viewAspect > imgAspect ? imgAspect / viewAspect : 1.0;
      const unit = 0.5 * Math.sqrt(width * height);

      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, width, height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);

      gl.useProgram(washProgram);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, chartTex);
      gl.uniform1i(washLoc.chart, 0);

      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, fieldTex);
      gl.uniform1i(washLoc.field, 1);

      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D, maskTex);
      gl.uniform1i(washLoc.mask, 2);

      gl.uniform2f(washLoc.res, width, height);
      gl.uniform1f(washLoc.unit, unit);
      gl.uniform2f(washLoc.cover, coverX, coverY);
      gl.uniform2f(washLoc.seed, seedX, seedY);
      gl.uniform1f(washLoc.progress, progress);
      gl.uniform1f(washLoc.amp, swirlAmp);
      gl.uniform1f(washLoc.time, timeSec);
      gl.uniform1f(washLoc.dark, theme === "dark" ? 1.0 : 0.0);

      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      const nextW = Math.max(1, Math.round(rect.width * dpr));
      const nextH = Math.max(1, Math.round(rect.height * dpr));
      if (nextW === width && nextH === height) return;
      width = nextW;
      height = nextH;
      canvas.width = width;
      canvas.height = height;
      bakeFieldAndMask();
      if (completedNotified && imageReady) {
        drawFrame(1.0, 0.0, 0.0);
      }
    };

    const tick = (now: number) => {
      if (disposed) return;

      if (!imageReady) {
        animationFrame = window.requestAnimationFrame(tick);
        return;
      }

      if (reduceMotion) {
        if (!startedNotified) {
          startedNotified = true;
          onStartRef.current?.();
        }
        drawFrame(1.0, 0.0, 0.0);
        if (!completedNotified) {
          completedNotified = true;
          onCompleteRef.current?.();
        }
        return;
      }

      const waitElapsed = now - mountedAt;
      if (waitElapsed < startDelayMs) {
        animationFrame = window.requestAnimationFrame(tick);
        return;
      }

      if (!washStartedAt) {
        washStartedAt = now;
      }
      if (!startedNotified) {
        startedNotified = true;
        onStartRef.current?.();
      }

      const elapsed = now - washStartedAt;
      const settleExtraMs = 520;
      const rawP = Math.min(1, elapsed / durationMs);
      // Fast dramatic initial bloom that eases gently into drying stillness.
      const easedP = 1 - Math.pow(1 - rawP, 2.25);

      const dryRatio = Math.min(1, elapsed / (durationMs + settleExtraMs));
      const swirlAmp = 0.064 * Math.pow(Math.max(0, 1 - dryRatio), 1.55);

      drawFrame(easedP, swirlAmp, elapsed * 0.001);

      if (dryRatio < 1) {
        animationFrame = window.requestAnimationFrame(tick);
      } else {
        drawFrame(1.0, 0.0, elapsed * 0.001);
        if (!completedNotified) {
          completedNotified = true;
          onCompleteRef.current?.();
        }
      }
    };

    const image = new Image();
    image.decoding = "async";
    image.src = assetUrl;
    image.onload = () => {
      if (disposed) return;
      imgWidth = image.naturalWidth || 1376;
      imgHeight = image.naturalHeight || 768;
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, chartTex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        image,
      );
      imageReady = true;
    };
    image.onerror = () => {
      if (!disposed) setFallbackActive(true);
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    resize();
    mountedAt = performance.now();
    animationFrame = window.requestAnimationFrame(tick);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(animationFrame);
      resizeObserver.disconnect();
      gl.deleteFramebuffer(fieldFbo);
      gl.deleteFramebuffer(maskFbo);
      gl.deleteTexture(chartTex);
      gl.deleteTexture(fieldTex);
      gl.deleteTexture(maskTex);
      gl.deleteVertexArray(vao);
      gl.deleteProgram(fieldProgram);
      gl.deleteProgram(maskProgram);
      gl.deleteProgram(washProgram);
    };
  }, [assetUrl, durationMs, startDelayMs, theme]);

  useEffect(() => {
    if (!fallbackActive) return;
    const startTimer = window.setTimeout(() => {
      onStartRef.current?.();
    }, startDelayMs);
    const doneTimer = window.setTimeout(() => {
      onCompleteRef.current?.();
    }, startDelayMs + durationMs);
    return () => {
      window.clearTimeout(startTimer);
      window.clearTimeout(doneTimer);
    };
  }, [durationMs, fallbackActive, startDelayMs]);

  return (
    <div
      className={`opening-wash${fallbackActive ? " is-fallback" : ""}`}
      aria-hidden="true"
    >
      {fallbackActive ? (
        <img
          className={`opening-wash__fallback-img${
            fallbackLoaded ? " is-loaded" : ""
          }`}
          src={assetUrl}
          alt=""
          onLoad={() => setFallbackLoaded(true)}
        />
      ) : (
        <canvas className="opening-wash__canvas" ref={canvasRef} />
      )}
    </div>
  );
}
