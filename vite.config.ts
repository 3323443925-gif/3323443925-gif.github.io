import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  // 站点固定部署在 GitHub Pages 根域名，用绝对 base 保证深度链接可直接加载
  base: '/',
  plugins: [react()],
  build: {
    outDir: 'dist',
    sourcemap: false,
    emptyOutDir: true,
    rollupOptions: {
      output: {
        // 拆分稳定第三方依赖，充分利用 HTTP/2 多路复用并行下载与跨版本浏览器强缓存
        manualChunks: {
          'vendor-react': ['react', 'react-dom'],
          'vendor-motion': ['motion'],
          'vendor-gl': ['ogl'],
          'vendor-icons': ['lucide-react'],
        },
      },
    },
  },
});
