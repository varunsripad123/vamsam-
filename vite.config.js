import { defineConfig } from 'vite';

// index.html is the entry; everything in public/ is copied to the site root as-is.
// base './' keeps asset links relative, as on the original site.
export default defineConfig({ base: './' });
