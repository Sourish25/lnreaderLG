import { Skia, TextAlign, type SkImage } from 'react-native-skia';
import {
  adoptTexture,
  GPUBufferUsage,
  GPUShaderStage,
  GPUTextureUsage,
} from 'react-native-webgpu';
import { colorToRgbaTuple } from '@theme/folioDesignSystem';
import { getSharedWebGPUDevice } from '@theme/graphicsCapabilities';

const ATLAS_SIZE = 256;
const ATLAS_COLS = 4;
const CELL_SIZE = ATLAS_SIZE / ATLAS_COLS;
export const FOLIO_GLYPH_INSTANCE_COUNT = 84;

const FOLIO_GLYPHS = [
  'A',
  'F',
  'a',
  'e',
  'i',
  'o',
  '§',
  '¶',
  '—',
  '•',
  '∞',
  '†',
  '7',
  '9',
  'V',
  'L',
] as const;

const UNIFORM_BUFFER_SIZE = 64;

const FOLIO_WEBGPU_WGSL = `
struct Uniforms {
  resolution : vec2f,
  time       : f32,
  isDark     : f32,
  accent     : vec4f,
  ink        : vec4f,
  params     : vec4f,
};

@group(0) @binding(0) var<uniform> u: Uniforms;
@group(0) @binding(1) var glyphSampler: sampler;
@group(0) @binding(2) var glyphAtlas: texture_2d<f32>;

struct BackdropOut {
  @builtin(position) pos: vec4f,
  @location(0) uv: vec2f,
};

@vertex
fn vs_backdrop(@builtin(vertex_index) vid: u32) -> BackdropOut {
  var corners = array<vec2f, 3>(
    vec2f(-1.0, -1.0),
    vec2f(3.0, -1.0),
    vec2f(-1.0, 3.0),
  );
  let p = corners[vid];
  var out: BackdropOut;
  out.pos = vec4f(p, 0.0, 1.0);
  out.uv = vec2f(p.x * 0.5 + 0.5, 0.5 - p.y * 0.5);
  return out;
}

@fragment
fn fs_backdrop(in: BackdropOut) -> @location(0) vec4f {
  let res = max(u.resolution, vec2f(1.0, 1.0));
  let aspect = res.x / res.y;
  let origin = u.params.zw;
  let delta = (in.uv - origin) * vec2f(aspect, 1.0);
  let dist = length(delta);

  let pulse = clamp(u.params.x, 0.0, 1.0);
  let core = exp(-dist * dist * (4.6 - pulse * 1.4));
  let wave = sin(dist * 14.0 - u.time * 1.35) * 0.5 + 0.5;
  let ring = smoothstep(0.28, 0.0, abs(dist - 0.34 - wave * 0.03)) * (0.35 + pulse * 0.65);

  let tone = select(0.14, 0.22, u.isDark > 0.5);
  let alpha = clamp((core * 0.85 + ring * 0.32) * tone, 0.0, 0.36);
  let rgb = mix(u.ink.rgb, u.accent.rgb, 0.78);
  return vec4f(rgb * alpha, alpha);
}

struct GlyphOut {
  @builtin(position) pos: vec4f,
  @location(0) uv: vec2f,
  @location(1) alpha: f32,
  @location(2) mixFactor: f32,
};

fn hash11(p: f32) -> f32 {
  return fract(sin(p * 127.1 + 311.7) * 43758.5453123);
}

@vertex
fn vs_glyph(
  @builtin(vertex_index) vid: u32,
  @builtin(instance_index) iid: u32,
) -> GlyphOut {
  var quad = array<vec2f, 6>(
    vec2f(-0.5, -0.5),
    vec2f(0.5, -0.5),
    vec2f(-0.5, 0.5),
    vec2f(-0.5, 0.5),
    vec2f(0.5, -0.5),
    vec2f(0.5, 0.5),
  );
  var texQuad = array<vec2f, 6>(
    vec2f(0.0, 0.0),
    vec2f(1.0, 0.0),
    vec2f(0.0, 1.0),
    vec2f(0.0, 1.0),
    vec2f(1.0, 0.0),
    vec2f(1.0, 1.0),
  );

  let idx = f32(iid);
  let seedA = hash11(idx * 1.13 + 0.37);
  let seedB = hash11(idx * 2.41 + 4.19);
  let seedC = hash11(idx * 3.77 + 8.63);
  let seedD = hash11(idx * 5.09 + 1.91);

  let origin = u.params.zw;
  let speed = 0.22 + seedC * 0.42;
  let angle = seedA * 6.283185 + u.time * speed * select(-1.0, 1.0, seedD > 0.5);
  let radius = 0.14 + pow(seedB, 0.72) * 0.54;
  let pulse = clamp(u.params.x, 0.0, 1.0);
  let burst = radius + pulse * (0.04 + 0.06 * seedC);

  let aspect = max(u.resolution.x / max(u.resolution.y, 1.0), 0.5);
  let centerUv = vec2f(
    origin.x + cos(angle) * burst / max(aspect, 1.0) + sin(u.time * 0.3 + idx) * 0.015,
    origin.y + sin(angle) * burst * 0.86 + cos(u.time * 0.24 + idx * 0.5) * 0.015,
  );

  let glyphPx = mix(12.0, 26.0, seedC * seedD);
  let local = quad[vid] * glyphPx;
  let rot = sin(u.time * 0.45 + idx * 0.9) * 0.28 + (seedD - 0.5) * 0.45;
  let c = cos(rot);
  let s = sin(rot);
  let rotated = vec2f(local.x * c - local.y * s, local.x * s + local.y * c);

  let pxPos = centerUv * u.resolution + rotated;
  let ndc = vec2f(
    (pxPos.x / u.resolution.x) * 2.0 - 1.0,
    1.0 - (pxPos.y / u.resolution.y) * 2.0,
  );

  let cell = iid % 16u;
  let col = f32(cell % 4u);
  let row = f32(cell / 4u);
  let cellInset = mix(vec2f(0.08, 0.08), vec2f(0.92, 0.92), texQuad[vid]);
  let atlasUv = (vec2f(col, row) + cellInset) * 0.25;

  let edgeFade = smoothstep(0.0, 0.12, centerUv.x)
    * smoothstep(1.0, 0.88, centerUv.x)
    * smoothstep(0.0, 0.14, centerUv.y)
    * smoothstep(1.0, 0.86, centerUv.y);
  let baseVis = select(0.16, 0.24, u.isDark > 0.5) * u.params.y;
  let glyphAlpha = edgeFade * baseVis * (0.45 + 0.55 * seedB + pulse * 0.35);

  var out: GlyphOut;
  out.pos = vec4f(ndc, 0.0, 1.0);
  out.uv = atlasUv;
  out.alpha = glyphAlpha;
  out.mixFactor = clamp(0.35 + seedA * 0.65, 0.0, 1.0);
  return out;
}

@fragment
fn fs_glyph(in: GlyphOut) -> @location(0) vec4f {
  let sampleTex = textureSample(glyphAtlas, glyphSampler, in.uv);
  let inkMask = clamp(max(sampleTex.a, dot(sampleTex.rgb, vec3f(0.333))), 0.0, 1.0);
  let alpha = clamp(inkMask * in.alpha, 0.0, 0.45);
  let rgb = mix(u.ink.rgb, u.accent.rgb, in.mixFactor);
  return vec4f(rgb * alpha, alpha);
}
`;

