import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // './' lets the built app (dist folder) run from any Apache folder
  base: './',
  server: {
    // In "npm run dev", send datetime.php to Apache so PHP can run it
    proxy: {
      '/datetime.php': 'http://localhost/easybook/react-version/dist',
    },
  },
})
