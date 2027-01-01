<script setup>
import {
    getUserOptionsProps,
    getUserOptionSlots,
    getUserOptionSlotProps,
} from '../userOptionsSlots';
import { getAnnotatorProps } from '../annotatorConfig';
import { getTableComponent, syncTableVisibility } from '../tableIntegration';
import {
    annotationSlotNames,
    getAnnotationSlotProps,
} from '../annotationSlots';

import { createChartImageGetter } from '../chartImage';
import { resolveChartConfigWithPalette } from '../resolveChartConfig';
import {
    computed,
    defineAsyncComponent,
    nextTick,
    onBeforeUnmount,
    onMounted,
    ref,
    shallowRef,
    toRefs,
    useSlots,
    watch,
} from 'vue';
import {
    stringifyChartConfig as stringifyStructuralConfig,
    adaptColorToBackground,
    applyDataLabel,
    convertColorToHex,
    convertCustomPalette,
    createCsvContent,
    createUid,
    dataLabel,
    downloadCsv,
    error,
    isFunction,
    lightenHexColor,
    objectIsEmpty,
    palette,
    treeShake,
    XMLNS,
    emitCopyAlt,
} from '../lib';
import {
    arcCentroid,
    arcPath,
    interpolateArcs,
    labelPlacement,
    layoutSunburst,
    layoutView,
    resolveValues,
} from '../sunburst';
import { COMMON_RULES, useHints } from '../useHints';
import { useConfig } from '../useConfig';
import { useLoading } from '../useLoading';
import { usePrinter } from '../usePrinter';

import { useResponsive } from '../useResponsive';
import { useChartExport } from '../useChartExport';
import { useFrameAnimation } from '../useFrameAnimation';
import { useTransitions } from '../useTransitions.js';
import { useUserOptionState } from '../useUserOptionState';
import { useChartAccessibility } from '../useChartAccessibility';
import Title from '../atoms/Title.vue';
import themes from '../themes/vue_ui_sunburst.json';
import Legend from '../atoms/Legend.vue';
import BaseIcon from '../atoms/BaseIcon.vue';
import BaseScanner from '../atoms/BaseScanner.vue';
import A11yDataTable from '../atoms/A11yDataTable.vue';
import BaseLegendToggle from '../atoms/BaseLegendToggle.vue';

const DataTable = defineAsyncComponent(() => import('../atoms/DataTable.vue'));
const PenAndPaper = defineAsyncComponent(
    () => import('../atoms/PenAndPaper.vue'),
);
const Accordion = defineAsyncComponent(() => import('./vue-ui-accordion.vue'));
const Tooltip = defineAsyncComponent(() => import('../atoms/Tooltip.vue'));
const UserOptions = defineAsyncComponent(
    () => import('../atoms/UserOptions.vue'),
);
const PackageVersion = defineAsyncComponent(
    () => import('../atoms/PackageVersion.vue'),
);
const BaseDraggableDialog = defineAsyncComponent(
    () => import('../atoms/BaseDraggableDialog.vue'),
);

const { vue_ui_sunburst: DEFAULT_CONFIG } = useConfig();

const props = defineProps({
    config: {
        type: Object,
        default() {
            return {};
        },
    },
    dataset: {
        type: Array,
        default() {
            return [];
        },
    },
});

const emit = defineEmits(['selectLegend', 'selectDatapoint', 'copyAlt']);
const slots = useSlots();

const isDataset = computed(() => {
    return !!props.dataset && props.dataset.length;
});

const uid = ref(createUid());
const isTooltip = ref(false);
const tooltipContent = ref('');
const isFullscreen = ref(false);
const step = ref(0);
const segregated = ref([]);
const sunburstChart = shallowRef(null);
const chartTitle = shallowRef(null);
const chartLegend = shallowRef(null);
const source = shallowRef(null);
const noTitle = shallowRef(null);
const titleStep = ref(0);
const tableStep = ref(0);
const legendStep = ref(0);
const drillId = ref(null);
const selectedId = ref(null);
const breadcrumbsNav = ref(null);
const readyTeleport = ref(false);
const tableUnit = ref(null);
const userOptionsRef = ref(null);

const tooltipA11yPosition = ref({ x: 0, y: 0 }); // a11y
const tooltipTriggerMode = ref('pointer'); // a11y
const isFocus = ref(false); // a11y

const FINAL_CONFIG = ref(prepareConfig());
const cfgUserOptions = computed(() => FINAL_CONFIG.value.userOptions);
const cfgTooltip = computed(() => FINAL_CONFIG.value.style.chart.tooltip);
const cfgLegend = computed(() => FINAL_CONFIG.value.style.chart.legend);
const cfgLabels = computed(() => FINAL_CONFIG.value.style.chart.layout.labels);
const cfgLayout = computed(() => FINAL_CONFIG.value.style.chart.layout);
const cfgChart = computed(() => FINAL_CONFIG.value.style.chart);

useHints({
    config: () => FINAL_CONFIG.value,
    dataset: () => props.dataset,
    component: 'VueUiSunburst',
    rules: [COMMON_RULES.emptyArray],
});

const { transitionEnabled } = useTransitions({
    config: () => FINAL_CONFIG.value.transitions,
    dataset: () => props.dataset,
});

const isCursorPointer = computed(
    () => FINAL_CONFIG.value.userOptions.useCursorPointer,
);

const skeletonConfig = computed(() => {
    return treeShake({
        defaultConfig: {
            userOptions: { show: false },
            style: {
                chart: {
                    backgroundColor: '#999999',
                    layout: {
                        labels: { show: false },
                        center: { show: false },
                        arcs: {
                            stroke: '#6A6A6A',
                        },
                    },
                    legend: {
                        backgroundColor: 'transparent',
                    },
                },
            },
        },
        userConfig: FINAL_CONFIG.value.skeletonConfig ?? {},
    });
});

const { loading, FINAL_DATASET, manualLoading } = useLoading({
    ...toRefs(props),
    FINAL_CONFIG,
    prepareConfig,
    skeletonDataset: props.config?.skeletonDataset ?? [
        {
            name: '_',
            value: 21,
            color: '#CACACA90',
            children: [
                { name: '_', value: 13 },
                { name: '_', value: 8 },
            ],
        },
        {
            name: '_',
            value: 13,
            color: '#CACACA90',
            children: [
                { name: '_', value: 8 },
                { name: '_', value: 5 },
            ],
        },
        { name: '_', value: 8, color: '#CACACA90' },
    ],
    skeletonConfig: treeShake({
        defaultConfig: FINAL_CONFIG.value,
        userConfig: skeletonConfig.value,
    }),
});

const { userOptionsVisible, setUserOptionsVisibility, keepUserOptionState } =
    useUserOptionState({ config: FINAL_CONFIG.value });
const { svgRef } = useChartAccessibility({
    config: cfgChart.value.title,
});

function prepareConfig() {
    return resolveChartConfigWithPalette(props.config, DEFAULT_CONFIG, themes);
}

let previousStructuralConfig = stringifyStructuralConfig(props.config);

