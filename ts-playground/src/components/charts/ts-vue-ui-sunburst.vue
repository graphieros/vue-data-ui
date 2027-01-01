<script setup lang="ts">
/**
 * This playground showcases all the slots and their implementations for <VueUiSunburst>
 */
import { computed } from 'vue';
import {
    VueUiSunburst,
    type VueUiSunburstConfig,
    type VueUiSunburstDatasetItem,
    type VueUiSunburstEmitCopyAlt,
    type VueUiSunburstEmitSelectDatapoint,
    type VueUiSunburstEmitSelectLegend,
} from 'vue-data-ui/vue-ui-sunburst';
import { mergeConfigs } from 'vue-data-ui/utils';
import 'vue-data-ui/style.css';

import KeyboardNavigationHint from '../slots/common/keyboard-navigation-hint.vue';
import Watermark from '../slots/common/watermark.vue';
import Skeleton from '../slots/common/skeleton.vue';
import PatternSlot from '../slots/common/pattern-slot.vue';
import CommonAnnotatorActionColor from '../slots/common/annotator-action-color.vue';
import CommonAnnotatorActionDraw from '../slots/common/annotator-action-draw.vue';
import CommonAnnotatorActionUndo from '../slots/common/annotator-action-undo.vue';
import CommonAnnotatorActionRedo from '../slots/common/annotator-action-redo.vue';
import CommonAnnotatorActionDelete from '../slots/common/annotator-action-delete.vue';
import CommonMenuIcon from '../slots/common/menu-icon.vue';
import CommonOptionFullscreen from '../slots/common/option-fullscreen.vue';
import CommonOptionAnnotator from '../slots/common/option-annotator.vue';
import SunburstSvg from '../slots/vue-ui-sunburst/sunburst-svg.vue';
import SunburstLegend from '../slots/vue-ui-sunburst/sunburst-legend.vue';
import SunburstTooltip from '../slots/vue-ui-sunburst/sunburst-tooltip.vue';

const dataset = computed<VueUiSunburstDatasetItem[]>(() => {
    return [
        {
            name: 'Parent 1',
            value: 100,
            children: [
                {
                    name: 'P1 C1',
                    value: 70,
                },
                {
                    name: 'P1 C2',
                    value: 20,
                },
                {
                    name: 'P1 C3',
                    value: 10,
                },
            ],
        },
        {
            name: 'Parent 2',
            value: 110,
            children: [
                {
                    name: 'P2 C1',
                    value: 80,
                },
                {
                    name: 'P2 C2',
                    value: 20,
                },
                {
                    name: 'P2 C3',
                    value: 10,
                    children: [
                        {
                            name: 'P2 C3 A',
                            value: 4,
                        },
                        {
                            name: 'P2 C3 B',
                            value: 3,
                        },
                        {
                            name: 'P2 C3 C',
                            value: 3,
                        },
                    ],
                },
            ],
        },
    ];
});

const testPreconfig = computed<VueUiSunburstConfig>(() => {
    return {
        devHints: { enable: true },
        style: {
            chart: {
                width: 500,
                height: 500,
                layout: {
                    sorted: true,
                    maxDepth: 0,
                    startAngle: 0,
                    innerRadiusRatio: 0.2,
                    arcs: {
                        stroke: '#FFFFFF',
                        strokeWidth: 1,
                        lightenRatio: 0.15,
                        selected: {
                            stroke: '#FFFFFF',
                            strokeWidth: 1,
                            unselectedOpacity: 0.4,
                        },
                    },
                    labels: {
                        show: true,
                        fontSize: 14,
                        minFontSize: 8,
                        bold: false,
                        showValue: true,
                        hideUnderProportion: 0,
                        prefix: '',
                        suffix: '',
                        rounding: 0,
                        formatter: null,
                    },
                    center: {
                        show: true,
                        totalLabel: 'Total',
                        name: { show: true, fontSize: 14, bold: false },
                        value: { show: true, fontSize: 18, bold: true },
                    },
                },
            },
        },
    };
});

const config = computed<VueUiSunburstConfig>(() => {
    return mergeConfigs({
        defaultConfig: testPreconfig.value,
        userConfig: {
            userOptions: {
                buttons: {
                    altCopy: true,
                },
                callbacks: {
                    altCopy: (args) => {
                        console.log(args);
                    },
                },
            },
        },
    });
});

function log(n: unknown) {
    console.log(n);
}

function selectLegend(payload: VueUiSunburstEmitSelectLegend) {
    console.log('@selectLegend', payload);
}

function selectDatapoint(payload: VueUiSunburstEmitSelectDatapoint) {
    console.log('@selectDatapoint', payload);
}

function copyAlt(payload: VueUiSunburstEmitCopyAlt) {
    console.log('@copyAlt', payload);
}
</script>

