import {defineConfig} from 'vitest/config'
export default defineConfig({test:{include:['tools/messung.ts'],testTimeout:3600000}})
