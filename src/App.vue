<template>
  <div class="app-container">
    <header class="app-header">
      <h1>老照片修复工具</h1>
      <p class="subtitle">纯前端、离线可用、保护隐私</p>
    </header>

    <main class="main-content">
      <ImageUploader v-if="!imageStore.hasImage" />
      
      <template v-else>
        <div class="workspace">
          <div class="canvas-container">
            <Toolbar />
            <ImageCanvas />
          </div>
          
          <div class="sidebar">
            <FilterPanel />
          </div>
        </div>
      </template>
    </main>

    <ProcessingOverlay 
      v-if="imageStore.isProcessing" 
      :progress="imageStore.processingProgress" 
    />
  </div>
</template>

<script setup lang="ts">
import { useImageStore } from './stores/imageStore';
import ImageUploader from './components/ImageUploader.vue';
import ImageCanvas from './components/ImageCanvas.vue';
import Toolbar from './components/Toolbar.vue';
import FilterPanel from './components/FilterPanel.vue';
import ProcessingOverlay from './components/ProcessingOverlay.vue';

const imageStore = useImageStore();
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
  background-color: #1a1a2e;
  color: #eee;
  min-height: 100vh;
}

.app-container {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.app-header {
  padding: 1rem 2rem;
  background: linear-gradient(135deg, #16213e 0%, #1a1a2e 100%);
  border-bottom: 1px solid #333;
}

.app-header h1 {
  font-size: 1.75rem;
  font-weight: 600;
  color: #e94560;
}

.app-header .subtitle {
  font-size: 0.875rem;
  color: #888;
  margin-top: 0.25rem;
}

.main-content {
  flex: 1;
  padding: 1.5rem;
}

.workspace {
  display: flex;
  gap: 1.5rem;
  height: calc(100vh - 160px);
}

.canvas-container {
  flex: 1;
  display: flex;
  flex-direction: column;
  background: #0f0f23;
  border-radius: 8px;
  overflow: hidden;
  border: 1px solid #333;
}

.sidebar {
  width: 320px;
  background: #0f0f23;
  border-radius: 8px;
  overflow: hidden;
  border: 1px solid #333;
  overflow-y: auto;
}
</style>
