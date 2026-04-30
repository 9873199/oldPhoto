<template>
  <div 
    class="canvas-wrapper"
    @wheel="handleWheel"
    @mousedown="handleMouseDown"
    @mousemove="handleMouseMove"
    @mouseup="handleMouseUp"
    @mouseleave="handleMouseUp"
  >
    <div class="canvas-container-inner" :style="canvasStyle">
      <canvas 
        ref="canvasRef"
        :width="canvasWidth"
        :height="canvasHeight"
        class="main-canvas"
      ></canvas>
      
      <canvas 
        v-if="imageStore.showComparison"
        ref="comparisonCanvasRef"
        :width="canvasWidth"
        :height="canvasHeight"
        class="comparison-canvas"
        :style="{ clipPath: comparisonClipPath }"
      ></canvas>
      
      <div 
        v-if="imageStore.showComparison"
        class="comparison-slider"
        @mousedown="startDrag"
        @touchstart="startDrag"
      >
        <div 
          class="slider-handle"
          :style="{ left: `${imageStore.comparisonPosition}%` }"
        >
          <div class="handle-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width: 16px; height: 16px;">
              <polyline points="15 18 9 12 15 6"/>
            </svg>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width: 16px; height: 16px;">
              <polyline points="9 18 15 12 9 6"/>
            </svg>
          </div>
        </div>
        
        <div class="slider-labels">
          <span class="label left">原图</span>
          <span class="label right">处理后</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, nextTick, onUnmounted } from 'vue';
import { useImageStore } from '../stores/imageStore';

const canvasRef = ref<HTMLCanvasElement | null>(null);
const comparisonCanvasRef = ref<HTMLCanvasElement | null>(null);

const imageStore = useImageStore();

const isPanning = ref(false);
const isDraggingSlider = ref(false);
const lastMouseX = ref(0);
const lastMouseY = ref(0);

const canvasWidth = computed(() => imageStore.imageState.displayWidth * imageStore.imageState.scale);
const canvasHeight = computed(() => imageStore.imageState.displayHeight * imageStore.imageState.scale);

const canvasStyle = computed(() => ({
  transform: `translate(${imageStore.imageState.offsetX}px, ${imageStore.imageState.offsetY}px)`,
}));

const comparisonClipPath = computed(() => {
  return `inset(0 ${100 - imageStore.comparisonPosition}% 0 0)`;
});

watch(
  () => imageStore.imageState.currentImageData,
  () => {
    nextTick(() => {
      renderCanvas();
    });
  },
  { deep: true }
);

watch(
  () => imageStore.imageState.scale,
  () => {
    nextTick(() => {
      renderCanvas();
    });
  }
);

watch(
  () => imageStore.showComparison,
  (show) => {
    if (show) {
      nextTick(() => {
        renderComparisonCanvas();
      });
    }
  }
);

watch(
  () => imageStore.comparisonPosition,
  () => {
    renderCanvas();
    renderComparisonCanvas();
  }
);

onMounted(() => {
  renderCanvas();
});

function renderCanvas() {
  const canvas = canvasRef.value;
  const ctx = canvas?.getContext('2d');
  const imageData = imageStore.imageState.currentImageData;
  
  if (!canvas || !ctx || !imageData) return;

  const { displayWidth, displayHeight, scale } = imageStore.imageState;
  
  canvas.width = displayWidth * scale;
  canvas.height = displayHeight * scale;

  const tempCanvas = document.createElement('canvas');
  tempCanvas.width = imageData.width;
  tempCanvas.height = imageData.height;
  const tempCtx = tempCanvas.getContext('2d');
  
  if (tempCtx) {
    tempCtx.putImageData(imageData, 0, 0);
    
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(tempCanvas, 0, 0, displayWidth * scale, displayHeight * scale);
  }
}

function renderComparisonCanvas() {
  const canvas = comparisonCanvasRef.value;
  const ctx = canvas?.getContext('2d');
  const imageData = imageStore.imageState.originalImageData;
  
  if (!canvas || !ctx || !imageData) return;

  const { displayWidth, displayHeight, scale } = imageStore.imageState;
  
  canvas.width = displayWidth * scale;
  canvas.height = displayHeight * scale;

  const tempCanvas = document.createElement('canvas');
  tempCanvas.width = imageData.width;
  tempCanvas.height = imageData.height;
  const tempCtx = tempCanvas.getContext('2d');
  
  if (tempCtx) {
    tempCtx.putImageData(imageData, 0, 0);
    
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(tempCanvas, 0, 0, displayWidth * scale, displayHeight * scale);
  }
}

function handleWheel(event: WheelEvent) {
  event.preventDefault();
  const delta = event.deltaY > 0 ? -0.1 : 0.1;
  const newScale = Math.max(0.1, Math.min(5, imageStore.imageState.scale + delta));
  imageStore.setScale(newScale);
}

function handleMouseDown(event: MouseEvent) {
  if (imageStore.cloneStamp.isActive) {
    handleCloneStampMouseDown(event);
  } else {
    isPanning.value = true;
    lastMouseX.value = event.clientX;
    lastMouseY.value = event.clientY;
  }
}

function handleMouseMove(event: MouseEvent) {
  if (isDraggingSlider.value) {
    updateSliderPosition(event);
  } else if (imageStore.cloneStamp.isActive && imageStore.cloneStamp.isPainting) {
    handleCloneStampMouseMove(event);
  } else if (isPanning.value) {
    const dx = event.clientX - lastMouseX.value;
    const dy = event.clientY - lastMouseY.value;
    
    imageStore.setOffset(
      imageStore.imageState.offsetX + dx,
      imageStore.imageState.offsetY + dy
    );
    
    lastMouseX.value = event.clientX;
    lastMouseY.value = event.clientY;
  }
}

