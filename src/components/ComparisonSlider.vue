<template>
  <div 
    class="comparison-slider"
    @mousedown="startDrag"
    @touchstart="startDrag"
  >
    <div 
      class="slider-handle"
      :style="{ left: `${imageStore.comparisonPosition}%` }"
    >
      <div class="handle-icon">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polyline points="15 18 9 12 15 6"/>
        </svg>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polyline points="9 18 15 12 9 6"/>
        </svg>
      </div>
    </div>
    
    <div class="slider-labels">
      <span class="label left">原图</span>
      <span class="label right">处理后</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onUnmounted } from 'vue';
import { useImageStore } from '../stores/imageStore';

const imageStore = useImageStore();
const isDragging = ref(false);

function startDrag(event: MouseEvent | TouchEvent) {
  isDragging.value = true;
  updatePosition(event);
  
  document.addEventListener('mousemove', updatePosition);
  document.addEventListener('mouseup', stopDrag);
  document.addEventListener('touchmove', updatePosition);
  document.addEventListener('touchend', stopDrag);
}

function updatePosition(event: MouseEvent | TouchEvent) {
  if (!isDragging.value) return;
  
  const canvasContainer = document.querySelector('.canvas-container');
  if (!canvasContainer) return;
  
  const rect = canvasContainer.getBoundingClientRect();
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
  isDragging.value = false;
  document.removeEventListener('mousemove', updatePosition);
  document.removeEventListener('mouseup', stopDrag);
  document.removeEventListener('touchmove', updatePosition);
  document.removeEventListener('touchend', stopDrag);
}

onUnmounted(() => {
  stopDrag();
});
</script>

<style scoped>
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
  width: 16px;
  height: 16px;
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