watch(
    () => props.config,
    (newConfig, oldConfig) => {
        const nextStructuralConfig = stringifyStructuralConfig(newConfig);

        const requiresChartPreparation =
            nextStructuralConfig !== previousStructuralConfig;

        previousStructuralConfig = nextStructuralConfig;

        const preparedConfig = prepareConfig();

        if (!requiresChartPreparation) {
            FINAL_CONFIG.value.style.chart.tooltip =
                preparedConfig.style.chart.tooltip;

            mutableConfig.value.showTooltip =
                FINAL_CONFIG.value.style.chart.tooltip.show;

            return;
        }

        if (!loading.value) {
            FINAL_CONFIG.value = preparedConfig;
        }
        userOptionsVisible.value =
            !FINAL_CONFIG.value.userOptions.showOnChartHover;
        titleStep.value += 1;
        tableStep.value += 1;
        legendStep.value += 1;

        // Reset mutable config
        mutableConfig.value.showTable = FINAL_CONFIG.value.table.show;
        mutableConfig.value.showTooltip = cfgTooltip.value.show;
    },
    { deep: true },
);

const { isPrinting, isImaging, generatePdf, generateImage } = usePrinter({
    elementId: `sunburst_${uid.value}`,
    fileName: cfgChart.value.title.text || 'vue-ui-sunburst',
    options: FINAL_CONFIG.value.userOptions.print,
});

const hasOptionsNoTitle = computed(() => {
    return FINAL_CONFIG.value.userOptions.show && !cfgChart.value.title.text;
});

const customPalette = computed(() => {
    return convertCustomPalette(FINAL_CONFIG.value.customPalette);
});

const mutableConfig = ref({
    showTable: FINAL_CONFIG.value.table.show,
    showTooltip: cfgTooltip.value.show,
});

// v3 - Essential to make shifting between loading config and final config work
watch(
    FINAL_CONFIG,
    () => {
        mutableConfig.value = {
            showTable: FINAL_CONFIG.value.table.show,
            showTooltip: cfgTooltip.value.show,
        };
    },
    { immediate: true },
);

const chartDimensions = ref({
    height: cfgChart.value.height,
    width: cfgChart.value.width,
});

const tree = computed(() => {
    const nodes = resolveValues(FINAL_DATASET.value);
    nodes.forEach((node, index) => {
        const color =
            convertColorToHex(node.color) ||
            customPalette.value[index] ||
            palette[index] ||
            palette[index % palette.length];
        applyColor(node, convertColorToHex(color), 0);
    });
    return nodes;
});

// A color set on a node is used as is, and gets lighter on each level below it.
function applyColor(node, baseColor, level) {
    const lightenRatio = Number(cfgLayout.value.arcs.lightenRatio) || 0;
    node.color = level
        ? lightenHexColor(
              baseColor,
              Math.min(0.85, Math.max(0, level * lightenRatio)),
          )
        : baseColor;
    node.children.forEach((child) => {
        const ownColor = convertColorToHex(child.color);
        applyColor(child, ownColor || baseColor, ownColor ? 0 : level + 1);
    });
}

const nodesById = computed(() => {
    const nodes = new Map();
    function visit(items) {
        for (const node of items) {
            nodes.set(node.id, node);
            visit(node.children);
        }
    }
    visit(tree.value);
    return nodes;
});

const visibleRoots = computed(() =>
    tree.value.filter((node) => !segregated.value.includes(node.id)),
);

const drilledNode = computed(() => {
    const node = nodesById.value.get(drillId.value);
    if (!node?.children.length || segregated.value.includes(node.rootId)) {
        return null;
    }
    return node;
});

const isDrilled = computed(() => drilledNode.value !== null);

const total = computed(() =>
    visibleRoots.value.reduce((sum, node) => sum + node.value, 0),
);

watch(
    segregated,
    () => {
        // Hiding the drilled branch resets the drill for good
        if (drillId.value !== null && !isDrilled.value) drillId.value = null;
        clearSelection();
        legendStep.value += 1;
        tableStep.value += 1;
    },
    { deep: true },
);

watch(tree, (nodes) => {
    legendStep.value += 1;
    tableStep.value += 1;
    if (loading.value) return;
    const rootIds = new Set(nodes.map((node) => node.id));
    if (segregated.value.some((id) => !rootIds.has(id))) {
        segregated.value = segregated.value.filter((id) => rootIds.has(id));
    }
    if (drillId.value !== null && !isDrilled.value) drillId.value = null;
});

// An arc which leaves the page does not fire mouseleave
watch([tree, loading], () => {
    if (selectedId.value === null) return;
    const selected = drawnArcs.value.find(
        ({ arc }) => arc.id === selectedId.value,
    );
    if (loading.value || !selected) {
        clearSelection();
        return;
    }
    updateTooltip({
        datapoint: selected.arc,
        seriesIndex: selected.seriesIndex,
    });
    if (tooltipTriggerMode.value === 'keyboard') {
        setKeyboardTooltipPosition(selected.arc);
    }
});

const svg = computed(() => {
    const { top, right, bottom, left } = cfgChart.value.padding;
    const vbWidth = Math.max(10, chartDimensions.value.width);
    const vbHeight = Math.max(10, chartDimensions.value.height);
    const width = Math.max(0, vbWidth - left - right);
    const height = Math.max(0, vbHeight - top - bottom);
    const outerRadius = Math.min(width, height) / 2;
    const ratio = Number(cfgLayout.value.innerRadiusRatio) || 0;

    return {
        left,
        top,
        right: vbWidth - right,
        bottom: vbHeight - bottom,
        width,
        height,
        vbWidth,
        vbHeight,
        cx: left + width / 2,
        cy: top + height / 2,
        innerRadius: outerRadius * Math.min(0.9, Math.max(0, ratio)),
        outerRadius,
    };
});

const layoutOptions = computed(() => ({
    maxDepth: Number(cfgLayout.value.maxDepth) || 0,
    startAngle: cfgLayout.value.startAngle,
    sorted: cfgLayout.value.sorted,
}));

function withPath(arc) {
    return { ...arc, path: arcPath(arc, svg.value.cx, svg.value.cy) };
}

const arcs = computed(() =>
    layoutSunburst(drilledNode.value?.children ?? visibleRoots.value, {
        ...layoutOptions.value,
        innerRadius: svg.value.innerRadius,
        outerRadius: svg.value.outerRadius,
        total: drilledNode.value?.value ?? null,
    }).map(withPath),
);

/***************************************************************************************************
 * Animation, when drilling or toggling series
 *
 * Arcs are redrawn on each frame: CSS cannot interpolate their paths. All the
 * nodes take part, so that those out of view grow from, and collapse to, the
 * place they belong to. Radii are relative, to go on when the chart is resized.
 **************************************************************************************************/
const animatedArcs = shallowRef(null);

const {
    canAnimate,
    start: startAnimation,
    stop: stopAnimation,
    settled,
} = useFrameAnimation({
    isEnabled: () =>
        transitionEnabled.value && !loading.value && readyTeleport.value,
    onStop: () => {
        animatedArcs.value = null;
    },
});

function animateView(previousView, view) {
    if (!canAnimate()) {
        stopAnimation();
        return;
    }
    const layout = ([hiddenIds, drilledId]) =>
        layoutView(tree.value, {
            ...layoutOptions.value,
            hiddenIds,
            drilledId,
        });
    // Start from the arcs on screen when interrupting a running animation
    const from = animatedArcs.value ?? layout(previousView);
    const to = layout(view);
    startAnimation((progress) => {
        animatedArcs.value = interpolateArcs(from, to, progress);
    });
}

