import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { askApiPlugin } from './server/askApi.ts'

export default defineConfig(({ mode }) => {
  // 第三個參數 '' 代表讀取所有變數（不限 VITE_ 開頭），但只在伺服器端使用，不會進前端程式
  const env = loadEnv(mode, process.cwd(), '')
  return {
    plugins: [react(), tailwindcss(), askApiPlugin(env)],
  }
})