<template>
    <div>
        <VueUiSunburst
            :dataset
            :config
            @selectLegend="selectLegend"
            @selectDatapoint="selectDatapoint"
            @copyAlt="copyAlt"
        >
            <template #annotator-action-close>
                <span style="color: chocolate">X</span>
            </template>

            <template #annotator-action-color="{ color }">
                <!-- text color, either black or white depending on the selected palette color -->
                <CommonAnnotatorActionColor :color />
            </template>

            <template #annotator-action-draw="{ mode }">
                <CommonAnnotatorActionDraw :mode />
            </template>

            <template #annotator-action-undo="{ disabled }">
                <CommonAnnotatorActionUndo :disabled />
            </template>

            <template #annotator-action-redo="{ disabled }">
                <CommonAnnotatorActionRedo :disabled />
            </template>

            <template #annotator-action-delete="{ disabled }">
                <CommonAnnotatorActionDelete :disabled />
            </template>

            <template #menuIcon="{ isOpen, color }">
                <CommonMenuIcon :isOpen :color />
            </template>

            <template #optionTooltip>
                <code
                    style="
                        color: chocolate;
                        font-size: 0.7rem;
                        pointer-events: none;
                    "
                    >#optionTooltip</code
                >
            </template>

            <template #optionPdf>
                <code
                    style="
                        color: chocolate;
                        font-size: 0.7rem;
                        pointer-events: none;
                    "
                    >#optionPdf</code
                >
            </template>

            <template #optionCsv>
                <code
                    style="
                        color: chocolate;
                        font-size: 0.7rem;
                        pointer-events: none;
                    "
                    >#optionCsv</code
                >
            </template>

            <template #optionImg>
                <code
                    style="
                        color: chocolate;
                        font-size: 0.7rem;
                        pointer-events: none;
                    "
                    >#optionImg</code
                >
            </template>

            <template #optionSvg>
                <code
                    style="
                        color: chocolate;
                        font-size: 0.7rem;
                        pointer-events: none;
                    "
                    >#optionSvg</code
                >
            </template>

            <template #optionTable>
                <code
                    style="
                        color: chocolate;
                        font-size: 0.7rem;
                        pointer-events: none;
                    "
                    >#optionTable</code
                >
            </template>

            <template #optionFullscreen="{ toggleFullscreen, isFullscreen }">
                <CommonOptionFullscreen :toggle-fullscreen :is-fullscreen />
            </template>

            <template #optionAnnotator="{ toggleAnnotator, isAnnotator }">
                <CommonOptionAnnotator :toggle-annotator :is-annotator />
            </template>

            <template #optionAltCopy>
                <code style="color: chocolate; font-size: 10px"
                    >#optionAltCopy</code
                >
            </template>

            <template #breadcrumb-label="{ crumb, isFocus, isRoot }">
                <code style="color: chocolate; font-size: 0.6rem"
                    >#breadcrumb-label</code
                >
                {{ crumb.label }}
            </template>

            <template #breadcrumb-arrow>
                <code style="color: chocolate; font-size: 0.5rem"
                    >#breadcrumb-arrow</code
                >
            </template>

            <template #center="{ svg, name, displayValue, drillUp }">
                <text
                    :x="svg.cx"
                    :y="svg.cy"
                    text-anchor="middle"
                    fill="chocolate"
                    font-size="10"
                    @click="drillUp"
                >
                    #center {{ name }} {{ displayValue }}
                </text>
            </template>

            <template #svg-underlayer="{ svg }">
                <rect
                    :x="svg.left"
                    :y="svg.top"
                    :width="svg.width / 2"
                    :height="svg.height"
                    fill="chocolate"
                    opacity="0.15"
                    pointer-events="none"
                />
            </template>

            <template #svg="{ svg }">
                <SunburstSvg :svg />
            </template>

            <template #hint="{ hint, isVisible }">
                <KeyboardNavigationHint
                    :hint
                    :is-visible
                    style="margin-top: 100px"
                />
            </template>

            <template #watermark="{ isPrinting }">
                <Watermark :is-printing />
            </template>

            <template #source>
                <code style="color: chocolate"> #source </code>
            </template>

            <template #skeleton>
                <Skeleton />
            </template>

            <template #legend="{ legend }">
                <SunburstLegend :items="legend" />
            </template>

            <template #tooltip-before>
                <span style="color: chocolate"> #tooltip-before </span>
                <br />
            </template>

            <template #tooltip="{ datapoint, seriesIndex }">
                <SunburstTooltip :datapoint :series-index />
            </template>

            <template #tooltip-after>
                <br />
                <span style="color: chocolate"> #tooltip-after </span>
            </template>

            <template #custom-menu-before> BEFORE </template>
            <template #custom-menu-after> AFTER </template>
        </VueUiSunburst>
    </div>
</template>
