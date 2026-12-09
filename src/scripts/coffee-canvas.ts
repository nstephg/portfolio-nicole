import { reducedMotion, registerRenderSingleFrame } from "./state";
import { resetCatTarget, updateCatTarget } from "./header-cat";
import { themeTransition, updateThemeUniform } from "./theme";

const focusAnchor = { x: 0.72, y: 0.52 };
const pointerTarget = { x: 0.72, y: 0.45 };
const pointerCurrent = { x: 0.72, y: 0.45 };

function initWebGLCoffee(canvas: HTMLCanvasElement): boolean {
  const gl =
    canvas.getContext("webgl", {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: "low-power",
    }) ||
    (canvas.getContext("experimental-webgl") as WebGLRenderingContext | null);

  if (!gl) return false;

  const vertexSrc = `
    attribute vec2 a_pos;
    void main() {
      gl_Position = vec4(a_pos, 0.0, 1.0);
    }
  `;

  const fragmentSrc = `
    #ifdef GL_FRAGMENT_PRECISION_HIGH
    precision highp float;
    #else
    precision mediump float;
    #endif

    uniform vec2 u_res;
    uniform float u_time;
    uniform vec2 u_mouse;
    uniform vec2 u_focus;
    uniform float u_theme;

    float hash(vec2 p) {
      p = fract(p * vec2(123.34, 456.21));
      p += dot(p, p + 45.32);
      return fract(p.x * p.y);
    }

    float noise(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);
      vec2 u = f * f * (3.0 - 2.0 * f);
      return mix(
        mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
        mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
        u.y
      );
    }

    float fbm(vec2 p) {
      float v = 0.0;
      float a = 0.52;
      mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
      for (int i = 0; i < 3; i++) {
        v += a * noise(p);
        p = rot * p * 2.02 + vec2(11.3, 7.1);
        a *= 0.5;
      }
      return v;
    }

    void main() {
      float minDim = max(min(u_res.x, u_res.y), 1.0);
      vec2 norm = u_res.xy / minDim;
      vec2 p = (gl_FragCoord.xy - 0.5 * u_res.xy) / minDim;

      vec2 focus = (u_focus - 0.5) * norm;
      vec2 mouse = (u_mouse - 0.5) * norm;
      float t = u_time * 0.14;

      vec2 dFocus = p - focus;
      float distF = length(dFocus);
      float swirl = exp(-distF * 1.45) * 0.55;
      float s = sin(swirl);
      float c = cos(swirl);
      vec2 warped = mat2(c, -s, s, c) * (p * 1.55);

      vec2 dMouse = p - mouse;
      warped += dMouse * exp(-dot(dMouse, dMouse) * 4.5) * 0.18;

      vec2 q = vec2(
        fbm(warped + vec2(t, -t * 0.6)),
        fbm(warped + vec2(-t * 0.5, t * 0.8) + vec2(3.2, 1.7))
      );

      float f = fbm(warped + 1.85 * q + vec2(t * 0.35, -t * 0.25));
      float ribbon = smoothstep(0.28, 0.86, f);
      float highlight = smoothstep(0.56, 0.94, f + q.x * 0.25);

      float pool = exp(-distF * 1.25) * 0.42;

      vec3 darkBase = vec3(0.043, 0.035, 0.031);
      vec3 darkRoast = vec3(0.22, 0.13, 0.085);
      vec3 darkCrema = vec3(0.56, 0.36, 0.22);
      vec3 darkCol = mix(darkBase, darkRoast, ribbon * 0.88 + pool * 0.45);
      darkCol = mix(darkCol, darkCrema, highlight * 0.46 + pool * 0.22);

      vec3 lightBase = vec3(0.965, 0.953, 0.937);
      vec3 lightFoam = vec3(0.845, 0.785, 0.720);
      vec3 lightCortado = vec3(0.640, 0.465, 0.340);
      vec3 lightCol = mix(lightBase, lightFoam, clamp(ribbon * 0.95 + pool * 0.42, 0.0, 1.0));
      lightCol = mix(lightCol, lightCortado, clamp(highlight * 0.58 + pool * 0.28, 0.0, 1.0));

      vec3 color = mix(darkCol, lightCol, u_theme);

      float vig = smoothstep(1.38, 0.32, length(p));
      color = mix(mix(darkBase, lightBase, u_theme), color, 0.55 + 0.45 * vig);

      color += (hash(gl_FragCoord.xy) - 0.5) * 0.008;

      gl_FragColor = vec4(color, 1.0);
    }
  `;

  function compile(type: number, source: string): WebGLShader | null {
    const shader = gl!.createShader(type);
    if (!shader) return null;
    gl!.shaderSource(shader, source);
    gl!.compileShader(shader);
    if (!gl!.getShaderParameter(shader, gl!.COMPILE_STATUS)) {
      gl!.deleteShader(shader);
      return null;
    }
    return shader;
  }

  const vs = compile(gl.VERTEX_SHADER, vertexSrc);
  const fs = compile(gl.FRAGMENT_SHADER, fragmentSrc);
  if (!vs || !fs) return false;

  const program = gl.createProgram();
  if (!program) return false;
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return false;

  gl.useProgram(program);

  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
    gl.STATIC_DRAW
  );

  const posLoc = gl.getAttribLocation(program, "a_pos");
  gl.enableVertexAttribArray(posLoc);
  gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

  const uRes = gl.getUniformLocation(program, "u_res");
  const uTime = gl.getUniformLocation(program, "u_time");
  const uMouse = gl.getUniformLocation(program, "u_mouse");
  const uFocus = gl.getUniformLocation(program, "u_focus");
  const uTheme = gl.getUniformLocation(program, "u_theme");

  function resize(): void {
    const scale = 0.5;
    const w = Math.max(1, Math.floor(window.innerWidth * scale));
    const h = Math.max(1, Math.floor(window.innerHeight * scale));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      gl!.viewport(0, 0, w, h);
    }
  }

  resize();
  window.addEventListener("resize", resize, { passive: true });

  const start = performance.now();
  let rafId: number | null = null;

  function draw(now: number): void {
    pointerCurrent.x += (pointerTarget.x - pointerCurrent.x) * 0.06;
    pointerCurrent.y += (pointerTarget.y - pointerCurrent.y) * 0.06;

    const themeVal = updateThemeUniform(now);
    const elapsedSec = reducedMotion.matches ? 4.2 : (now - start) * 0.001;

    gl!.uniform2f(uRes, canvas.width, canvas.height);
    gl!.uniform1f(uTime, elapsedSec);
    gl!.uniform2f(uMouse, pointerCurrent.x, pointerCurrent.y);
    gl!.uniform2f(uFocus, focusAnchor.x, focusAnchor.y);
    gl!.uniform1f(uTheme, themeVal);
    gl!.drawArrays(gl!.TRIANGLES, 0, 6);
  }

  registerRenderSingleFrame(() => draw(performance.now()));

  function loop(now: number): void {
    if (document.hidden) {
      rafId = null;
      return;
    }
    draw(now);
    if (!reducedMotion.matches || themeTransition.active) {
      rafId = requestAnimationFrame(loop);
    } else {
      rafId = null;
    }
  }

  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && rafId === null && !reducedMotion.matches) {
      rafId = requestAnimationFrame(loop);
    }
  });

  if (reducedMotion.matches) {
    draw(performance.now());
  } else {
    rafId = requestAnimationFrame(loop);
  }

  return true;
}