export interface FolioWebGpuScene {
  readonly image: SkImage;
  readonly glyphCount: number;
  readonly atlasReady: boolean;
  renderFrame: (
    timeSeconds: number,
    pulse: number,
    focusX: number,
    focusY: number,
  ) => void;
  dispose: () => void;
}

let lastWebGpuError: string | null = null;

export function getFolioWebGpuFallbackReason(): string | null {
  return lastWebGpuError;
}

function disposeIfPossible(resource: unknown) {
  if (
    resource &&
    typeof (resource as { dispose?: unknown }).dispose === 'function'
  ) {
    (resource as { dispose: () => void }).dispose();
  }
}

function buildParagraphGlyphAtlas(): GPUTexture | null {
  if (
    !Skia.Surface?.MakeOffscreen ||
    !Skia.ParagraphBuilder?.Make ||
    !Skia.Image?.MakeGPUTextureFromImage
  ) {
    lastWebGpuError = 'missing-skia-offscreen-or-paragraph-api';
    return null;
  }

  let surface: ReturnType<typeof Skia.Surface.MakeOffscreen> | null = null;
  let snapshot: SkImage | null = null;

  try {
    surface = Skia.Surface.MakeOffscreen(ATLAS_SIZE, ATLAS_SIZE);
    if (!surface) {
      lastWebGpuError = 'MakeOffscreen-null';
      return null;
    }

    const canvas = surface.getCanvas();
    canvas.clear(Skia.Color('transparent'));

    for (let i = 0; i < FOLIO_GLYPHS.length; i++) {
      const col = i % ATLAS_COLS;
      const row = Math.floor(i / ATLAS_COLS);
      const builder = Skia.ParagraphBuilder.Make({
        textAlign: TextAlign.Center,
        textStyle: {
          color: Skia.Color('#FFFFFF'),
          fontSize: 34,
        },
      });
      builder.addText(FOLIO_GLYPHS[i]);
      const paragraph = builder.build();
      paragraph.layout(CELL_SIZE);
      const yOffset = Math.max(0, (CELL_SIZE - paragraph.getHeight()) * 0.5);
      paragraph.paint(canvas, col * CELL_SIZE, row * CELL_SIZE + yOffset);
      disposeIfPossible(paragraph);
      disposeIfPossible(builder);
    }

    surface.flush?.(true);
    snapshot = surface.makeImageSnapshot();
    const pointer = Skia.Image.MakeGPUTextureFromImage(snapshot);
    return adoptTexture(pointer);
  } catch (err) {
    lastWebGpuError =
      'atlas: ' + (err instanceof Error ? err.message : String(err));
    return null;
  } finally {
    disposeIfPossible(snapshot);
    disposeIfPossible(surface);
  }
}