function handleMouseUp() {
  isPanning.value = false;
  isDraggingSlider.value = false;
  if (imageStore.cloneStamp.isPainting) {
    imageStore.cloneStamp.isPainting = false;
    imageStore.saveHistoryStep('克隆印章');
  }
}

function startDrag(event: MouseEvent | TouchEvent) {
  event.stopPropagation();
  isDraggingSlider.value = true;
  updateSliderPosition(event);
  
  document.addEventListener('mousemove', updateSliderPosition);
  document.addEventListener('mouseup', stopDrag);
  document.addEventListener('touchmove', updateSliderPosition);
  document.addEventListener('touchend', stopDrag);
}

function updateSliderPosition(event: MouseEvent | TouchEvent) {
  if (!isDraggingSlider.value) return;
  
  const canvas = canvasRef.value;
  if (!canvas) return;
  
  const rect = canvas.getBoundingClientRect();
  let clientX: number;
  
  if ('touches' in event) {
    clientX = event.touches[0].clientX;
  } else {
    clientX = event.clientX;
  }
  
  const x = clientX - rect.left;
  const percentage = (x / rect.width) * 100;
  
  imageStore.setComparisonPosition(Math.max(0, Math.min(100, percentage)));
}

function stopDrag() {
  isDraggingSlider.value = false;
  document.removeEventListener('mousemove', updateSliderPosition);
  document.removeEventListener('mouseup', stopDrag);
  document.removeEventListener('touchmove', updateSliderPosition);
  document.removeEventListener('touchend', stopDrag);
}

onUnmounted(() => {
  stopDrag();
});

function handleCloneStampMouseDown(event: MouseEvent) {
  const canvas = canvasRef.value;
  if (!canvas) return;
  
  const rect = canvas.getBoundingClientRect();
  const scale = imageStore.imageState.scale;
  const x = (event.clientX - rect.left) / scale;
  const y = (event.clientY - rect.top) / scale;
  
  if (!imageStore.cloneStamp.isSourceSelected) {
    imageStore.setCloneStampSource(x, y);
  } else {
    imageStore.cloneStamp.isPainting = true;
    applyCloneStamp(x, y);
  }
}

function handleCloneStampMouseMove(event: MouseEvent) {
  const canvas = canvasRef.value;
  if (!canvas) return;
  
  const rect = canvas.getBoundingClientRect();
  const scale = imageStore.imageState.scale;
  const x = (event.clientX - rect.left) / scale;
  const y = (event.clientY - rect.top) / scale;
  
  applyCloneStamp(x, y);
}

function applyCloneStamp(targetX: number, targetY: number) {
  const imageData = imageStore.imageState.currentImageData;
  if (!imageData) return;

  const { cloneStamp } = imageStore;
  const { displayWidth, displayHeight, originalWidth, originalHeight } = imageStore.imageState;
  
  const scaleX = originalWidth / displayWidth;
  const scaleY = originalHeight / displayHeight;
  
  const scaledTargetX = targetX * scaleX;
  const scaledTargetY = targetY * scaleY;
  const scaledSourceX = cloneStamp.sourceX * scaleX;
  const scaledSourceY = cloneStamp.sourceY * scaleY;
  const scaledBrushSize = cloneStamp.brushSize * Math.max(scaleX, scaleY);

  import('../utils/imageFilters').then(({ cloneStamp: cloneStampFilter }) => {
    const result = cloneStampFilter(
      imageData,
      scaledTargetX,
      scaledTargetY,
      scaledSourceX,
      scaledSourceY,
      scaledBrushSize
    );
    imageStore.updateCurrentImage(result);
  });
}
</script>

<style scoped>
.canvas-wrapper {
  flex: 1;
  display: flex;
  justify-content: center;
  align-items: center;
  overflow: auto;
  position: relative;
  background: repeating-conic-gradient(#1a1a2e 0% 25%, #0f0f23 0% 50%) 50% / 20px 20px;
}

.canvas-container-inner {
  position: relative;
  transition: transform 0.1s ease-out;
}

.main-canvas {
  cursor: grab;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.5);
  display: block;
}

.main-canvas:active {
  cursor: grabbing;
}

.comparison-canvas {
  position: absolute;
  top: 0;
  left: 0;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.5);
  pointer-events: none;
}

.comparison-slider {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  pointer-events: none;
  z-index: 10;
}

.slider-handle {
  position: absolute;
  top: 0;
  bottom: 0;
  width: 2px;
  background: #e94560;
  transform: translateX(-50%);
  pointer-events: auto;
  cursor: ew-resize;
  box-shadow: 0 0 10px rgba(233, 69, 96, 0.5);
}

.handle-icon {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 40px;
  height: 40px;
  background: #e94560;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 2px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.3);
}

.handle-icon svg {
  color: white;
}

.slider-labels {
  position: absolute;
  top: 10px;
  left: 0;
  right: 0;
  display: flex;
  justify-content: space-between;
  padding: 0 20px;
  pointer-events: none;
}

.slider-labels .label {
  padding: 4px 12px;
  background: rgba(0, 0, 0, 0.6);
  border-radius: 4px;
  font-size: 0.75rem;
  color: #fff;
}
</style>