// Indexes of the arcs leaving during an animation
let previousIndexes = new Map();

watch(arcs, (_, previousArcs) => {
    previousIndexes = new Map([
        ...(animatedArcs.value ? previousIndexes : []),
        ...previousArcs.map((arc, i) => [arc.id, i]),
    ]);
});

watch([segregated, drillId], (view, previousView) =>
    animateView(previousView, view),
);

// Any other change of the layout applies immediately. Declared last, to also
// stop an animation started by the same change.
watch([layoutOptions, tree, loading], stopAnimation);

// seriesIndex always refers to the position in arcs, as returned by getData
const drawnArcs = computed(() =>
    arcs.value
        .map((arc, seriesIndex) => ({ arc, seriesIndex }))
        .filter(({ arc }) => arc.path),
);

// What is on screen, including the arcs leaving during an animation
const renderedArcs = computed(() => {
    if (!animatedArcs.value) return drawnArcs.value;
    const indexes = new Map(arcs.value.map((arc, i) => [arc.id, i]));
    const { innerRadius, outerRadius } = svg.value;
    const getRadius = (ratio) =>
        innerRadius + ratio * (outerRadius - innerRadius);
    return animatedArcs.value
        .map((arc) =>
            withPath({ ...arc, r0: getRadius(arc.r0), r1: getRadius(arc.r1) }),
        )
        .map((arc) => ({
            arc,
            seriesIndex:
                indexes.get(arc.id) ?? previousIndexes.get(arc.id) ?? -1,
        }))
        .filter(({ arc }) => arc.path);
});

const selectedArc = computed(
    () => arcs.value.find((arc) => arc.id === selectedId.value) ?? null,
);

const highlightedIds = computed(() => {
    const ids = new Set();
    let node = selectedArc.value;
    while (node) {
        ids.add(node.id);
        node = nodesById.value.get(node.parentId);
    }
    return ids;
});

function getArcOpacity(arc) {
    if (!selectedArc.value || highlightedIds.value.has(arc.id)) return 1;
    return cfgLayout.value.arcs.selected.unselectedOpacity;
}

function formatValue(value, rounding, meta) {
    return applyDataLabel(
        cfgLabels.value.formatter,
        value,
        dataLabel({
            p: cfgLabels.value.prefix,
            v: value,
            s: cfgLabels.value.suffix,
            r: rounding,
        }),
        meta,
    );
}

function formatPercentage(proportion, rounding) {
    return dataLabel({ v: proportion * 100, s: '%', r: rounding });
}

/***************************************************************************************************
 * Labels
 **************************************************************************************************/
let measureContext;

function getFontFamily() {
    const family = FINAL_CONFIG.value.style.fontFamily;
    // Canvas ignores a font declaration using 'inherit'
    if (family && family !== 'inherit') return family;
    if (!readyTeleport.value || !sunburstChart.value) return 'sans-serif';
    return getComputedStyle(sunburstChart.value).fontFamily || 'sans-serif';
}

// Width for a font size of 1, so that a text is only measured once
function measureTextUnit(text, bold, fontFamily) {
    if (measureContext === undefined && typeof document !== 'undefined') {
        measureContext = document.createElement('canvas').getContext('2d');
    }
    if (!measureContext) return text.length * 0.6;
    measureContext.font = `${bold ? 'bold' : 'normal'} 100px ${fontFamily}`;
    return measureContext.measureText(text).width / 100;
}

function getLabelTexts(arc, seriesIndex) {
    const name = String(arc.name ?? '');
    if (!cfgLabels.value.showValue) return [name].filter(Boolean);
    const value = formatValue(arc.value, cfgLabels.value.rounding, {
        datapoint: arc,
        seriesIndex,
    });
    return [`${name} (${value})`, name].filter(Boolean);
}

function buildLabel(arc, seriesIndex, fontFamily) {
    const { bold } = cfgLabels.value;
    const maxFontSize = Math.max(1, Number(cfgLabels.value.fontSize) || 1);
    const minFontSize = Math.min(
        maxFontSize,
        Math.max(1, Number(cfgLabels.value.minFontSize) || 1),
    );

    for (const text of getLabelTexts(arc, seriesIndex)) {
        const unit = measureTextUnit(text, bold, fontFamily);
        for (let size = maxFontSize; size >= minFontSize; size -= 1) {
            const placement = labelPlacement(
                arc,
                unit * size,
                size,
                svg.value.cx,
                svg.value.cy,
            );
            if (placement) {
                return {
                    id: arc.id,
                    arc,
                    text,
                    fontSize: size,
                    fill: adaptColorToBackground(arc.color),
                    transform: `translate(${placement.x} ${placement.y}) rotate(${placement.rotation})`,
                };
            }
        }
    }
    return null;
}

const labels = computed(() => {
    if (loading.value || !cfgLabels.value.show) return [];
    const minProportion = Number(cfgLabels.value.hideUnderProportion) || 0;
    const fontFamily = getFontFamily();
    return renderedArcs.value
        .filter(({ arc }) => arc.totalProportion >= minProportion)
        .map(({ arc, seriesIndex }) => buildLabel(arc, seriesIndex, fontFamily))
        .filter(Boolean);
});

function fitCenterText(text, cfg, fontFamily) {
    const available = svg.value.innerRadius * 1.6;
    const unit = measureTextUnit(text, cfg.bold, fontFamily);
    const fontSize = Math.min(cfg.fontSize, svg.value.innerRadius * 0.5);
    if (unit * fontSize <= available) return { text, fontSize };

    const shrunk = Math.max(Math.min(8, fontSize), available / unit);
    if (unit * shrunk <= available + 0.01) return { text, fontSize: shrunk };
    const length = Math.floor((text.length * available) / (unit * shrunk)) - 1;
    return { text: `${text.slice(0, Math.max(1, length))}…`, fontSize: shrunk };
}

const center = computed(() => {
    const cfg = cfgLayout.value.center;
    const datapoint = drilledNode.value;
    const value = datapoint?.value ?? total.value;
    const name = String(datapoint?.name ?? cfg.totalLabel ?? '');
    const displayValue = String(
        formatValue(value, cfgLabels.value.rounding, { datapoint }),
    );
    const fontFamily = getFontFamily();
    const lines = [
        { key: 'name', text: name, cfg: cfg.name },
        { key: 'value', text: displayValue, cfg: cfg.value },
    ]
        .filter((line) => line.cfg.show && line.text)
        .map((line) => ({
            ...line,
            ...fitCenterText(line.text, line.cfg, fontFamily),
        }));

    // Stack the lines, centered on the middle of the hole
    const gap = 4;
    const height = lines.reduce(
        (sum, line, i) => sum + line.fontSize + (i ? gap : 0),
        0,
    );
    let y = svg.value.cy - height / 2;
    lines.forEach((line) => {
        line.y = y + line.fontSize / 2;
        y += line.fontSize + gap;
    });

    return { datapoint, name, value, displayValue, lines };
});

/***************************************************************************************************
 * Drill
 **************************************************************************************************/
const breadcrumbs = computed(() => {
    const path = [];
    let node = drilledNode.value;
    while (node) {
        path.unshift({ id: node.id, label: node.name, node });
        node = nodesById.value.get(node.parentId);
    }
    return [{ id: null, label: 'All' }, ...path];
});

