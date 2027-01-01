<script setup>
import { ref, computed, onMounted } from 'vue';
import LocalVueUiSunburst from '../src/components/vue-ui-sunburst.vue';
import LocalVueDataUi from '../src/components/vue-data-ui.vue';
import Box from './Box.vue';
import convertArrayToObject from './convertModel';
import { useArena } from '../src/useArena';
import { VueUiSunburst } from 'vue-data-ui';
import { VueUiSunburst as VueUiSunburstTreeshaken } from 'vue-data-ui/vue-ui-sunburst';
import ConfigKnobs from './ConfigKnobs.vue';
import { useConfigurationControls } from './createConfigModel';
import { useConfig } from '../src/useConfig';
import useThemeOptions from './useThemeOptions';

const { local, build, vduiLocal, vduiBuild, toggleTable } = useArena();
const { vue_ui_sunburst: DEFAULT_CONFIG } = useConfig();

const { CHECKBOX, NUMBER, RANGE, TEXT, COLOR, SELECT, createModel } =
    useConfigurationControls(DEFAULT_CONFIG);

function makeBranch(name, depth, breadth) {
    if (!depth) return { name, value: Math.round(Math.random() * 100) + 1 };
    return {
        name,
        children: Array.from({ length: breadth }, (_, i) =>
            // Uneven depths, to get an unbalanced tree
            makeBranch(`${name}.${i + 1}`, i % 2 ? 0 : depth - 1, breadth),
        ),
    };
}

const dataset = ref([
    makeBranch('A', 5, 3),
    makeBranch('B', 3, 4),
    makeBranch('C', 1, 24),
    // The children do not add up to the value of their parent
    {
        name: 'D',
        value: 200,
        children: [
            { name: 'D.1', value: 60 },
            { name: 'D.2', value: 40, color: '#FF6600' },
        ],
    },
    makeBranch('E', 0, 0),
]);

const isPropsToggled = ref(false);

function toggleProps() {
    isPropsToggled.value = !isPropsToggled.value;
}

function alterDataset() {
    dataset.value[3].children[0].value = Math.round(Math.random() * 300);
}

const alternateConfig = ref({
    style: {
        chart: {
            backgroundColor: '#FF000020',
            title: {
                text: 'Alternate',
            },
        },
    },
});

