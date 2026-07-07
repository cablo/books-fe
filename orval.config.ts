import { defineConfig } from 'orval';

export default defineConfig({
  api: {
    input: 'openapi.yml',
    output: {
      target: 'generated-src/api.ts',
      client: 'axios',
      mode: 'single',
      override: {
        mutator: {
          path: './src/lib/http.ts',
          name: 'customInstance',
        },
      },
    },
  },
});
