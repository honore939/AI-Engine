import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), VitePWA({
    registerType: 'autoUpdate',
    includeAssets: ['favicon.ico', 'apple-touch-icon.png', 'mask-icon.svg'],
    manifest: {
      name: 'Business Management System',
      short_name: 'BizManager',
      description: 'Smart business management with ML analytics and blockchain immutability',
      theme_color: '#2563EB',
      background_color: '#ffffff',
      display: 'standalone',
      orientation: 'portrait-primary',
      scope: '/',
      start_url: '/',
      icons: [],
      categories: ['business', 'finance', 'productivity'],
      shortcuts: [{
        name: 'Dashboard',
        url: '/',
        icons: [{
          src: 'pwa-96x96.png',
          sizes: '96x96'
        }]
      }, {
        name: 'Analytics',
        url: '/analytics',
        icons: [{
          src: 'pwa-96x96.png',
          sizes: '96x96'
        }]
      }]
    },
    workbox: {
      globPatterns: ['**/*.{js,css,html}'],
      runtimeCaching: [{
        urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
        handler: 'CacheFirst',
        options: {
          cacheName: 'google-fonts-cache',
          expiration: {
            maxEntries: 10,
            maxAgeSeconds: 60 * 60 * 24 * 365
          }
        }
      }, {
        urlPattern: /^\/api\/.*/i,
        handler: 'NetworkFirst',
        options: {
          cacheName: 'api-cache',
          expiration: {
            maxEntries: 50,
            maxAgeSeconds: 60 * 5
          }
        }
      }]
    },
    devOptions: {
      enabled: false
    }
  })],
  optimizeDeps: {
    exclude: ['lucide-react']
  },
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:5001',
        changeOrigin: true
      },
      '/uploads': {
        target: 'http://localhost:5001',
        changeOrigin: true
      }
    }
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', 'react-router-dom'],
          charts: ['chart.js', 'react-chartjs-2'],
          blockchain: ['ethers'],
          ml: ['@tensorflow/tfjs']
        }
      }
    }
  }
});