const model = createModel([
    CHECKBOX('userOptions.buttons.annotator', { def: true }),
    CHECKBOX('devHints.enable', { def: true }),
    CHECKBOX('debug', { def: true }),
    CHECKBOX('loading', { def: false }),
    CHECKBOX('responsive', { def: false }),

    CHECKBOX('userOptions.useCursorPointer', { def: false }),
    CHECKBOX('userOptions.show', { def: true }),
    CHECKBOX('userOptions.buttons.pdf', { def: true }),
    CHECKBOX('userOptions.buttons.img', { def: true }),
    CHECKBOX('userOptions.buttons.csv', { def: true }),
    CHECKBOX('userOptions.buttons.table', { def: true }),
    CHECKBOX('userOptions.buttons.fullscreen', { def: true }),
    SELECT('userOptions.position', ['left', 'right'], { def: 'right' }),
    CHECKBOX('userOptions.showOnChartHover', { def: true }),
    CHECKBOX('userOptions.keepStateOnChartLeave', { def: true }),

    TEXT('style.fontFamily', { def: 'inherit' }),
    COLOR('style.chart.backgroundColor', { def: '#FFFFFF' }),
    COLOR('style.chart.color', { def: '#1A1A1A' }),
    NUMBER('style.chart.height', { def: 600, min: 100, max: 1000 }),
    NUMBER('style.chart.width', { def: 600, min: 100, max: 1500 }),

    NUMBER('style.chart.padding.top', { def: 0, min: 0, max: 100 }),
    NUMBER('style.chart.padding.right', { def: 0, min: 0, max: 100 }),
    NUMBER('style.chart.padding.bottom', { def: 0, min: 0, max: 100 }),
    NUMBER('style.chart.padding.left', { def: 0, min: 0, max: 100 }),

    CHECKBOX('style.chart.layout.sorted', { def: true }),

    RANGE('style.chart.layout.maxDepth', { def: 0, min: 0, max: 6 }),
    RANGE('style.chart.layout.startAngle', { def: 0, min: 0, max: 360 }),
    RANGE('style.chart.layout.innerRadiusRatio', {
        def: 0.2,
        min: 0,
        max: 0.9,
        step: 0.01,
    }),
    COLOR('style.chart.layout.arcs.stroke', { def: '#FFFFFF' }),
    NUMBER('style.chart.layout.arcs.strokeWidth', { def: 1, min: 0, max: 12 }),
    RANGE('style.chart.layout.arcs.lightenRatio', {
        def: 0.15,
        min: 0,
        max: 0.5,
        step: 0.01,
    }),
    COLOR('style.chart.layout.arcs.selected.stroke', { def: '#FFFFFF' }),
    NUMBER('style.chart.layout.arcs.selected.strokeWidth', {
        def: 1,
        min: 0,
        max: 12,
    }),
    RANGE('style.chart.layout.arcs.selected.unselectedOpacity', {
        def: 0.4,
        min: 0,
        max: 1,
        step: 0.01,
    }),
    CHECKBOX('style.chart.layout.center.show', { def: true }),
    TEXT('style.chart.layout.center.totalLabel', { def: 'Total' }),
    CHECKBOX('style.chart.layout.labels.show', { def: true }),
    CHECKBOX('style.chart.layout.labels.showValue', { def: true }),
    CHECKBOX('style.chart.layout.labels.bold', { def: false }),
    RANGE('style.chart.layout.labels.fontSize', {
        def: 14,
        min: 8,
        max: 48,
        step: 1,
    }),
    RANGE('style.chart.layout.labels.minFontSize', {
        def: 10,
        min: 6,
        max: 48,
        step: 1,
    }),
    NUMBER('style.chart.layout.labels.hideUnderProportion', {
        def: 0,
        min: 0,
        max: 1,
        step: 0.01,
    }),
    TEXT('style.chart.layout.labels.prefix', { def: 'Value: ' }),
    TEXT('style.chart.layout.labels.suffix', { def: '€' }),
    NUMBER('style.chart.layout.labels.rounding', { def: 1, min: 0, max: 12 }),

    COLOR('style.chart.legend.backgroundColor', { def: '#FFFFFF' }),
    COLOR('style.chart.legend.color', { def: '#1A1A1A' }),
    CHECKBOX('style.chart.legend.show', { def: true }),
    NUMBER('style.chart.legend.fontSize', { def: 14, min: 8, max: 48 }),
    CHECKBOX('style.chart.legend.bold', { def: false }),
    NUMBER('style.chart.legend.roundingValue', { def: 1, min: 0, max: 12 }),
    NUMBER('style.chart.legend.roundingPercentage', {
        def: 1,
        min: 0,
        max: 12,
    }),
    CHECKBOX('style.chart.legend.showValue', { def: true }),
    CHECKBOX('style.chart.legend.showPercentage', { def: false }),
    SELECT('style.chart.legend.position', ['top', 'bottom'], { def: 'bottom' }),
    CHECKBOX('style.chart.legend.selectAllToggle.show', { def: true }),

    TEXT('style.chart.title.text', { def: 'Lorem ipsum dolor sic amet' }),
    COLOR('style.chart.title.color', { def: '#1A1A1A' }),
    NUMBER('style.chart.title.fontSize', { def: 20, min: 8, max: 48 }),
    CHECKBOX('style.chart.title.bold', { def: true }),

    TEXT('style.chart.title.subtitle.text', {
        def: 'Lorem ipsum dolor sic amet titulum subtitulum',
    }),
    COLOR('style.chart.title.subtitle.color', { def: '#CCCCCC' }),
    NUMBER('style.chart.title.subtitle.fontSize', { def: 16, min: 8, max: 48 }),
    CHECKBOX('style.chart.title.subtitle.bold', { def: false }),

    CHECKBOX('style.chart.tooltip.show', { def: true }),
    COLOR('style.chart.tooltip.color', { def: '#1A1A1A' }),
    COLOR('style.chart.tooltip.backgroundColor', { def: '#FFFFFF' }),
    NUMBER('style.chart.tooltip.fontSize', { def: 14, min: 8, max: 48 }),
    NUMBER('style.chart.tooltip.roundingValue', { def: 1, min: 0, max: 12 }),
    RANGE('style.chart.tooltip.backgroundOpacity', {
        def: 20,
        min: 0,
        max: 100,
    }),
    SELECT('style.chart.tooltip.position', ['left', 'center', 'right'], {
        def: 'center',
    }),
    NUMBER('style.chart.tooltip.offsetY', { def: 24, min: 0, max: 48 }),

    CHECKBOX('table.show', { def: false }),
    CHECKBOX('table.useDialog', { def: true }),
    NUMBER('table.responsiveBreakpoint', { def: 300, min: 300, max: 800 }),

    TEXT('table.columnNames.series', { def: 'Series' }),
    TEXT('table.columnNames.value', { def: 'Value' }),
    TEXT('table.columnNames.percentage', { def: 'Percentage' }),

    COLOR('table.th.backgroundColor', { def: '#FFFFFF' }),
    COLOR('table.th.color', { def: '#1A1A1A' }),
    TEXT('table.th.outline', { def: 'none' }),

    COLOR('table.td.backgroundColor', { def: '#FFFFFF' }),
    COLOR('table.td.color', { def: '#1A1A1A' }),
    NUMBER('table.td.roundingValue', { def: 2, min: 0, max: 12 }),
    NUMBER('table.td.roundingPercentage', { def: 2, min: 0, max: 12 }),

    NUMBER('userOptions.print.scale', { def: 2, min: 1, max: 5 }),
    CHECKBOX('userOptions.print.allowTaint', { def: true }),
    CHECKBOX('userOptions.print.useCORS', { def: true }),
    COLOR('userOptions.print.backgroundColor', { def: '#FFFFFF' }),
]);