const firstDrillableNode = computed(() =>
    tree.value.find((node) => node.children.length > 0),
);

/**
 * The breadcrumbs are always laid out when the dataset can be drilled, and
 * hidden until it is: the chart does not move when they show up. While hidden,
 * they hold a real path, so that the reserved height also suits custom slots.
 */
const displayedBreadcrumbs = computed(() => {
    const node = firstDrillableNode.value;
    if (isDrilled.value || !node) return breadcrumbs.value;
    return [...breadcrumbs.value, { id: node.id, label: node.name, node }];
});

function setDrill(id) {
    clearSelection();
    drillId.value = id;
    tableStep.value += 1;
}

/**
 * Drill to an ancestor of the current node, or to the whole dataset.
 *
 * @param {object|null} node - Target node, null for the whole dataset.
 * @returns {void}
 */
function drillTo(node) {
    if (!isDrilled.value) return;
    setDrill(node?.id ?? null);
    emit('selectDatapoint', node ?? undefined);
}

function drillUp() {
    drillTo(nodesById.value.get(drilledNode.value?.parentId) ?? null);
}

/**
 * Leave the drilled node and show the whole dataset. No effect when not drilled.
 *
 * @returns {void}
 */
function resetDrill() {
    drillTo(null);
}

function selectArc(arc, seriesIndex) {
    if (loading.value) return;
    if (FINAL_CONFIG.value.events.datapointClick) {
        FINAL_CONFIG.value.events.datapointClick({
            datapoint: arc,
            seriesIndex,
        });
    }
    emit('selectDatapoint', arc);
    if (arc.hasChildren) setDrill(arc.id);
}

const activeCrumbIndex = ref(null);

/***************************************************************************************************
 * Responsive
 **************************************************************************************************/
let resizeObserver = null;
let resizeFrame = null;
let chartDisposed = false;

function stopResponsive() {
    resizeObserver?.disconnect();
    resizeObserver = null;
    if (resizeFrame !== null) cancelAnimationFrame(resizeFrame);
    resizeFrame = null;
}

function handleResize() {
    if (
        chartDisposed ||
        !FINAL_CONFIG.value.responsive ||
        resizeFrame !== null
    ) {
        return;
    }
    resizeFrame = requestAnimationFrame(() => {
        resizeFrame = null;
        if (chartDisposed || !sunburstChart.value) return;
        const { width, height } = useResponsive({
            chart: sunburstChart.value,
            title: cfgChart.value.title.text ? chartTitle.value : null,
            legend: cfgLegend.value.show ? chartLegend.value : null,
            source: source.value,
            noTitle: noTitle.value,
        });
        const breadcrumbsHeight = breadcrumbsNav.value?.offsetHeight ?? 0;
        chartDimensions.value = {
            width,
            height: height - breadcrumbsHeight - 12,
        };
    });
}

function updateChartSizing() {
    stopResponsive();
    if (chartDisposed || !sunburstChart.value) return;
    if (!FINAL_CONFIG.value.responsive) {
        chartDimensions.value = {
            width: cfgChart.value.width,
            height: cfgChart.value.height,
        };
        return;
    }
    resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(sunburstChart.value.parentNode);
    handleResize();
}

watch(
    [
        () => FINAL_CONFIG.value.responsive,
        () => cfgChart.value.width,
        () => cfgChart.value.height,
    ],
    updateChartSizing,
    { flush: 'post' },
);

// The breadcrumbs take vertical space when the dataset can be drilled. Custom
// slots can also change their height on drill.
watch([() => !!firstDrillableNode.value, isDrilled], handleResize, {
    flush: 'post',
});

const debug = computed(() => FINAL_CONFIG.value.debug);

onMounted(() => {
    readyTeleport.value = true;
    if (objectIsEmpty(props.dataset)) {
        error({
            componentName: 'VueUiSunburst',
            type: 'dataset',
            debug: debug.value,
        });
    } else {
        manualLoading.value = FINAL_CONFIG.value.loading;
    }
    if (slots['chart-background'] && debug.value) {
        console.warn(
            'VueUiSunburst does not support the #chart-background slot.',
        );
    }
    updateChartSizing();
});

onBeforeUnmount(() => {
    chartDisposed = true;
    stopResponsive();
});

/***************************************************************************************************
 * Legend
 **************************************************************************************************/
function getLegendDisplay(node, isSegregated) {
    const cfg = cfgLegend.value;
    const parts = [];
    if (cfg.showValue) {
        parts.push(
            formatValue(node.value, cfg.roundingValue, { datapoint: node }),
        );
    }
    if (cfg.showPercentage) {
        const percentage =
            isSegregated || !total.value
                ? '- %'
                : formatPercentage(
                      node.value / total.value,
                      cfg.roundingPercentage,
                  );
        parts.push(cfg.showValue ? `(${percentage})` : percentage);
    }
    return parts.length ? `${node.name}: ${parts.join(' ')}` : `${node.name}`;
}

const legendSet = computed(() => {
    const datasetTotal = tree.value.reduce((sum, node) => sum + node.value, 0);
    const nodes = cfgLayout.value.sorted
        ? [...tree.value].sort((a, b) => b.value - a.value)
        : tree.value;
    return nodes.map((node) => {
        const isSegregated = segregated.value.includes(node.id);
        return {
            ...node,
            shape: 'circle',
            proportion: datasetTotal ? node.value / datasetTotal : 0,
            isSegregated,
            segregate: () => segregate(node),
            opacity: isSegregated ? 0.5 : 1,
            display: getLegendDisplay(node, isSegregated),
        };
    });
});

const legendConfig = computed(() => {
    return {
        cy: 'sunburst-div-legend',
        backgroundColor: cfgLegend.value.backgroundColor,
        color: cfgLegend.value.color,
        fontSize: cfgLegend.value.fontSize,
        paddingBottom: 12,
        fontWeight: cfgLegend.value.bold ? 'bold' : '',
    };
});

function toggleLegend() {
    segregated.value = segregated.value.length
        ? []
        : tree.value.map((node) => node.id);
    emit('selectLegend', visibleRoots.value);
}

function segregate({ id }) {
    if (segregated.value.includes(id)) {
        segregated.value = segregated.value.filter((s) => s !== id);
    } else if (segregated.value.length < tree.value.length - 1) {
        segregated.value = [...segregated.value, id];
    }
    emit('selectLegend', visibleRoots.value);
}

function validSeriesToToggle(name) {
    const node = tree.value.find((n) => n.name === name) ?? null;
    if (!node && debug.value) {
        console.warn(`VueUiSunburst - Series name not found "${name}"`);
    }
    return node;
}

/**
 * Show the named series only if its visibility needs to change.
 * Unknown names leave visibility unchanged.
 *
 * @param {string} name - Name of a first level dataset item.
 * @returns {void}
 */
function showSeries(name) {
    const node = validSeriesToToggle(name);
    if (node && segregated.value.includes(node.id)) segregate(node);
}

/**
 * Hide the named series only if its visibility needs to change.
 * Unknown names leave visibility unchanged.
 *
 * @param {string} name - Name of a first level dataset item.
 * @returns {void}
 */
