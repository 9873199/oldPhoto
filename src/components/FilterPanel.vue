<template>
  <div class="filter-panel">
    <div class="panel-section">
      <h3 class="section-title">一键增强</h3>
      
      <div class="filter-item">
        <div class="filter-header">
          <span class="filter-name">去噪</span>
          <button class="apply-btn" @click="applyDenoise">应用</button>
        </div>
        <div class="filter-controls">
          <label>强度:</label>
          <div class="radio-group">
            <label 
              v-for="level in ['low', 'medium', 'high']" 
              :key="level"
              class="radio-label"
            >
              <input 
                type="radio" 
                :value="level"
                v-model="imageStore.filterParams.denoise.intensity"
              />
              <span>{{ level === 'low' ? '低' : level === 'medium' ? '中' : '高' }}</span>
            </label>
          </div>
        </div>
      </div>

      <div class="filter-item">
        <div class="filter-header">
          <span class="filter-name">锐化</span>
          <button class="apply-btn" @click="applySharpen">应用</button>
        </div>
        <div class="filter-controls">
          <label>强度: {{ imageStore.filterParams.sharpen.intensity }}%</label>
          <input 
            type="range" 
            min="0" 
            max="100" 
            v-model.number="imageStore.filterParams.sharpen.intensity"
          />
        </div>
      </div>

      <div class="filter-item">
        <div class="filter-header">
          <span class="filter-name">对比度增强</span>
          <button class="apply-btn" @click="applyContrast">应用</button>
        </div>
        <div class="filter-controls">
          <label>强度: {{ imageStore.filterParams.contrast.intensity }}%</label>
          <input 
            type="range" 
            min="0" 
            max="100" 
            v-model.number="imageStore.filterParams.contrast.intensity"
          />
        </div>
      </div>

      <div class="filter-item">
        <div class="filter-header">
          <span class="filter-name">怀旧色调</span>
          <button class="apply-btn" @click="applyVintage">应用</button>
        </div>
        <div class="filter-controls">
          <label>强度: {{ imageStore.filterParams.vintage.intensity }}%</label>
          <input 
            type="range" 
            min="0" 
            max="100" 
            v-model.number="imageStore.filterParams.vintage.intensity"
          />
        </div>
      </div>
    </div>

    <div class="panel-section">
      <h3 class="section-title">颜色调整</h3>

      <div class="filter-item">
        <div class="filter-header">
          <span class="filter-name">亮度</span>
          <button class="apply-btn" @click="applyBrightness">应用</button>
        </div>
        <div class="filter-controls">
          <label>值: {{ imageStore.filterParams.brightness.value > 0 ? '+' : '' }}{{ imageStore.filterParams.brightness.value }}</label>
          <input 
            type="range" 
            min="-100" 
            max="100" 
            v-model.number="imageStore.filterParams.brightness.value"
          />
        </div>
      </div>

      <div class="filter-item">
        <div class="filter-header">
          <span class="filter-name">饱和度</span>
          <button class="apply-btn" @click="applySaturation">应用</button>
        </div>
        <div class="filter-controls">
          <label>值: {{ imageStore.filterParams.saturation.value > 0 ? '+' : '' }}{{ imageStore.filterParams.saturation.value }}</label>
          <input 
            type="range" 
            min="-100" 
            max="100" 
            v-model.number="imageStore.filterParams.saturation.value"
          />
        </div>
      </div>

      <div class="filter-item">
        <div class="filter-header">
          <span class="filter-name">色相</span>
          <button class="apply-btn" @click="applyHue">应用</button>
        </div>
        <div class="filter-controls">
          <label>值: {{ imageStore.filterParams.hue.value > 0 ? '+' : '' }}{{ imageStore.filterParams.hue.value }}°</label>
          <input 
            type="range" 
            min="-180" 
            max="180" 
            v-model.number="imageStore.filterParams.hue.value"
          />
        </div>
      </div>
    </div>

    <div class="panel-section info-section">
      <h3 class="section-title">图片信息</h3>
      <div class="info-item">
        <span class="info-label">原始尺寸:</span>
        <span class="info-value">{{ imageStore.imageState.originalWidth }} × {{ imageStore.imageState.originalHeight }}</span>
      </div>
      <div class="info-item">
        <span class="info-label">显示尺寸:</span>
        <span class="info-value">{{ Math.round(imageStore.imageState.displayWidth) }} × {{ Math.round(imageStore.imageState.displayHeight) }}</span>
      </div>
      <div class="info-item">
        <span class="info-label">历史步骤:</span>
        <span class="info-value">{{ imageStore.historyIndex + 1 }} / {{ imageStore.history.length }}</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useImageStore } from '../stores/imageStore';