const testCustomTooltip = ref(false);

const { themeOptions, currentTheme } = useThemeOptions();

const configTheme = computed(() => ({
    theme: currentTheme.value,
}));

const config = computed(() => {
    const c = convertArrayToObject(model.value);
    if (testCustomTooltip.value) {
        return {
            ...c,
            style: {
                ...c.style,
                chart: {
                    ...c.style.chart,
                    tooltip: {
                        ...c.style.chart.tooltip,
                        customFormat: ({ datapoint }) => {
                            let html = '';
                            console.log(datapoint);
                            return 'test';
                        },
                    },
                },
            },
        };
    } else {
        return {
            ...c,
            userOptions: {
                ...c.userOptions,
                buttons: {
                    ...c.userOptions.buttons,
                    altCopy: true,
                },
                callbacks: {
                    altCopy: console.log,
                },
            },
            // skeletonConfig: {
            //     style: {
            //         chart: {
            //             backgroundColor: '#FF0000'
            //         }
            //     }
            // },
            events: {
                datapointEnter: ({ datapoint, seriesIndex }) => {
                    console.log('enter event', { datapoint, seriesIndex });
                },
                datapointLeave: ({ datapoint, seriesIndex }) => {
                    console.log('leave event', { datapoint, seriesIndex });
                },
                datapointClick: ({ datapoint, seriesIndex }) => {
                    console.log('click event', { datapoint, seriesIndex });
                },
            },
            theme: currentTheme.value,
            style: {
                ...c.style,
                chart: {
                    ...c.style.chart,
                    layout: {
                        ...c.style.chart.layout,
                        labels: {
                            ...c.style.chart.layout.labels,
                            formatter: ({ value, config }) => {
                                return `f - ${value}`;
                            },
                        },
                    },
                },
            },
            // customPalette: ['#6376DD', "#DD3322", "#66DDAA"],
        };
    }
});

const step = ref(0);

function selectLegend(legend) {
    console.log({ legend });
}

function selectDatapoint(datapoint) {
    console.log({ datapoint });
}

onMounted(async () => {
    if (local.value) {
        const img = await local.value.getImage();
        console.log(img);

        // setTimeout(() => {
        //     local.value.hideSeries('S2')
        // }, 4000)
        // setTimeout(() => {
        //     local.value.showSeries('S2')
        //     local.value.hideSeries('S3')
        // }, 5000)
    }
});
</script>

