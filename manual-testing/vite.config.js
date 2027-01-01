import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { fileURLToPath, URL } from 'node:url';

import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import vueDevTools from 'vite-plugin-vue-devtools';

// Changes with each build of the library: its entry holds the names of its chunks.
const libraryHash = createHash('sha256')
    .update(
        readFileSync(
            new URL(
                './node_modules/vue-data-ui/dist/vue-data-ui.js',
                import.meta.url,
            ),
        ),
    )
    .digest('hex')
    .slice(0, 8);

// https://vite.dev/config/
export default defineConfig({
    plugins: [
        vue(),
        vueDevTools(),
        // Plugin names are part of the version (?v=) Vite gives to dependencies.
        // Without this, a rebuilt library keeps its version, and browsers reuse
        // the entry they have cached, which asks for deleted chunks.
        { name: `vue-data-ui-build-${libraryHash}` },
    ],
    // Serve the local library directly so rebuilds cannot reuse an old prebundle.
    optimizeDeps: {
        exclude: [
            'vue-data-ui',
            'vue-data-ui/utils',
            'vue-data-ui/vue-ui-3d-bar',
            'vue-data-ui/vue-ui-age-pyramid',
            'vue-data-ui/vue-ui-bullet',
            'vue-data-ui/vue-ui-bump',
            'vue-data-ui/vue-ui-candlestick',
            'vue-data-ui/vue-ui-carousel-table',
            'vue-data-ui/vue-ui-chestnut',
            'vue-data-ui/vue-ui-chord',
            'vue-data-ui/vue-ui-circle-pack',
            'vue-data-ui/vue-ui-dag',
            'vue-data-ui/vue-ui-dashboard',
            'vue-data-ui/vue-ui-digits',
            'vue-data-ui/vue-ui-donut',
            'vue-data-ui/vue-ui-donut-evolution',
            'vue-data-ui/vue-ui-dumbbell',
            'vue-data-ui/vue-ui-flow',
            'vue-data-ui/vue-ui-funnel',
            'vue-data-ui/vue-ui-galaxy',
            'vue-data-ui/vue-ui-gauge',
            'vue-data-ui/vue-ui-geo',
            'vue-data-ui/vue-ui-gizmo',
            'vue-data-ui/vue-ui-graph',
            'vue-data-ui/vue-ui-heatmap',
            'vue-data-ui/vue-ui-hill',
            'vue-data-ui/vue-ui-history-plot',
            'vue-data-ui/vue-ui-horizontal-bar',
            'vue-data-ui/vue-ui-kpi',
            'vue-data-ui/vue-ui-molecule',
            'vue-data-ui/vue-ui-mood-radar',
            'vue-data-ui/vue-ui-nested-donuts',
            'vue-data-ui/vue-ui-onion',
            'vue-data-ui/vue-ui-parallel-coordinate-plot',
            'vue-data-ui/vue-ui-pattern-seed',
            'vue-data-ui/vue-ui-quadrant',
            'vue-data-ui/vue-ui-quick-chart',
            'vue-data-ui/vue-ui-radar',
            'vue-data-ui/vue-ui-rating',
            'vue-data-ui/vue-ui-relation-circle',
            'vue-data-ui/vue-ui-ridgeline',
            'vue-data-ui/vue-ui-rings',
            'vue-data-ui/vue-ui-scatter',
            'vue-data-ui/vue-ui-smiley',
            'vue-data-ui/vue-ui-spark-trend',
            'vue-data-ui/vue-ui-sparkbar',
            'vue-data-ui/vue-ui-sparkgauge',
            'vue-data-ui/vue-ui-sparkhistogram',
            'vue-data-ui/vue-ui-sparkline',
            'vue-data-ui/vue-ui-sparkstackbar',
            'vue-data-ui/vue-ui-stackbar',
            'vue-data-ui/vue-ui-stackline',
            'vue-data-ui/vue-ui-strip-plot',
            'vue-data-ui/vue-ui-table',
            'vue-data-ui/vue-ui-table-heatmap',
            'vue-data-ui/vue-ui-table-sparkline',
            'vue-data-ui/vue-ui-thermometer',
            'vue-data-ui/vue-ui-tiremarks',
            'vue-data-ui/vue-ui-sunburst',
            'vue-data-ui/vue-ui-treemap',
            'vue-data-ui/vue-ui-waffle',
            'vue-data-ui/vue-ui-wheel',
            'vue-data-ui/vue-ui-word-cloud',
            'vue-data-ui/vue-ui-world',
            'vue-data-ui/vue-ui-xy',
            'vue-data-ui/vue-ui-xy-canvas',
        ],
    },
    server: {
        // By default, browsers keep dependencies for a year: a library rebuilt
        // while the server runs would not be seen.
        headers: { 'Cache-Control': 'no-cache' },
        proxy: {
            '/api': {
                target: 'http://127.0.0.1:3030',
                changeOrigin: true,
            },
        },
    },
    resolve: {
        alias: {
            '@': fileURLToPath(new URL('./src', import.meta.url)),
        },
    },
});