function hideSeries(name) {
    const node = validSeriesToToggle(name);
    if (node && !segregated.value.includes(node.id)) segregate(node);
}

/***************************************************************************************************
 * Tooltip
 **************************************************************************************************/
const dataTooltipSlot = ref(null);

// The selected item may be gone from the data, or from the page, when it is left:
// datapointLeave reports what datapointEnter did, once.
let entered = null;

function leaveEntered() {
    if (!entered) return;
    const left = entered;
    entered = null;
    if (FINAL_CONFIG.value.events.datapointLeave) {
        FINAL_CONFIG.value.events.datapointLeave(left);
    }
}

function clearSelection() {
    selectedId.value = null;
    isTooltip.value = false;
    tooltipTriggerMode.value = 'pointer';
    leaveEntered();
}

function useTooltip({ datapoint, seriesIndex, triggerMode = 'pointer' }) {
    if (loading.value) return;

    if (entered?.datapoint.id !== datapoint.id) leaveEntered();
    if (FINAL_CONFIG.value.events.datapointEnter) {
        FINAL_CONFIG.value.events.datapointEnter({ datapoint, seriesIndex });
    }

    tooltipTriggerMode.value = triggerMode;
    selectedId.value = datapoint.id;
    entered = { datapoint, seriesIndex };
    updateTooltip({ datapoint, seriesIndex });
    isTooltip.value = true;
}

function updateTooltip({ datapoint, seriesIndex }) {
    dataTooltipSlot.value = {
        datapoint,
        seriesIndex,
        config: FINAL_CONFIG.value,
        series: visibleRoots.value,
    };

    const { customFormat, borderColor, showPercentage } = cfgTooltip.value;
    const formatted = isFunction(customFormat)
        ? customFormat(dataTooltipSlot.value)
        : undefined;

    if (typeof formatted === 'string') {
        tooltipContent.value = formatted;
    } else {
        const value = formatValue(
            datapoint.value,
            cfgTooltip.value.roundingValue,
            { datapoint, seriesIndex },
        );
        const percentage = showPercentage
            ? ` (${formatPercentage(datapoint.totalProportion, cfgTooltip.value.roundingPercentage)})`
            : '';
        tooltipContent.value = `<div><div data-cy="sunburst-tooltip-name" style="width:100%;text-align:center;border-bottom:1px solid ${borderColor};padding-bottom:6px;margin-bottom:3px;">${datapoint.name}</div><div style="display:flex;flex-direction:row;gap:6px;align-items:center;"><svg viewBox="0 0 12 12" height="14" width="14"><circle data-cy="sunburst-tooltip-marker" cx="6" cy="6" r="6" stroke="none" fill="${datapoint.color}"/></svg><b data-cy="sunburst-tooltip-value">${value}</b><span>${percentage}</span></div></div>`;
    }
}

/***************************************************************************************************
 * Table & exports
 **************************************************************************************************/
function generateCsv(callback = null) {
    nextTick(() => {
        const { series, value, percentage } =
            FINAL_CONFIG.value.table.columnNames;
        const csvContent = createCsvContent([
            [cfgChart.value.title.text],
            [cfgChart.value.title.subtitle.text],
            [series, value, percentage],
            ...arcs.value.map((arc) => [
                arc.name,
                arc.value,
                arc.totalProportion * 100,
            ]),
        ]);

        if (isFunction(callback)) {
            callback(csvContent);
        } else {
            downloadCsv({
                csvContent,
                title: cfgChart.value.title.text || 'vue-ui-sunburst',
            });
        }
    });
}

const dataTable = computed(() => {
    const { columnNames, th, td, responsiveBreakpoint } =
        FINAL_CONFIG.value.table;
    const head = [
        columnNames.series,
        columnNames.value,
        columnNames.percentage,
    ];
    return {
        colNames: head,
        head,
        body: arcs.value.map((arc, seriesIndex) => [
            { color: arc.color, name: arc.name, shape: 'circle' },
            formatValue(arc.value, td.roundingValue, {
                datapoint: arc,
                seriesIndex,
            }),
            formatPercentage(arc.totalProportion, td.roundingPercentage),
        ]),
        config: {
            th: {
                backgroundColor: th.backgroundColor,
                color: th.color,
                outline: th.outline,
            },
            td: {
                backgroundColor: td.backgroundColor,
                color: td.color,
                outline: td.outline,
            },
            breakpoint: responsiveBreakpoint,
        },
    };
});

/**
 * Return the arcs of the current view, parents before their children.
 * The result is the internal reactive value, not a defensive copy.
 *
 * @returns The current component data; treat it as read-only.
 */
function getData() {
    return arcs.value;
}

function toggleFullscreen(state) {
    isFullscreen.value = state;
    step.value += 1;
}

function toggleTable() {
    mutableConfig.value.showTable = !mutableConfig.value.showTable;
}

function toggleTooltip() {
    mutableConfig.value.showTooltip = !mutableConfig.value.showTooltip;
}

const isAnnotator = ref(false);
function toggleAnnotator() {
    isAnnotator.value = !isAnnotator.value;
}

const getImage = createChartImageGetter(
    sunburstChart,
    () => cfgChart.value.title.text,
);

const tableComponent = computed(() =>
    getTableComponent({
        config: FINAL_CONFIG,
        style: cfgChart,
        mutableConfig,
        dialog: BaseDraggableDialog,
        accordion: Accordion,
        isFullscreen,
        parent: sunburstChart,
        maxWidth: 800,
        isCursorPointer,
    }),
);

watch(
    () => mutableConfig.value.showTable,
    (v) => syncTableVisibility(v, FINAL_CONFIG, tableUnit),
);

function closeTable() {
    mutableConfig.value.showTable = false;
    if (userOptionsRef.value) {
        userOptionsRef.value.setTableIconState(false);
    }
}

const svgLegendItems = computed(() =>
    legendSet.value.map((l) => ({ ...l, name: l.display })),
);
const svgBg = computed(() => cfgChart.value.backgroundColor);
const svgTitle = computed(() => cfgChart.value.title);

const { isCallbackImaging, isCallbackSvg, generateSvg, onGenerateImage } =
    useChartExport({
        svg: svgRef,
        title: svgTitle,
        legend: cfgLegend,
        legendItems: svgLegendItems,
        backgroundColor: svgBg,
        getSvgCallback: () => FINAL_CONFIG.value.userOptions.callbacks.svg,
        generateImage,
    });

const settledExports = {
    pdf: settled(generatePdf),
    callback: settled(() => {}),
    image: settled(onGenerateImage),
    svg: settled(generateSvg),
};

const svgSlotProps = computed(() => ({
    svg: svg.value,
    isDrilled: isDrilled.value,
    datapoint: selectedArc.value,
    config: FINAL_CONFIG.value,
    isPrintingImg:
        isPrinting.value || isImaging.value || isCallbackImaging.value,
    isPrintingSvg: isCallbackSvg.value,
}));

async function copyAlt() {
    await emitCopyAlt(
        emit,
        () => FINAL_CONFIG.value.userOptions.callbacks.altCopy,
        () => ({
            config: FINAL_CONFIG.value,
            dataset: arcs.value,
        }),
    );
}

/***************************************************************************************************
 * a11y
 **************************************************************************************************/
function onSvgFocus() {
    isFocus.value = true;
}

