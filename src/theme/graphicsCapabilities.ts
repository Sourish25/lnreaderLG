import { Skia } from 'react-native-skia';
import { importDevice } from 'react-native-webgpu';

export interface GraphicsCapabilities {
  skiaAvailable: boolean;
  backend: string;
  featureLevel: 'core' | 'compatibility' | '';
  adapterName: string;
  webgpuInteropAvailable: boolean;
  error: string | null;
}

type SharedWebGPUDevice = ReturnType<typeof importDevice>;

let cachedDevice: SharedWebGPUDevice | null = null;
let cachedPointer: bigint | null = null;

/**
 * Returns the shared WebGPU device backed by Skia Graphite's Dawn instance,
 * refreshing the handle automatically if Skia replaced a lost GPU device.
 */
export function getSharedWebGPUDevice(): SharedWebGPUDevice | null {
  if (!Skia.gpu.isAvailable) {
    cachedDevice = null;
    cachedPointer = null;
    return null;
  }

  try {
    const pointer = Skia.getNativeDevice();
    if (!pointer) {
      return null;
    }

    if (cachedDevice && cachedPointer === pointer) {
      return cachedDevice;
    }

    cachedDevice = importDevice(pointer);
    cachedPointer = pointer;
    return cachedDevice;
  } catch {
    cachedDevice = null;
    cachedPointer = null;
    return null;
  }
}

export function getGraphicsCapabilities(): GraphicsCapabilities {
  const gpu = Skia.gpu;
  const device = getSharedWebGPUDevice();

  return {
    skiaAvailable: gpu.isAvailable,
    backend: gpu.backend,
    featureLevel: gpu.featureLevel,
    adapterName: gpu.device || gpu.description || gpu.vendor,
    webgpuInteropAvailable: device !== null,
    error: gpu.error,
  };
}

export function formatGraphicsEngineSummary(
  caps: GraphicsCapabilities = getGraphicsCapabilities(),
): string {
  if (!caps.skiaAvailable) {
    return caps.error
      ? `Skia Graphite unavailable (${caps.error})`
      : 'Skia Graphite unavailable';
  }

  const parts = [
    `Skia Graphite (${caps.backend || 'unknown'}${
      caps.featureLevel ? `/${caps.featureLevel}` : ''
    })`,
  ];

  if (caps.adapterName) {
    parts.push(caps.adapterName);
  }

  parts.push(
    caps.webgpuInteropAvailable ? 'WebGPU interop ready' : 'WebGPU unavailable',
  );

  return parts.join(' · ');
}
