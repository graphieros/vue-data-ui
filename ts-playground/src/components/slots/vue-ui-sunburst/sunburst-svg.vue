<script setup lang="ts">
import type { VueUiSunburstSvgSlotProps } from 'vue-data-ui/vue-ui-sunburst';

const props = defineProps<{
    svg: VueUiSunburstSvgSlotProps['svg'];
}>();
</script>

<template>
    <circle
        :cx="svg.right - 30"
        :cy="svg.top + 30"
        :r="30"
        fill="chocolate"
        opacity="0.7"
    />
    <text
        :x="svg.right - 30"
        :y="svg.top + 30"
        fill="white"
        font-size="12"
        text-anchor="middle"
        dominant-baseline="middle"
    >
        #svg
    </text>
</template>
