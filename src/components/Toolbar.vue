<template>
  <div class="toolbar">
    <div class="toolbar-left">
      <button 
        class="toolbar-btn" 
        @click="handleUndo"
        :disabled="!imageStore.canUndo"
        title="撤销"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M3 7v6h6"/>
          <path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13"/>
        </svg>
      </button>
      
      <button 
        class="toolbar-btn" 
        @click="handleRedo"
        :disabled="!imageStore.canRedo"
        title="重做"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M21 7v6h-6"/>
          <path d="M3 17a9 9 0 0 1 9-9 9 9 0 0 1 6 2.3l3 2.7"/>
        </svg>
      </button>
      
      <div class="toolbar-divider"></div>
      
      <button 
        class="toolbar-btn" 
        @click="handleReset"
        title="重置"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/>
          <path d="M3 3v5h5"/>
        </svg>
      </button>
      
      <button 
        class="toolbar-btn" 
        :class="{ active: imageStore.showComparison }"
        @click="imageStore.toggleComparison()"
        title="前后对比"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
          <line x1="12" y1="3" x2="12" y2="21"/>
        </svg>
      </button>
      
      <div class="toolbar-divider"></div>
      
      <button 
        class="toolbar-btn" 
        :class="{ active: imageStore.cloneStamp.isActive }"
        @click="imageStore.toggleCloneStamp()"
        title="克隆印章"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="12" cy="12" r="8"/>
          <path d="M12 2v4"/>
          <path d="M12 18v4"/>
          <path d="M4.93 4.93l2.83 2.83"/>
          <path d="M16.24 16.24l2.83 2.83"/>
          <path d="M2 12h4"/>
          <path d="M18 12h4"/>
          <path d="M4.93 19.07l2.83-2.83"/>
          <path d="M16.24 7.76l2.83-2.83"/>
        </svg>
      </button>
      
      <div 
        v-if="imageStore.cloneStamp.isActive"
        class="brush-size-control"
      >
        <label>画笔大小:</label>
        <input 
          type="range" 
          min="5" 
          max="50" 
          :value="imageStore.cloneStamp.brushSize"
          @input="handleBrushSizeChange"
        />
        <span>{{ imageStore.cloneStamp.brushSize }}px</span>
      </div>
    </div>
    
    <div class="toolbar-right">
      <span class="zoom-info">{{ Math.round(imageStore.imageState.scale * 100) }}%</span>
      
      <button 
        class="toolbar-btn export-btn" 
        @click="handleExport"
        title="导出图片"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
          <polyline points="7 10 12 15 17 10"/>
          <line x1="12" y1="15" x2="12" y2="3"/>
        </svg>
        <span>导出</span>
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useImageStore } from '../stores/imageStore';

const imageStore = useImageStore();

function handleUndo() {
  imageStore.undo();
}

function handleRedo() {
  imageStore.redo();
}

function handleReset() {
  if (confirm('确定要重置所有修改吗？')) {
    imageStore.reset();
  }
}

function handleBrushSizeChange(event: Event) {
  const target = event.target as HTMLInputElement;
  imageStore.setCloneStampBrushSize(parseInt(target.value));
}

function handleExport() {
  const imageData = imageStore.imageState.currentImageData;
  if (!imageData) return;

  const canvas = document.createElement('canvas');
  canvas.width = imageData.width;
  canvas.height = imageData.height;
  const ctx = canvas.getContext('2d');
  
  if (ctx) {
    ctx.putImageData(imageData, 0, 0);
    
    canvas.toBlob((blob) => {
      if (blob) {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `修复后的照片_${Date.now()}.png`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }
    }, 'image/png');
  }
}
</script>

<style scoped>
.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.5rem 1rem;
  background: #1a1a2e;
  border-bottom: 1px solid #333;
}

.toolbar-left,
.toolbar-right {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.toolbar-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  background: transparent;
  border: 1px solid #444;
  border-radius: 6px;
  color: #ccc;
  cursor: pointer;
  transition: all 0.2s;
}

.toolbar-btn:hover:not(:disabled) {
  background: rgba(233, 69, 96, 0.1);
  border-color: #e94560;
  color: #e94560;
}

.toolbar-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.toolbar-btn.active {
  background: rgba(233, 69, 96, 0.2);
  border-color: #e94560;
  color: #e94560;
}

.toolbar-btn svg {
  width: 18px;
  height: 18px;
}

.toolbar-btn.export-btn {
  width: auto;
  padding: 0 1rem;
  gap: 0.5rem;
  background: #e94560;
  border-color: #e94560;
  color: white;
}

.toolbar-btn.export-btn:hover {
  background: #d63d56;
}

.toolbar-divider {
  width: 1px;
  height: 24px;
  background: #444;
  margin: 0 0.5rem;
}

.brush-size-control {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.25rem 0.75rem;
  background: #0f0f23;
  border-radius: 6px;
  font-size: 0.8125rem;
  color: #aaa;
}

.brush-size-control input[type="range"] {
  width: 80px;
  height: 4px;
  -webkit-appearance: none;
  background: #444;
  border-radius: 2px;
  outline: none;
}

.brush-size-control input[type="range"]::-webkit-slider-thumb {
  -webkit-appearance: none;
  width: 14px;
  height: 14px;
  background: #e94560;
  border-radius: 50%;
  cursor: pointer;
}

.brush-size-control span {
  min-width: 36px;
  text-align: right;
}

.zoom-info {
  font-size: 0.8125rem;
  color: #888;
  padding: 0 0.5rem;
}
</style>
