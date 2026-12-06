
import { defineConfig } from 'vitest/config';

export default defineConfig({
  // Resolves the path aliases declared in tsconfig.json.
  resolve: { tsconfigPaths: true },

  test: {
    globals: true,
    root: './',
    include: ['**/*.spec.ts'],

    coverage: {
      // Report coverage for application source files only.
      include: ['src/**/*.ts'],

      // Test files are not application code.
      exclude: [
        'src/**/*.spec.ts',
        'src/**/*.e2e-spec.ts',
      ],
    },
  },
});
