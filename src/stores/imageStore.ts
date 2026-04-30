import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import type { ImageState, HistoryStep, FilterParams, CloneStampState } from '../types';

export const useImageStore = defineStore('image', () => {
  const imageState = ref<ImageState>({
    originalImageData: null,
    currentImageData: null,
    originalWidth: 0,
    originalHeight: 0,
    displayWidth: 0,
    displayHeight: 0,
    scale: 1,
    offsetX: 0,
    offsetY: 0,
  });

  const history = ref<HistoryStep[]>([]);
  const historyIndex = ref(-1);
  const maxHistorySteps = 5;

  const filterParams = ref<FilterParams>({
    denoise: { intensity: 'medium', kernelSize: 3 },
    sharpen: { intensity: 50 },
    contrast: { intensity: 50 },
    vintage: { intensity: 50 },
    brightness: { value: 0 },
    saturation: { value: 0 },
    hue: { value: 0 },
  });

  const cloneStamp = ref<CloneStampState>({
    isActive: false,
    brushSize: 20,
    sourceX: 0,
    sourceY: 0,
    isSourceSelected: false,
    isPainting: false,
  });

  const isProcessing = ref(false);
  const processingProgress = ref(0);
  const showComparison = ref(false);
  const comparisonPosition = ref(50);

  const hasImage = computed(() => imageState.value.currentImageData !== null);
  const canUndo = computed(() => historyIndex.value > 0);
  const canRedo = computed(() => historyIndex.value < history.value.length - 1);

  function setImage(imageData: ImageData, width: number, height: number) {
    const maxWidth = 800;
    const ratio = width / height;
    
    let displayWidth = width;
    let displayHeight = height;
    
    if (width > maxWidth) {
      displayWidth = maxWidth;
      displayHeight = maxWidth / ratio;
    }

    imageState.value = {
      originalImageData: new ImageData(
        new Uint8ClampedArray(imageData.data),
        imageData.width,
        imageData.height
      ),
      currentImageData: new ImageData(
        new Uint8ClampedArray(imageData.data),
        imageData.width,
        imageData.height
      ),
      originalWidth: width,
      originalHeight: height,
      displayWidth,
      displayHeight,
      scale: 1,
      offsetX: 0,
      offsetY: 0,
    };

    history.value = [];
    historyIndex.value = -1;
    
    saveHistoryStep('原始图片');
  }

  function saveHistoryStep(name: string) {
    if (!imageState.value.currentImageData) return;

    if (historyIndex.value < history.value.length - 1) {
      history.value = history.value.slice(0, historyIndex.value + 1);
    }

    const step: HistoryStep = {
      id: Date.now().toString(),
      name,
      imageData: new ImageData(
        new Uint8ClampedArray(imageState.value.currentImageData.data),
        imageState.value.currentImageData.width,
        imageState.value.currentImageData.height
      ),
      timestamp: Date.now(),
    };

    history.value.push(step);
    historyIndex.value = history.value.length - 1;

    if (history.value.length > maxHistorySteps) {
      history.value.shift();
      historyIndex.value--;
    }
  }

  function undo() {
    if (!canUndo.value) return;
    historyIndex.value--;
    const step = history.value[historyIndex.value];
    if (step && imageState.value.currentImageData) {
      imageState.value.currentImageData = new ImageData(
        new Uint8ClampedArray(step.imageData.data),
        step.imageData.width,
        step.imageData.height
      );
    }
  }

  function redo() {
    if (!canRedo.value) return;
    historyIndex.value++;
    const step = history.value[historyIndex.value];
    if (step && imageState.value.currentImageData) {
      imageState.value.currentImageData = new ImageData(
        new Uint8ClampedArray(step.imageData.data),
        step.imageData.width,
        step.imageData.height
      );
    }
  }

  function reset() {
    if (!imageState.value.originalImageData) return;
    
    imageState.value.currentImageData = new ImageData(
      new Uint8ClampedArray(imageState.value.originalImageData.data),
      imageState.value.originalImageData.width,
      imageState.value.originalImageData.height
    );

    history.value = [];
    historyIndex.value = -1;
    saveHistoryStep('重置');
  }

  function updateCurrentImage(imageData: ImageData) {
    imageState.value.currentImageData = imageData;
  }

  function setScale(scale: number) {
    imageState.value.scale = Math.max(0.1, Math.min(5, scale));
  }

  function setOffset(x: number, y: number) {
    imageState.value.offsetX = x;
    imageState.value.offsetY = y;
  }

  function setProcessing(processing: boolean) {
    isProcessing.value = processing;
  }

  function setProgress(progress: number) {
    processingProgress.value = progress;
  }

  function toggleComparison() {
    showComparison.value = !showComparison.value;
  }

  function setComparisonPosition(position: number) {
    comparisonPosition.value = Math.max(0, Math.min(100, position));
  }

  function toggleCloneStamp() {
    cloneStamp.value.isActive = !cloneStamp.value.isActive;
    if (!cloneStamp.value.isActive) {
      cloneStamp.value.isSourceSelected = false;
    }
  }

  function setCloneStampSource(x: number, y: number) {
    cloneStamp.value.sourceX = x;
    cloneStamp.value.sourceY = y;
    cloneStamp.value.isSourceSelected = true;
  }

  function setCloneStampBrushSize(size: number) {
    cloneStamp.value.brushSize = Math.max(5, Math.min(50, size));
  }

  return {
    imageState,
    history,
    historyIndex,
    filterParams,
    cloneStamp,
    isProcessing,
    processingProgress,
    showComparison,
    comparisonPosition,
    hasImage,
    canUndo,
    canRedo,
    setImage,
    saveHistoryStep,
    undo,
    redo,
    reset,
    updateCurrentImage,
    setScale,
    setOffset,
    setProcessing,
    setProgress,
    toggleComparison,
    setComparisonPosition,
    toggleCloneStamp,
    setCloneStampSource,
    setCloneStampBrushSize,
  };
});