function onSvgBlur() {
    clearSelection();
    isFocus.value = false;
}

function getKeyboardTarget(key) {
    const items = drawnArcs.value;
    const current = items.find(({ arc }) => arc.id === selectedId.value);
    if (!current) return items[0];

    if (key === 'ArrowDown') {
        return items.find(({ arc }) => arc.parentId === current.arc.id);
    }
    if (key === 'ArrowUp') {
        return items.find(({ arc }) => arc.id === current.arc.parentId);
    }
    const siblings = items.filter(
        ({ arc }) => arc.parentId === current.arc.parentId,
    );
    const offset = key === 'ArrowRight' ? 1 : -1;
    return siblings[
        (siblings.indexOf(current) + offset + siblings.length) % siblings.length
    ];
}

function onSvgKeydown(event) {
    if (!svgRef.value || isAnnotator.value) return;
    if (document.activeElement !== svgRef.value) return;
    if (!drawnArcs.value.length) return;

    const isArrow = [
        'ArrowLeft',
        'ArrowRight',
        'ArrowUp',
        'ArrowDown',
    ].includes(event.key);
    const isActivation = event.key === 'Enter' || event.key === ' ';
    if (!isArrow && !isActivation && event.key !== 'Escape') return;

    event.preventDefault();
    event.stopPropagation();

    if (event.key === 'Escape') {
        clearSelection();
        return;
    }

    if (isActivation) {
        const index = arcs.value.findIndex(
            (arc) => arc.id === selectedId.value,
        );
        if (index !== -1) selectArc(arcs.value[index], index);
        return;
    }

    const target = getKeyboardTarget(event.key);
    if (!target) return;
    setKeyboardTooltipPosition(target.arc);
    useTooltip({
        datapoint: target.arc,
        seriesIndex: target.seriesIndex,
        triggerMode: 'keyboard',
    });
}

const a11yTable = computed(() => ({
    headers: dataTable.value.colNames,
    rows: dataTable.value.body,
}));

function setKeyboardTooltipPosition(arc) {
    const { cx, cy, vbWidth, vbHeight } = svg.value;
    const { x, y } = arcCentroid(arc, cx, cy);
    const box = svgRef.value.getBoundingClientRect();
    tooltipA11yPosition.value = {
        x: box.left + (x / vbWidth) * box.width,
        y: box.top + (y / vbHeight) * box.height,
    };
}

defineExpose({
    getData,
    getImage: settled(getImage),
    generateCsv,
    generateImage: settled(generateImage),
    generateSvg: settled(generateSvg),
    generatePdf: settled(generatePdf),
    hideSeries,
    showSeries,
    resetDrill,
    toggleTable,
    toggleTooltip,
    toggleAnnotator,
    toggleFullscreen,
    copyAlt,
});
</script>

