import { 
  medianFilter, 
  sharpen, 
  contrastStretch, 
  vintageTone, 
  brightnessAdjust, 
  saturationAdjust, 
  hueAdjust,
  cloneStamp
} from '../utils/imageFilters';

interface WorkerMessage {
  type: 'denoise' | 'sharpen' | 'contrast' | 'vintage' | 'brightness' | 'saturation' | 'hue' | 'cloneStamp';
  imageData: ImageData;
  params: any;
}

interface WorkerResponse {
  type: string;
  imageData?: ImageData;
  progress?: number;
  error?: string;
}

self.onmessage = function(e: MessageEvent<WorkerMessage>) {
  const { type, imageData, params } = e.data;
  
  try {
    let result: ImageData;
    
    switch (type) {
      case 'denoise':
        const kernelSize = params.intensity === 'low' ? 3 : params.intensity === 'high' ? 5 : 3;
        result = medianFilter(imageData, kernelSize);
        break;
        
      case 'sharpen':
        result = sharpen(imageData, params.intensity);
        break;
        
      case 'contrast':
        result = contrastStretch(imageData, params.intensity);
        break;
        
      case 'vintage':
        result = vintageTone(imageData, params.intensity);
        break;
        
      case 'brightness':
        result = brightnessAdjust(imageData, params.value);
        break;
        
      case 'saturation':
        result = saturationAdjust(imageData, params.value);
        break;
        
      case 'hue':
        result = hueAdjust(imageData, params.value);
        break;
        
      case 'cloneStamp':
        result = cloneStamp(
          imageData,
          params.targetX,
          params.targetY,
          params.sourceX,
          params.sourceY,
          params.brushSize
        );
        break;
        
      default:
        throw new Error(`Unknown filter type: ${type}`);
    }
    
    self.postMessage({
      type,
      imageData: result
    } as WorkerResponse);
    
  } catch (error) {
    self.postMessage({
      type,
      error: error instanceof Error ? error.message : 'Unknown error'
    } as WorkerResponse);
  }
};