import { 
  medianFilter, 
  sharpen, 
  contrastStretch, 
  vintageTone, 
  brightnessAdjust, 
  saturationAdjust, 
  hueAdjust 
} from '../utils/imageFilters';

const imageStore = useImageStore();

function applyFilter(filterFn: (imageData: ImageData, ...args: any[]) => ImageData, args: any[], historyName: string) {
  const imageData = imageStore.imageState.currentImageData;
  if (!imageData) return;

  imageStore.setProcessing(true);
  imageStore.setProgress(0);

  try {
    const inputImageData = new ImageData(
      new Uint8ClampedArray(imageData.data),
      imageData.width,
      imageData.height
    );
    
    const result = filterFn(inputImageData, ...args);
    
    imageStore.updateCurrentImage(result);
    imageStore.saveHistoryStep(historyName);
  } catch (error) {
    console.error('Filter error:', error);
  } finally {
    imageStore.setProcessing(false);
  }
}

function applyDenoise() {
  const kernelSize = imageStore.filterParams.denoise.intensity === 'low' ? 3 : 
                     imageStore.filterParams.denoise.intensity === 'high' ? 5 : 3;
  applyFilter(medianFilter, [kernelSize], '去噪');
}

function applySharpen() {
  applyFilter(sharpen, [imageStore.filterParams.sharpen.intensity], '锐化');
}

function applyContrast() {
  applyFilter(contrastStretch, [imageStore.filterParams.contrast.intensity], '对比度增强');
}

function applyVintage() {
  applyFilter(vintageTone, [imageStore.filterParams.vintage.intensity], '怀旧色调');
}

function applyBrightness() {
  applyFilter(brightnessAdjust, [imageStore.filterParams.brightness.value], '亮度调整');
}

function applySaturation() {
  applyFilter(saturationAdjust, [imageStore.filterParams.saturation.value], '饱和度调整');
}

function applyHue() {
  applyFilter(hueAdjust, [imageStore.filterParams.hue.value], '色相调整');
}
</script>

<style scoped>
.filter-panel {
  height: 100%;
  overflow-y: auto;
  padding: 1rem;
}

.panel-section {
  margin-bottom: 1.5rem;
}

.section-title {
  font-size: 0.875rem;
  font-weight: 600;
  color: #e94560;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  margin-bottom: 1rem;
  padding-bottom: 0.5rem;
  border-bottom: 1px solid #333;
}

.filter-item {
  background: rgba(255, 255, 255, 0.02);
  border-radius: 8px;
  padding: 0.75rem;
  margin-bottom: 0.75rem;
  border: 1px solid #333;
}

.filter-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.5rem;
}

.filter-name {
  font-weight: 500;
  color: #fff;
}

.apply-btn {
  padding: 0.25rem 0.75rem;
  background: rgba(233, 69, 96, 0.1);
  border: 1px solid #e94560;
  border-radius: 4px;
  color: #e94560;
  font-size: 0.75rem;
  cursor: pointer;
  transition: all 0.2s;
}

.apply-btn:hover {
  background: #e94560;
  color: white;
}

.filter-controls {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.filter-controls label {
  font-size: 0.75rem;
  color: #aaa;
}

.filter-controls input[type="range"] {
  width: 100%;
  height: 4px;
  -webkit-appearance: none;
  background: #444;
  border-radius: 2px;
  outline: none;
}

.filter-controls input[type="range"]::-webkit-slider-thumb {
  -webkit-appearance: none;
  width: 14px;
  height: 14px;
  background: #e94560;
  border-radius: 50%;
  cursor: pointer;
}

.radio-group {
  display: flex;
  gap: 1rem;
}

.radio-label {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  font-size: 0.75rem;
  color: #aaa;
  cursor: pointer;
}

.radio-label input[type="radio"] {
  accent-color: #e94560;
}

.info-section .info-item {
  display: flex;
  justify-content: space-between;
  padding: 0.5rem 0;
  border-bottom: 1px solid #333;
}

.info-section .info-item:last-child {
  border-bottom: none;
}

.info-label {
  font-size: 0.75rem;
  color: #888;
}

.info-value {
  font-size: 0.75rem;
  color: #ccc;
  font-weight: 500;
}
</style>