<template>
    <button @click="toggleTable">TOGGLE TABLE</button>
    <button @click="toggleProps">TOGGLE PROPS: {{ isPropsToggled }}</button>
    <button @click="alterDataset">ALTER DATASET</button>
    <div style="margin: 12px 0; color: white">
        Theme:
        <select v-model="currentTheme" @change="step += 1">
            <option v-for="opt in themeOptions">{{ opt }}</option>
        </select>
    </div>
    <div style="margin: 12px 0">
        <input
            type="checkbox"
            v-model="testCustomTooltip"
            id="custom-tooltip"
        />
        <label for="custom-tooltip" style="color: #cccccc"
            >Test custom tooltip</label
        >
    </div>

    <Box comp="VueUiSunburst" :dataset="dataset" :config="config">
        <template #title>VueUiSunburst</template>

        <template #responsive>
            <div
                style="
                    width: 600px;
                    height: 600px;
                    resize: both;
                    overflow: auto;
                    background: white;
                "
            >
                <LocalVueUiSunburst
                    :key="`responsive_${step}`"
                    :dataset="dataset"
                    :config="{
                        ...config,
                        responsive: true,
                    }"
                >
                    <!-- <template #tooltip="{ datapoint }">
                        {{ datapoint }}
                    </template> -->

                    <template #chart-background>
                        <div
                            style="
                                width: 100%;
                                height: 100%;
                                background: radial-gradient(
                                    at top left,
                                    red,
                                    white
                                );
                            "
                        />
                    </template>

                    <template #watermark="{ isPrinting }">
                        <div
                            v-if="isPrinting"
                            style="
                                font-size: 100px;
                                opacity: 0.1;
                                transform: rotate(-10deg);
                            "
                        >
                            WATERMARK
                        </div>
                    </template>

                    <template #source>
                        <div
                            style="
                                width: 100%;
                                font-size: 10px;
                                text-align: left;
                            "
                        >
                            SOURCE: Lorem ipsum dolor sit, amet consectetur
                            adipisicing elit. Tenetur, molestiae perspiciatis
                            nam quae libero, deserunt in aperiam unde officia
                            sint saepe laboriosam ducimus aspernatur labore!
                            Sapiente aspernatur corrupti quis ad.
                        </div>
                    </template>
                </LocalVueUiSunburst>
            </div>
        </template>

        <template #theme>
            <LocalVueUiSunburst :dataset="dataset" :config="configTheme" />
        </template>

        <template #local>
            <LocalVueUiSunburst
                :dataset="dataset"
                :config="isPropsToggled ? alternateConfig : config"
                :key="`local_${step}`"
                @selectDatapoint="selectDatapoint"
                @selectLegend="selectLegend"
                ref="local"
            >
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
                    <circle
                        :cx="svg.right - 30"
                        :cy="svg.top + 30"
                        :r="30"
                        fill="#42d392"
                    />
                    <text
                        :x="svg.right - 30"
                        :y="svg.top + 30"
                        text-anchor="middle"
                        >#SVG</text
                    >
                </template>
                <template #legend="{ legend }">
                    #LEGEND
                    <div style="font-size: 8px">
                        {{ legend }}
                    </div>
                </template>
                <template
                    #tooltip-before="{
                        datapoint,
                        seriesIndex,
                        series,
                        config,
                        bars,
                        lines,
                        plots,
                    }"
                >
                    #BEFORE {{ series.name }}
                </template>
                <template
                    #tooltip-after="{
                        datapoint,
                        seriesIndex,
                        series,
                        config,
                        bars,
                        lines,
                        plots,
                    }"
                >
                    #AFTER {{ series.name }}
                </template>
            </LocalVueUiSunburst>
        </template>

        <template #VDUI-local>
            <LocalVueDataUi
                component="VueUiSunburst"
                :dataset="dataset"
                :config="isPropsToggled ? alternateConfig : config"
                :key="`VDUI-lodal_${step}`"
                @selectDatapoint="selectDatapoint"
                @selectLegend="selectLegend"
                ref="vduiLocal"
            >
                <template #breadcrumb-label="{ crumb }">
                    {{ crumb.label }}
                </template>
                <!-- <template #breadcrumb-arrow>
                    ⇾
                </template> -->
                <template #svg="{ svg }">
                    <circle
                        :cx="svg.right - 30"
                        :cy="svg.top + 30"
                        :r="30"
                        fill="#42d392"
                    />
                    <text
                        :x="svg.right - 30"
                        :y="svg.top + 30"
                        text-anchor="middle"
                        >#SVG</text
                    >
                </template>
                <template #legend="{ legend }">
                    #LEGEND
                    <div style="font-size: 8px">
                        {{ legend }}
                    </div>
                </template>
                <template
                    #tooltip-before="{
                        datapoint,
                        seriesIndex,
                        series,
                        config,
                        bars,
                        lines,
                        plots,
                    }"
                >
                    #BEFORE {{ series.name }}
                </template>
                <template
                    #tooltip-after="{
                        datapoint,
                        seriesIndex,
                        series,
                        config,
                        bars,
                        lines,
                        plots,
                    }"
                >
                    #AFTER {{ series.name }}
                </template>
            </LocalVueDataUi>
        </template>

        <template #build>
            <VueUiSunburst
                :dataset="dataset"
                :config="isPropsToggled ? alternateConfig : config"
                :key="`build_${step}`"
                @selectDatapoint="selectDatapoint"
                @selectLegend="selectLegend"
                ref="build"
            >
                <template #svg="{ svg }">
                    <circle
                        :cx="svg.right - 30"
                        :cy="svg.top + 30"
                        :r="30"
                        fill="#42d392"
                    />
                    <text
                        :x="svg.right - 30"
                        :y="svg.top + 30"
                        text-anchor="middle"
                        >#SVG</text
                    >
                </template>
                <template #legend="{ legend }">
                    #LEGEND
                    <div style="font-size: 8px">
                        {{ legend }}
                    </div>
                </template>
                <template
                    #tooltip-before="{
                        datapoint,
                        seriesIndex,
                        series,
                        config,
                        bars,
                        lines,
                        plots,
                    }"
                >
                    #BEFORE {{ series.name }}
                </template>
                <template
                    #tooltip-after="{
                        datapoint,
                        seriesIndex,
                        series,
                        config,
                        bars,
                        lines,
                        plots,
                    }"
                >
                    #AFTER {{ series.name }}
                </template>
            </VueUiSunburst>
        </template>

        <template #build-treesh>
            <VueUiSunburstTreeshaken
                :dataset="dataset"
                :config="isPropsToggled ? alternateConfig : config"
                :key="`build_${step}`"
                @selectDatapoint="selectDatapoint"
                @selectLegend="selectLegend"
                ref="build"
            >
                <template #svg="{ svg }">
                    <circle
                        :cx="svg.right - 30"
                        :cy="svg.top + 30"
                        :r="30"
                        fill="#42d392"
                    />
                    <text
                        :x="svg.right - 30"
                        :y="svg.top + 30"
                        text-anchor="middle"
                        >#SVG</text
                    >
                </template>
                <template #legend="{ legend }">
                    #LEGEND
                    <div style="font-size: 8px">
                        {{ legend }}
                    </div>
                </template>
                <template
                    #tooltip-before="{
                        datapoint,
                        seriesIndex,
                        series,
                        config,
                        bars,
                        lines,
                        plots,
                    }"
                >
                    #BEFORE {{ series.name }}
                </template>
                <template
                    #tooltip-after="{
                        datapoint,
                        seriesIndex,
                        series,
                        config,
                        bars,
                        lines,
                        plots,
                    }"
                >
                    #AFTER {{ series.name }}
                </template>
            </VueUiSunburstTreeshaken>
        </template>

        <template #VDUI-build>
            <VueDataUi
                component="VueUiSunburst"
                :dataset="dataset"
                :config="isPropsToggled ? alternateConfig : config"
                :key="`VDUI-build_${step}`"
                @selectDatapoint="selectDatapoint"
                @selectLegend="selectLegend"
                ref="vduiBuild"
            >
                <template #svg="{ svg }">
                    <circle
                        :cx="svg.right - 30"
                        :cy="svg.top + 30"
                        :r="30"
                        fill="#42d392"
                    />
                    <text
                        :x="svg.right - 30"
                        :y="svg.top + 30"
                        text-anchor="middle"
                        >#SVG</text
                    >
                </template>
                <template #legend="{ legend }">
                    #LEGEND
                    <div style="font-size: 8px">
                        {{ legend }}
                    </div>
                </template>
                <template
                    #tooltip-before="{
                        datapoint,
                        seriesIndex,
                        series,
                        config,
                        bars,
                        lines,
                        plots,
                    }"
                >
                    #BEFORE {{ series.name }}
                </template>
                <template
                    #tooltip-after="{
                        datapoint,
                        seriesIndex,
                        series,
                        config,
                        bars,
                        lines,
                        plots,
                    }"
                >
                    #AFTER {{ series.name }}
                </template>
            </VueDataUi>
        </template>

        <template #knobs="{ summaryOpen }">
            <ConfigKnobs
                :model="model"
                @change="step += 1"
                :open="summaryOpen"
            />
        </template>
    </Box>
</template>