function initCanvas2DFallback(canvas: HTMLCanvasElement): void {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const start = performance.now();
  let rafId: number | null = null;

  const drawFallback = (now = performance.now()) => {
    const w = (canvas.width = Math.max(1, Math.floor(window.innerWidth * 0.5)));
    const h = (canvas.height = Math.max(1, Math.floor(window.innerHeight * 0.5)));
    const isLight = document.documentElement.getAttribute("data-theme") === "light";
    const t = reducedMotion.matches ? 0 : (now - start) * 0.00045;
    const cx = w * (focusAnchor.x + Math.sin(t) * 0.06);
    const cy = h * (1 - focusAnchor.y + Math.cos(t * 0.8) * 0.05);

    ctx.fillStyle = isLight ? "#f6f4f1" : "#0b0908";
    ctx.fillRect(0, 0, w, h);

    const grad = ctx.createRadialGradient(cx, cy, w * 0.04, cx, cy, Math.max(w, h) * 0.65);
    if (isLight) {
      grad.addColorStop(0, "rgba(163, 119, 87, 0.48)");
      grad.addColorStop(0.5, "rgba(215, 200, 184, 0.36)");
      grad.addColorStop(1, "rgba(246, 243, 239, 0)");
    } else {
      grad.addColorStop(0, "rgba(155, 96, 56, 0.34)");
      grad.addColorStop(0.5, "rgba(74, 44, 29, 0.2)");
      grad.addColorStop(1, "rgba(11, 9, 8, 0)");
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  };

  const loop = (now: number) => {
    if (document.hidden || reducedMotion.matches) {
      rafId = null;
      return;
    }
    drawFallback(now);
    rafId = requestAnimationFrame(loop);
  };

  registerRenderSingleFrame(() => drawFallback(performance.now()));
  drawFallback();
  if (!reducedMotion.matches) {
    rafId = requestAnimationFrame(loop);
  }
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && rafId === null && !reducedMotion.matches) {
      rafId = requestAnimationFrame(loop);
    }
  });
  window.addEventListener("resize", () => drawFallback(performance.now()), { passive: true });
}

export function initCoffeeCanvas(): void {
  const canvas = document.querySelector<HTMLCanvasElement>("[data-coffee-canvas]");
  if (!canvas) return;

  const updatePointer = (clientX: number, clientY: number) => {
    if (reducedMotion.matches) return;
    const vw = window.innerWidth || 1;
    const vh = window.innerHeight || 1;
    pointerTarget.x = clientX / vw;
    pointerTarget.y = 1.0 - clientY / vh;
    updateCatTarget(clientX, clientY);
  };

  window.addEventListener(
    "pointermove",
    (e) => updatePointer(e.clientX, e.clientY),
    { passive: true }
  );

  window.addEventListener(
    "touchmove",
    (e) => {
      const touch = e.touches[0];
      if (touch) updatePointer(touch.clientX, touch.clientY);
    },
    { passive: true }
  );

  document.addEventListener("pointerleave", () => {
    resetCatTarget();
  });

  try {
    if (!initWebGLCoffee(canvas)) {
      initCanvas2DFallback(canvas);
    }
  } catch {
    initCanvas2DFallback(canvas);
  }
}