<template>
    <div
        ref="sunburstChart"
        :class="`vue-data-ui-component vue-ui-sunburst ${isFullscreen ? 'vue-data-ui-wrapper-fullscreen' : ''}`"
        :style="`font-family:${FINAL_CONFIG.style.fontFamily};width:100%; ${FINAL_CONFIG.responsive ? 'height: 100%;' : ''} text-align:center;background:${cfgChart.backgroundColor}`"
        :id="`sunburst_${uid}`"
        @mouseenter="() => setUserOptionsVisibility(true)"
        @mouseleave="() => setUserOptionsVisibility(false)"
    >
        <!-- A11Y -->
        <div :id="`chart-instructions-${uid}`" class="sr-only">
            <p>{{ FINAL_CONFIG.a11y.translations.keyboardNavigation }}</p>
        </div>

        <A11yDataTable
            v-if="FINAL_CONFIG.a11y.includeTable && a11yTable?.rows?.length"
            :uid="uid"
            :head="a11yTable.headers"
            :body="a11yTable.rows"
            :notice="FINAL_CONFIG.a11y.translations.tableAvailable"
            :caption="FINAL_CONFIG.a11y.translations.tableCaption"
        />

        <PenAndPaper
            v-bind="getAnnotatorProps(cfgUserOptions.annotator)"
            v-if="cfgUserOptions.buttons.annotator"
            :svgRef="svgRef"
            :backgroundColor="cfgChart.backgroundColor"
            :color="cfgChart.color"
            :active="isAnnotator"
            :isCursorPointer="isCursorPointer"
            :palette="cfgUserOptions.annotatorPalette"
            @close="toggleAnnotator"
        >
            <template
                v-for="slotName in annotationSlotNames"
                #[slotName]="slotProps"
            >
                <slot
                    :name="slotName"
                    v-bind="getAnnotationSlotProps(slotName, slotProps)"
                />
            </template>
        </PenAndPaper>

        <div
            ref="noTitle"
            v-if="hasOptionsNoTitle"
            class="vue-data-ui-no-title-space"
            :style="`height:36px; width: 100%;background:transparent`"
        />

        <!-- TITLE -->
        <div
            ref="chartTitle"
            v-if="cfgChart.title.text"
            :style="`width:100%;background:${cfgChart.backgroundColor};padding-bottom:6px`"
        >
            <Title
                :key="`title_${titleStep}`"
                :config="{
                    title: {
                        cy: 'sunburst-div-title',
                        ...cfgChart.title,
                    },
                    subtitle: {
                        cy: 'sunburst-div-subtitle',
                        ...cfgChart.title.subtitle,
                    },
                }"
            />
        </div>

        <div :id="`legend-top-${uid}`" />

        <!-- OPTIONS -->
        <UserOptions
            ref="userOptionsRef"
            :key="`user_option_${step}`"
            v-if="
                cfgUserOptions.show &&
                isDataset &&
                (keepUserOptionState ? true : userOptionsVisible)
            "
            :backgroundColor="cfgChart.backgroundColor"
            :color="cfgChart.color"
            :isPrinting="isPrinting"
            :isImaging="isImaging"
            :uid="uid"
            :hasTooltip="cfgUserOptions.buttons.tooltip && cfgTooltip.show"
            :isFullscreen="isFullscreen"
            :isTooltip="mutableConfig.showTooltip"
            :chartElement="sunburstChart"
            v-bind="
                getUserOptionsProps(
                    cfgUserOptions,
                    'pdf csv img svg table fullscreen altCopy annotator',
                )
            "
            :isAnnotation="isAnnotator"
            :tableDialog="FINAL_CONFIG.table.useDialog"
            :isCursorPointer="isCursorPointer"
            @toggleFullscreen="toggleFullscreen"
            @beforeCapture="settledExports.callback"
            @generatePdf="settledExports.pdf"
            @generateCsv="generateCsv"
            @generateImage="settledExports.image"
            @generateSvg="settledExports.svg"
            @toggleTable="toggleTable"
            @toggleTooltip="toggleTooltip"
            @toggleAnnotator="toggleAnnotator"
            @copyAlt="copyAlt"
            :style="{
                visibility: keepUserOptionState
                    ? userOptionsVisible
                        ? 'visible'
                        : 'hidden'
                    : 'visible',
            }"
        >
            <template
                v-for="slotName in getUserOptionSlots(
                    $slots,
                    'menuIcon optionTooltip optionPdf optionCsv optionImg optionSvg optionTable optionFullscreen optionAnnotator optionAltCopy custom-menu-before custom-menu-after',
                )"
                #[slotName]="slotProps"
            >
                <slot
                    :name="slotName"
                    v-bind="getUserOptionSlotProps(slotName, slotProps)"
                />
            </template>
        </UserOptions>

        <nav
            class="vue-ui-sunburst-breadcrumbs"
            v-if="displayedBreadcrumbs.length > 1"
            :style="{ visibility: isDrilled ? 'visible' : 'hidden' }"
            :aria-hidden="isDrilled ? undefined : 'true'"
            data-dom-to-png-ignore
            ref="breadcrumbsNav"
        >
            <span
                v-for="(crumb, i) in displayedBreadcrumbs"
                role="button"
                :tabindex="i < displayedBreadcrumbs.length - 1 ? 0 : undefined"
                :key="crumb.id || 'root'"
                @click="
                    i < displayedBreadcrumbs.length - 1 && drillTo(crumb.node)
                "
                @keydown.enter.prevent="
                    i < displayedBreadcrumbs.length - 1 && drillTo(crumb.node)
                "
                @keydown.space.prevent="
                    i < displayedBreadcrumbs.length - 1 && drillTo(crumb.node)
                "
                class="vue-ui-sunburst-crumb"
                :data-last-crumb="i === displayedBreadcrumbs.length - 1"
                :style="{
                    color: cfgChart.color,
                    cursor: isCursorPointer ? 'pointer' : 'default',
                }"
                @mouseenter="activeCrumbIndex = i"
                @mouseleave="activeCrumbIndex = null"
                @focus="activeCrumbIndex = i"
                @blur="activeCrumbIndex = null"
            >
                <span class="vue-ui-sunburst-crumb-unit">
                    <span class="vue-ui-sunburst-crumb-unit-label">
                        <slot
                            name="breadcrumb-label"
                            v-bind="{
                                crumb,
                                isRoot: i === 0,
                                isFocus: activeCrumbIndex === i,
                            }"
                        >
                            <template v-if="i === 0">
                                <div
                                    style="
                                        width: 24px;
                                        display: flex;
                                        align-items: center;
                                    "
                                >
                                    <BaseIcon
                                        :name="
                                            activeCrumbIndex === 0
                                                ? 'homeFilled'
                                                : 'home'
                                        "
                                        :stroke="cfgChart.color"
                                    />
                                </div>
                            </template>
                            <template v-else>
                                {{ crumb.label }}
                            </template>
                        </slot>
                    </span>

                    <span
                        v-if="i < displayedBreadcrumbs.length - 1"
                        class="vue-ui-sunburst-crumb-unit-arrow"
                    >
                        <slot name="breadcrumb-arrow"> › </slot>
                    </span>
                </span>
            </span>
        </nav>

        <!-- CHART -->
        <div style="position: relative">
            <svg
                ref="svgRef"
                :xmlns="XMLNS"
                :aria-describedby="`chart-instructions-${uid}`"
                :class="{
                    'vue-data-ui-fullscreen--on': isFullscreen,
                    'vue-data-ui-fulscreen--off': !isFullscreen,
                    'vue-data-ui-no-transition': !transitionEnabled,
                    loading: loading,
                }"
                data-cy="sunburst-svg"
                :viewBox="`0 0 ${svg.vbWidth} ${svg.vbHeight}`"
                :style="`max-width:100%; overflow:visible; background:transparent;color:${cfgChart.color}`"
                tabindex="0"
                @focus="onSvgFocus"
                @blur="onSvgBlur"
                @keydown="onSvgKeydown"
            >
                <PackageVersion />
                <slot name="svg-underlayer" v-bind="svgSlotProps" />

                <!-- ARCS -->
                <path
                    v-for="{ arc, seriesIndex } in renderedArcs"
                    :key="arc.id"
                    data-cy="sunburst-arc"
                    :d="arc.path"
                    :fill="arc.color"
                    fill-rule="evenodd"
                    :stroke="
                        selectedId === arc.id
                            ? cfgLayout.arcs.selected.stroke
                            : cfgLayout.arcs.stroke
                    "
                    :stroke-width="
                        selectedId === arc.id
                            ? cfgLayout.arcs.selected.strokeWidth
                            : cfgLayout.arcs.strokeWidth
                    "
                    stroke-linejoin="round"
                    :style="{
                        opacity: getArcOpacity(arc),
                        pointerEvents: animatedArcs ? 'none' : undefined,
                    }"
                    :class="{
                        'vue-ui-sunburst-fade': true,
                        'vue-data-ui-zoom-plus': arc.hasChildren,
                    }"
                    @click.stop="selectArc(arc, seriesIndex)"
                    @mouseenter="
                        useTooltip({
                            datapoint: arc,
                            seriesIndex,
                            triggerMode: 'pointer',
                        })
                    "
                    @mouseleave="clearSelection"
                />

                <!-- LABELS -->
                <g style="pointer-events: none">
                    <text
                        v-for="label in labels"
                        :key="label.id"
                        data-cy="sunburst-label"
                        class="vue-ui-sunburst-fade"
                        :transform="label.transform"
                        :fill="label.fill"
                        :font-size="label.fontSize"
                        :font-weight="cfgLabels.bold ? 'bold' : 'normal'"
                        :style="{ opacity: getArcOpacity(label.arc) }"
                        text-anchor="middle"
                        dy="0.35em"
                    >
                        {{ label.text }}
                    </text>
                </g>

                <!-- CENTER -->
                <g v-if="svg.innerRadius > 0 && !loading">
                    <circle
                        data-cy="sunburst-center"
                        :cx="svg.cx"
                        :cy="svg.cy"
                        :r="svg.innerRadius"
                        fill="transparent"
                        :class="{ 'vue-data-ui-zoom-minus': isDrilled }"
                        @click.stop="drillUp"
                    />
                    <slot
                        name="center"
                        v-bind="{
                            svg,
                            datapoint: center.datapoint,
                            name: center.name,
                            value: center.value,
                            displayValue: center.displayValue,
                            isDrilled,
                            drillUp,
                            resetDrill,
                        }"
                    >
                        <g
                            v-if="cfgLayout.center.show"
                            style="pointer-events: none"
                        >
                            <text
                                v-for="line in center.lines"
                                :key="line.key"
                                :data-cy="`sunburst-center-${line.key}`"
                                :x="svg.cx"
                                :y="line.y"
                                dy="0.35em"
                                text-anchor="middle"
                                :fill="line.cfg.color"
                                :font-size="line.fontSize"
                                :font-weight="line.cfg.bold ? 'bold' : 'normal'"
                            >
                                {{ line.text }}
                            </text>
                        </g>
                    </slot>
                </g>

                <slot name="svg" v-bind="svgSlotProps" />
            </svg>

            <div
                v-if="$slots.hint"
                style="position: absolute; top: 100%; left: 0; width: 100%"
                data-dom-to-png-ignore
                aria-hidden="true"
            >
                <slot
                    name="hint"
                    v-bind="{
                        hint: FINAL_CONFIG.a11y.translations.keyboardNavigation,
                        isVisible: isFocus,
                    }"
                />
            </div>
        </div>

        <div v-if="$slots.watermark" class="vue-data-ui-watermark">
            <slot
                name="watermark"
                v-bind="{
                    isPrinting:
                        isPrinting ||
                        isImaging ||
                        isCallbackImaging ||
                        isCallbackSvg,
                }"
            />
        </div>

        <div :id="`legend-bottom-${uid}`" />

        <!-- LEGEND -->
        <Teleport
            v-if="readyTeleport && (cfgLegend.show || $slots.legend)"
            :to="
                cfgLegend.position === 'top'
                    ? `#legend-top-${uid}`
                    : `#legend-bottom-${uid}`
            "
        >
            <div ref="chartLegend">
                <slot name="legend" v-bind:legend="legendSet">
                    <Legend
                        v-if="cfgLegend.show"
                        :key="`legend_${legendStep}`"
                        :legendSet="legendSet"
                        :config="legendConfig"
                        :id="`sunburst_legend_${uid}`"
                        :isCursorPointer="isCursorPointer"
                        @clickMarker="({ legend }) => segregate(legend)"
                    >
                        <template #item="{ legend, index }">
                            <div
                                :data-cy="`legend-item-${index}`"
                                @click="segregate(legend)"
                                :style="`opacity:${segregated.includes(legend.id) ? 0.5 : 1}`"
                                v-if="!loading"
                            >
                                {{ legend.display }}
                            </div>
                        </template>

                        <template #legendToggle>
                            <BaseLegendToggle
                                v-if="
                                    legendSet.length > 2 &&
                                    cfgLegend.selectAllToggle.show &&
                                    !loading
                                "
                                :backgroundColor="
                                    cfgLegend.selectAllToggle.backgroundColor
                                "
                                :color="cfgLegend.selectAllToggle.color"
                                :fontSize="cfgLegend.fontSize"
                                :checked="segregated.length > 0"
                                :isCursorPointer="isCursorPointer"
                                @toggle="toggleLegend"
                            />
                        </template>
                    </Legend>
                </slot>
            </div>
        </Teleport>

        <div v-if="$slots.source" ref="source" dir="auto">
            <slot name="source" />
        </div>

        <!-- TOOLTIP -->
        <Tooltip
            :teleportTo="cfgTooltip.teleportTo"
            :show="mutableConfig.showTooltip && isTooltip"
            :backgroundColor="cfgTooltip.backgroundColor"
            :color="cfgTooltip.color"
            :fontSize="cfgTooltip.fontSize"
            :borderRadius="cfgTooltip.borderRadius"
            :borderColor="cfgTooltip.borderColor"
            :borderWidth="cfgTooltip.borderWidth"
            :backgroundOpacity="cfgTooltip.backgroundOpacity"
            :position="cfgTooltip.position"
            :offsetX="cfgTooltip.offsetX"
            :offsetY="cfgTooltip.offsetY"
            :parent="sunburstChart"
            :content="tooltipContent"
            :isFullscreen="isFullscreen"
            :isCustom="isFunction(cfgTooltip.customFormat)"
            :smooth="cfgTooltip.smooth"
            :backdropFilter="cfgTooltip.backdropFilter"
            :smoothForce="cfgTooltip.smoothForce"
            :smoothSnapThreshold="cfgTooltip.smoothSnapThreshold"
            :isA11yMode="tooltipTriggerMode === 'keyboard'"
            :a11yPosition="tooltipA11yPosition"
        >
            <template #tooltip-before>
                <slot
                    name="tooltip-before"
                    v-bind="{ ...dataTooltipSlot }"
                ></slot>
            </template>
            <template #tooltip>
                <slot name="tooltip" v-bind="{ ...dataTooltipSlot }" />
            </template>
            <template #tooltip-after>
                <slot
                    name="tooltip-after"
                    v-bind="{ ...dataTooltipSlot }"
                ></slot>
            </template>
        </Tooltip>

        <component
            v-if="isDataset && cfgUserOptions.buttons.table"
            :is="tableComponent.component"
            v-bind="tableComponent.props"
            ref="tableUnit"
            @close="closeTable"
        >
            <template #title v-if="FINAL_CONFIG.table.useDialog">
                {{ tableComponent.title }}
            </template>
            <template #actions v-if="FINAL_CONFIG.table.useDialog">
                <button
                    tabindex="0"
                    class="vue-ui-user-options-button"
                    @click="generateCsv(cfgUserOptions.callbacks.csv)"
                    :style="{ cursor: isCursorPointer ? 'pointer' : 'default' }"
                >
                    <BaseIcon
                        name="fileCsv"
                        :stroke="tableComponent.props.color"
                    />
                </button>
            </template>
            <template #content>
                <DataTable
                    :key="`table_${tableStep}`"
                    :colNames="dataTable.colNames"
                    :head="dataTable.head"
                    :body="dataTable.body"
                    :config="dataTable.config"
                    :title="
                        FINAL_CONFIG.table.useDialog ? '' : tableComponent.title
                    "
                    :withCloseButton="!FINAL_CONFIG.table.useDialog"
                    :isCursorPointer="isCursorPointer"
                    @close="closeTable"
                >
                    <template #th="{ th }">
                        <div style="display: flex; align-items: center">
                            {{ th }}
                        </div>
                    </template>
                    <template #td="{ td }">
                        {{ td.name || td }}
                    </template>
                </DataTable>
            </template>
        </component>

        <!-- v3 Skeleton loader -->
        <slot name="skeleton">
            <BaseScanner v-if="loading" />
        </slot>
    </div>
