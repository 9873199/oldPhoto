export interface ImageState {
  originalImageData: ImageData | null;
  currentImageData: ImageData | null;
  originalWidth: number;
  originalHeight: number;
  displayWidth: number;
  displayHeight: number;
  scale: number;
  offsetX: number;
  offsetY: number;
}

export interface HistoryStep {
  id: string;
  name: string;
  imageData: ImageData;
  timestamp: number;
}

export interface FilterParams {
  denoise: {
    intensity: 'low' | 'medium' | 'high';
    kernelSize: 3 | 5;
  };
  sharpen: {
    intensity: number;
  };
  contrast: {
    intensity: number;
  };
  vintage: {
    intensity: number;
  };
  brightness: {
    value: number;
  };
  saturation: {
    value: number;
  };
  hue: {
    value: number;
  };
}

export interface CloneStampState {
  isActive: boolean;
  brushSize: number;
  sourceX: number;
  sourceY: number;
  isSourceSelected: boolean;
  isPainting: boolean;
}

export interface WorkerMessage {
  type: 'denoise' | 'sharpen' | 'contrast' | 'vintage' | 'brightness' | 'saturation' | 'hue' | 'cloneStamp';
  imageData: ImageData;
  params: any;
}

export interface WorkerResponse {
  type: string;
  imageData: ImageData;
  progress?: number;
  error?: string;
}