export function createFolioWebGpuScene(
  width: number,
  height: number,
  accentColor: string,
  inkColor: string,
  isDark: boolean,
): FolioWebGpuScene | null {
  const device = getSharedWebGPUDevice();
  if (!device) {
    lastWebGpuError = 'no-shared-device';
    return null;
  }
  if (
    width <= 0 ||
    height <= 0 ||
    typeof GPUBufferUsage === 'undefined' ||
    typeof GPUTextureUsage === 'undefined' ||
    typeof GPUShaderStage === 'undefined'
  ) {
    lastWebGpuError = 'missing-webgpu-constants-or-size';
    return null;
  }

  lastWebGpuError = null;
  let targetTexture: GPUTexture | null = null;
  let atlasTexture: GPUTexture | null = null;
  let uniformBuffer: GPUBuffer | null = null;
  let outputImage: SkImage | null = null;

  try {
    atlasTexture = buildParagraphGlyphAtlas();
    if (!atlasTexture) {
      return null;
    }

    targetTexture = device.createTexture({
      size: [width, height],
      format: 'rgba8unorm',
      usage:
        GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.TEXTURE_BINDING,
    });

    outputImage = Skia.Image.MakeFromGPUTexture(targetTexture);

    uniformBuffer = device.createBuffer({
      size: UNIFORM_BUFFER_SIZE,
      usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
    });

    const shaderModule = device.createShaderModule({
      code: FOLIO_WEBGPU_WGSL,
    });

    const bindGroupLayout = device.createBindGroupLayout({
      entries: [
        {
          binding: 0,
          visibility: GPUShaderStage.VERTEX | GPUShaderStage.FRAGMENT,
          buffer: { type: 'uniform' },
        },
        {
          binding: 1,
          visibility: GPUShaderStage.FRAGMENT,
          sampler: { type: 'filtering' },
        },
        {
          binding: 2,
          visibility: GPUShaderStage.FRAGMENT,
          texture: { sampleType: 'float' },
        },
      ],
    });

    const pipelineLayout = device.createPipelineLayout({
      bindGroupLayouts: [bindGroupLayout],
    });

    const blendPremul: GPUBlendState = {
      color: {
        srcFactor: 'one',
        dstFactor: 'one-minus-src-alpha',
        operation: 'add',
      },
      alpha: {
        srcFactor: 'one',
        dstFactor: 'one-minus-src-alpha',
        operation: 'add',
      },
    };

    const backdropPipeline = device.createRenderPipeline({
      layout: pipelineLayout,
      vertex: {
        module: shaderModule,
        entryPoint: 'vs_backdrop',
      },
      fragment: {
        module: shaderModule,
        entryPoint: 'fs_backdrop',
        targets: [{ format: 'rgba8unorm', blend: blendPremul }],
      },
      primitive: { topology: 'triangle-list' },
    });

    const glyphPipeline = device.createRenderPipeline({
      layout: pipelineLayout,
      vertex: {
        module: shaderModule,
        entryPoint: 'vs_glyph',
      },
      fragment: {
        module: shaderModule,
        entryPoint: 'fs_glyph',
        targets: [{ format: 'rgba8unorm', blend: blendPremul }],
      },
      primitive: { topology: 'triangle-list' },
    });

    const sampler = device.createSampler({
      magFilter: 'linear',
      minFilter: 'linear',
      addressModeU: 'clamp-to-edge',
      addressModeV: 'clamp-to-edge',
    });

    const bindGroup = device.createBindGroup({
      layout: bindGroupLayout,
      entries: [
        { binding: 0, resource: { buffer: uniformBuffer } },
        { binding: 1, resource: sampler },
        { binding: 2, resource: atlasTexture.createView() },
      ],
    });

    const accentRgba = colorToRgbaTuple(accentColor, '#3B82F6');
    const inkRgba = colorToRgbaTuple(inkColor, isDark ? '#EAEAEA' : '#18181B');
    const uniformData = new Float32Array(16);
    uniformData[0] = width;
    uniformData[1] = height;
    uniformData[3] = isDark ? 1 : 0;
    uniformData[4] = accentRgba[0];
    uniformData[5] = accentRgba[1];
    uniformData[6] = accentRgba[2];
    uniformData[7] = accentRgba[3];
    uniformData[8] = inkRgba[0];
    uniformData[9] = inkRgba[1];
    uniformData[10] = inkRgba[2];
    uniformData[11] = inkRgba[3];
    uniformData[13] = 1;

    const targetView = targetTexture.createView();
    let disposed = false;

    const renderFrame = (
      timeSeconds: number,
      pulse: number,
      focusX: number,
      focusY: number,
    ) => {
      if (disposed || !uniformBuffer) {
        return;
      }

      try {
        uniformData[2] = timeSeconds;
        uniformData[12] = pulse;
        uniformData[14] = focusX;
        uniformData[15] = focusY;

        device.queue.writeBuffer(uniformBuffer, 0, uniformData);

        const encoder = device.createCommandEncoder();
        const pass = encoder.beginRenderPass({
          colorAttachments: [
            {
              view: targetView,
              clearValue: { r: 0, g: 0, b: 0, a: 0 },
              loadOp: 'clear',
              storeOp: 'store',
            },
          ],
        });

        pass.setBindGroup(0, bindGroup);
        pass.setPipeline(backdropPipeline);
        pass.draw(3, 1);

        pass.setPipeline(glyphPipeline);
        pass.draw(6, FOLIO_GLYPH_INSTANCE_COUNT);
        pass.end();

        device.queue.submit([encoder.finish()]);
      } catch {
        // Ignore transient device loss frames; unmount cleanup handles teardown.
      }
    };

    const dispose = () => {
      if (disposed) {
        return;
      }
      disposed = true;
      disposeIfPossible(outputImage);
      targetTexture?.destroy();
      atlasTexture?.destroy();
      uniformBuffer?.destroy();
    };

    return {
      image: outputImage,
      glyphCount: FOLIO_GLYPH_INSTANCE_COUNT,
      atlasReady: true,
      renderFrame,
      dispose,
    };
  } catch (err) {
    lastWebGpuError =
      'pipeline: ' + (err instanceof Error ? err.message : String(err));
    disposeIfPossible(outputImage);
    targetTexture?.destroy();
    atlasTexture?.destroy();
    uniformBuffer?.destroy();
    return null;
  }
}
