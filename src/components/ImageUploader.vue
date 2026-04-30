<template>
  <div class="uploader-container">
    <div 
      class="upload-area"
      :class="{ 'drag-over': isDragOver }"
      @dragover.prevent="handleDragOver"
      @dragleave="handleDragLeave"
      @drop.prevent="handleDrop"
      @click="triggerFileInput"
    >
      <input 
        ref="fileInput"
        type="file"
        accept=".jpg,.jpeg,.png,.bmp"
        @change="handleFileSelect"
        style="display: none"
      />
      
      <div class="upload-icon">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
          <polyline points="17 8 12 3 7 8"/>
          <line x1="12" y1="3" x2="12" y2="15"/>
        </svg>
      </div>
      
      <h3>拖拽图片到此处或点击上传</h3>
      <p class="upload-info">支持 JPG、PNG、BMP 格式，单张最大 20MB</p>
      <p class="privacy-note">所有处理在本地完成，图片不会上传到服务器</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useImageStore } from '../stores/imageStore';

const fileInput = ref<HTMLInputElement | null>(null);
const isDragOver = ref(false);
const imageStore = useImageStore();

function handleDragOver() {
  isDragOver.value = true;
}

function handleDragLeave() {
  isDragOver.value = false;
}

function triggerFileInput() {
  fileInput.value?.click();
}

function handleDrop(event: DragEvent) {
  isDragOver.value = false;
  const files = event.dataTransfer?.files;
  if (files && files.length > 0) {
    processFile(files[0]);
  }
}

function handleFileSelect(event: Event) {
  const input = event.target as HTMLInputElement;
  const files = input.files;
  if (files && files.length > 0) {
    processFile(files[0]);
  }
}

function processFile(file: File) {
  const maxSize = 20 * 1024 * 1024;
  
  if (file.size > maxSize) {
    alert('文件大小超过 20MB 限制');
    return;
  }

  const validTypes = ['image/jpeg', 'image/png', 'image/bmp'];
  if (!validTypes.includes(file.type)) {
    alert('不支持的文件格式，请上传 JPG、PNG 或 BMP 图片');
    return;
  }

  const reader = new FileReader();
  reader.onload = (e) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      
      if (ctx) {
        ctx.drawImage(img, 0, 0);
        const imageData = ctx.getImageData(0, 0, img.width, img.height);
        imageStore.setImage(imageData, img.width, img.height);
      }
    };
    img.src = e.target?.result as string;
  };
  reader.readAsDataURL(file);
}
</script>

<style scoped>
.uploader-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 60vh;
}

.upload-area {
  width: 100%;
  max-width: 600px;
  padding: 4rem 2rem;
  border: 2px dashed #444;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.02);
  text-align: center;
  cursor: pointer;
  transition: all 0.3s ease;
}

.upload-area:hover {
  border-color: #e94560;
  background: rgba(233, 69, 96, 0.05);
}

.upload-area.drag-over {
  border-color: #e94560;
  background: rgba(233, 69, 96, 0.1);
  transform: scale(1.02);
}

.upload-icon {
  width: 64px;
  height: 64px;
  margin: 0 auto 1.5rem;
  color: #e94560;
}

.upload-icon svg {
  width: 100%;
  height: 100%;
}

.upload-area h3 {
  font-size: 1.25rem;
  margin-bottom: 1rem;
  color: #fff;
}

.upload-info {
  font-size: 0.875rem;
  color: #888;
  margin-bottom: 0.5rem;
}

.privacy-note {
  font-size: 0.75rem;
  color: #4ade80;
  margin-top: 1rem;
}
</style>