</template>

<style scoped>
@import '../vue-data-ui.css';

.vue-ui-sunburst * {
    transition: unset;
}

.vue-ui-sunburst {
    user-select: none;
    position: relative;
}

.vue-ui-sunburst-breadcrumbs {
    display: flex;
    flex-wrap: nowrap;
    overflow-x: auto;
    padding: 0.5rem 1rem;
    gap: 0.5rem;
    scrollbar-width: none;
}
.vue-ui-sunburst-breadcrumbs::-webkit-scrollbar {
    display: none;
}

.vue-ui-sunburst-crumb {
    flex-shrink: 1;
    min-width: 40px;
}

.vue-ui-sunburst-crumb-unit-label {
    flex-shrink: 1;
    min-width: 0;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}

.vue-ui-sunburst-crumb-unit-arrow {
    min-width: 12px;
}

.vue-ui-sunburst-crumb[data-last-crumb='true'] {
    pointer-events: none;
    cursor: default;
    font-weight: bold;
}

.vue-ui-sunburst-crumb:hover .vue-ui-sunburst-crumb-unit-label {
    text-decoration: underline;
}

.vue-ui-sunburst-crumb-unit {
    display: flex;
    flex-direction: row;
    align-items: center;
    gap: 3px;
}

svg:focus {
    outline: none;
}

svg:focus-visible,
.vue-ui-sunburst-crumb:focus-visible {
    outline: 2px solid currentColor;
    outline-offset: 4px;
}

.sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip-path: inset(50%);
    clip: rect(0 0 0 0);
    white-space: normal;
    border: 0;
}

.vue-ui-sunburst .vue-ui-sunburst-fade {
    transition: opacity 0.2s ease-in-out;
}

@media (prefers-reduced-motion: reduce) {
    .vue-data-ui-component * {
        transition: none !important;
        animation: none !important;
    }
}

.vue-data-ui-no-transition * {
    transition: none !important;
    animation: none !important;
}
</style>
