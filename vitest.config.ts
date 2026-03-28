import {defineConfig} from 'vitest/config';
import {resolve} from 'path';

export default defineConfig({
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./vitest.setup.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html', 'lcov'],
      reportsDirectory: './coverage',
      exclude: [
        'node_modules/',
        'app/components/animation/**', // Animation components are visual only
        'app/lib/animation/**', // Animation utilities
        'coverage/',
        '**/*.d.ts',
        '**/*.config.*',
        '**/dist/**',
        'vitest.config.ts',
        'vitest.setup.ts',
      ],
      // Note: Thresholds disabled initially to avoid blocking CI
      // Target goals: 80% global coverage when codebase is stable
      // thresholds: {
      //   global: {
      //     branches: 80,
      //     functions: 80,
      //     lines: 80,
      //     statements: 80,
      //   },
      // },
    },
  },
  resolve: {
    alias: {
      '~': resolve(__dirname, 'app'),
    },
  },
});
