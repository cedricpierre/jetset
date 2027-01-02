import { resolve } from 'node:path'

import { svelte } from '@sveltejs/vite-plugin-svelte'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'
import solid from 'vite-plugin-solid'

export default defineConfig({
  plugins: [solid({ include: /frameworks\/solid\.tsx$/ }), svelte(), vue()],
  base: './',
  resolve: {
    alias: {
      'jetset-benchmark-source': resolve(process.env.JETSET_SOURCE ?? '../packages/index.ts'),
    },
    conditions: ['browser', 'production'],
  },
  build: { target: 'es2022', sourcemap: false },
})
