<script setup>
import {
    getUserOptionsProps,
    getUserOptionSlots,
    getUserOptionSlotProps,
} from '../userOptionsSlots';
import { getAnnotatorProps } from '../annotatorConfig';
import { createPanZoomAnnotationViewport } from '../utils/annotationViewport';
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
    deepClone,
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
import { generateTreemap } from '../treemap';
import {
    createRectTransition,
    interpolateRectTransition,
} from '../treemapTransition';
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
import usePanZoom from '../usePanZoom';
import Title from '../atoms/Title.vue';
import themes from '../themes/vue_ui_treemap.json';
import Legend from '../atoms/Legend.vue';
import BaseIcon from '../atoms/BaseIcon.vue';
import BaseScanner from '../atoms/BaseScanner.vue';
import A11yDataTable from '../atoms/A11yDataTable.vue';
import BaseLegendToggle from '../atoms/BaseLegendToggle.vue';
import DefGrad from '../atoms/DefGrad.vue';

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

const { vue_ui_treemap: DEFAULT_CONFIG } = useConfig();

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

const isSafari = computed(() => {
    return /^((?!chrome|android).)*safari/i.test(navigator.userAgent);
});

const uid = ref(createUid());
const isTooltip = ref(false);
const tooltipContent = ref('');
const isFullscreen = ref(false);
const step = ref(0);
const segregated = ref([]);
const treemapChart = shallowRef(null);
const chartTitle = shallowRef(null);
const chartLegend = shallowRef(null);
const source = shallowRef(null);
const noTitle = shallowRef(null);
const titleStep = ref(0);
const tableStep = ref(0);
const legendStep = ref(0);
const drillStack = ref([]);
const breadcrumbsNav = ref(null);
const readyTeleport = ref(false);
const tableUnit = ref(null);
const userOptionsRef = ref(null);

const activeTooltipIndex = ref(null); // a11y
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
    component: 'VueUiTreemap',
    rules: [
        COMMON_RULES.emptyArray,
        {
            test: (ds) =>
                (ds.length === 1 &&
                    ds[0]?.children &&
                    ds[0].children.length < 6 &&
                    ds[0].children.length > 0) ||
                ds
                    .flatMap((dp) => dp?.children?.length ?? 0)
                    .reduce((a, b) => a + b, 0) < 6,
            message: [
                '👀 The number of data points is < 6. Consider:',
                '',
                '▶️ Using another type of chart instead to better show proportions: VueUiDonut, VueUiWaffle',
            ],
        },
        {
            test: (ds) =>
                ds.length === 1 &&
                ds[0]?.children &&
                ds[0].children.length === 0,
            message: [
                '👀 There is a series defined in the dataset but it has no children items.',
                '',
                '▶️ Add children items to your series.',
            ],
        },
    ],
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
                        labels: {
                            showDefaultLabels: false,
                        },
                        rects: {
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
            value: 53,
            color: '#CACACA90',
            children: [
                { name: '_', value: 21 },
                { name: '_', value: 13 },
                { name: '_', value: 8 },
                { name: '_', value: 5 },
                { name: '_', value: 3 },
                { name: '_', value: 2 },
                { name: '_', value: 1 },
            ],
        },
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
        mutableConfig.value.showZoom = cfgChart.value.zoom?.show ?? false;
    },
    { deep: true },
);

const { isPrinting, isImaging, generatePdf, generateImage } = usePrinter({
    elementId: `treemap_${uid.value}`,
    fileName: cfgChart.value.title.text || 'vue-ui-treemap',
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
    showZoom: cfgChart.value.zoom?.show ?? false,
});

// v3 - Essential to make shifting between loading config and final config work
watch(
    FINAL_CONFIG,
    () => {
        mutableConfig.value = {
            showTable: FINAL_CONFIG.value.table.show,
            showTooltip: cfgTooltip.value.show,
            showZoom: cfgChart.value.zoom?.show ?? false,
        };
    },
    { immediate: true },
);

const chartDimensions = ref({
    height: cfgChart.value.height,
    width: cfgChart.value.width,
});

function pxToSvgY(px) {
    const chartEl = treemapChart.value;
    const totalHeight = chartDimensions.value.height;
    if (!chartEl || !totalHeight) return px;
    const chartRect = chartEl.getBoundingClientRect();
    return px * (totalHeight / chartRect.height);
}

function getBreadcrumbOffsetSvg() {
    if (!breadcrumbsNav.value || breadcrumbs.value.length <= 1) return 0;

    const nav = breadcrumbsNav.value;
    const cs = getComputedStyle(nav);

    const px =
        nav.offsetHeight +
        parseFloat(cs.marginTop || '0') +
        parseFloat(cs.marginBottom || '0') +
        parseFloat(cs.paddingTop || '0') +
        parseFloat(cs.paddingBottom || '0');

    return pxToSvgY(px);
}

const svg = computed(() => {
    const padding = cfgChart.value.padding;
    const totalWidth = chartDimensions.value.width;
    const totalHeight = chartDimensions.value.height;

    const offsetY = getBreadcrumbOffsetSvg();

    const left = padding.left;
    const right = totalWidth - padding.right;
    const top = padding.top;
    const bottom = totalHeight - padding.bottom - offsetY;

    return {
        left,
        top,
        right,
        bottom,
        width: right - left,
        height: Math.max(0, bottom - top),
        vbWidth: totalWidth,
        vbHeight: totalHeight - offsetY,

        offsetY,
    };
});

const immutableDataset = ref(deepClone(FINAL_DATASET.value));
const currentSet = ref(immutableDataset.value);
const rootColorMap = shallowRef(new Map());

watch(
    () => segregated.value,
    () => {
        syncToZoomLevel();
        legendStep.value += 1;
        tableStep.value += 1;
    },
    { deep: true },
);

function applyIdsAndTopLevelColors(tree) {
    if (!Array.isArray(tree)) return;

    tree.forEach((node, index) => {
        if (!node.id) node.id = createUid();

        if (node.sourceColor === undefined) {
            node.sourceColor = convertColorToHex(node.color) || null;
        }

        let baseColor =
            node.sourceColor ||
            rootColorMap.value.get(node.id) ||
            customPalette.value[index] ||
            palette[index] ||
            palette[index % palette.length];

        baseColor = convertColorToHex(baseColor);
        rootColorMap.value.set(node.id, baseColor);
        node.color = baseColor;

        propagateColor(node, baseColor);
    });
}

function propagateColor(node, baseColor) {
    if (!Array.isArray(node.children)) return;
    node.children.forEach((child) => {
        if (!child.id) child.id = createUid();
        child.parentId = node.id;
        if (child.sourceColor === undefined) {
            child.sourceColor = convertColorToHex(child.color) || null;
        }
        const childBaseColor = child.sourceColor || baseColor;
        child.color = childBaseColor;
        propagateColor(child, childBaseColor);
    });
}

const nodesById = computed(() => {
    const nodes = new Map();
    function visit(items) {
        for (const node of items) {
            nodes.set(node.id, node);
            if (Array.isArray(node.children)) visit(node.children);
        }
    }
    visit(immutableDataset.value);
    return nodes;
});

function findNodeById(id) {
    return nodesById.value.get(id) ?? null;
}

function getTopAncestorId(id) {
    let node = findNodeById(id);
    while (node?.parentId) {
        node = findNodeById(node.parentId);
    }
    return node?.id ?? null;
}

function syncToZoomLevel() {
    const visibleRoots = immutableDataset.value.filter(
        (node) => !segregated.value.includes(node.id),
    );

    if (!drillStack.value.length) {
        currentSet.value = visibleRoots;
        return;
    }

    const topId = drillStack.value[drillStack.value.length - 1];
    const node = findNodeById(topId);

    if (!node) {
        drillStack.value = [];
        currentSet.value = visibleRoots;
        return;
    }

    const rootId = getTopAncestorId(node.id);
    if (rootId && segregated.value.includes(rootId)) {
        drillStack.value = [];
        currentSet.value = visibleRoots;
        return;
    }

    currentSet.value = [node];
}

watch(
    () => FINAL_DATASET.value,
    () => {
        immutableDataset.value = deepClone(FINAL_DATASET.value);
        applyIdsAndTopLevelColors(immutableDataset.value);
        syncToZoomLevel();
        legendStep.value += 1;
        tableStep.value += 1;
    },
    { deep: true, immediate: true, flush: 'post' },
);

const resizeObserver = shallowRef(null);
let resizeFrame = null;
let clickSuppressionTimer = null;
let chartDisposed = false;

function stopResponsive() {
    resizeObserver.value?.disconnect();
    resizeObserver.value = null;
    if (resizeFrame !== null) cancelAnimationFrame(resizeFrame);
    resizeFrame = null;
}

function updateChartSizing() {
    stopResponsive();
    if (chartDisposed || !treemapChart.value) return;
    if (!FINAL_CONFIG.value.responsive) {
        chartDimensions.value = {
            width: cfgChart.value.width,
            height: cfgChart.value.height,
        };
        return;
    }
    const handleResize = () => {
        if (
            chartDisposed ||
            !FINAL_CONFIG.value.responsive ||
            resizeFrame !== null
        )
            return;
        resizeFrame = requestAnimationFrame(() => {
            resizeFrame = null;
            if (chartDisposed) return;
            const { width, height } = useResponsive({
                chart: treemapChart.value,
                title: cfgChart.value.title.text ? chartTitle.value : null,
                legend: cfgLegend.value.show ? chartLegend.value : null,
                source: source.value,
                noTitle: noTitle.value,
            });
            chartDimensions.value = { width, height: height - 12 };
        });
    };
    resizeObserver.value = new ResizeObserver(handleResize);
    resizeObserver.value.observe(treemapChart.value.parentNode);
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

onMounted(() => {
    readyTeleport.value = true;
    prepareChart();
});

const debug = computed(() => FINAL_CONFIG.value.debug);

onMounted(() => {
    if (slots['chart-background'] && debug.value) {
        console.warn(
            'VueUiTreemap does not support the #chart-background slot.',
        );
    }
});

function prepareChart() {
    if (objectIsEmpty(props.dataset)) {
        error({
            componentName: 'VueUiTreemap',
            type: 'dataset',
            debug: debug.value,
        });
    }

    applyIdsAndTopLevelColors(immutableDataset.value);

    // v3
    if (!objectIsEmpty(props.dataset)) {
        manualLoading.value = FINAL_CONFIG.value.loading;
    }

    updateChartSizing();
}

onBeforeUnmount(() => {
    chartDisposed = true;
    stopResponsive();
    clearTimeout(clickSuppressionTimer);
});

const datasetCopy = computed(() => {
    return currentSet.value
        .map((ds, i) => {
            return {
                ...ds,
                color:
                    convertColorToHex(ds.color) ||
                    customPalette.value[i] ||
                    palette[i] ||
                    palette[i % palette.length],
            };
        })
        .filter((ds) => !segregated.value.includes(ds.id));
});

const total = computed(() =>
    immutableDataset.value
        .filter((ds) => !segregated.value.includes(ds.id))
        .map((d) => d.value || 0)
        .reduce((a, b) => a + b, 0),
);

const orderedDataset = computed(() => {
    const nodes = [...datasetCopy.value];
    return cfgLayout.value.sorted
        ? nodes.sort((a, b) => b.value - a.value)
        : nodes;
});

function calcRectProportion(rect, totalValue) {
    return rect.value / totalValue;
}

function calcRectOpacity(color, rect, totalValue) {
    const ratio =
        cfgLayout.value.rects.colorRatio - calcRectProportion(rect, totalValue);
    return lightenHexColor(color, ratio < 0 ? 0 : ratio);
}

function hasChildren(node) {
    return Array.isArray(node.children) && node.children.length > 0;
}

function sortChildrenForTreemap(children) {
    return [...children].sort((a, b) => {
        const aIsParent = hasChildren(a);
        const bIsParent = hasChildren(b);

        // Parents last, to avoid showing a drillable child in the middle of its siblings
        if (aIsParent !== bIsParent) {
            return aIsParent - bIsParent; // false(0) before true(1)
        }

        const av = Number(a.value) || 0;
        const bv = Number(b.value) || 0;
        return bv - av;
    });
}

function mapChildren(
    children,
    parentBaseColor,
    parentName,
    totalValue,
    rootId,
) {
    const sortedChildren = sortChildrenForTreemap(children);

    return sortedChildren.map((item, index) => {
        const branchColor =
            item.sourceColor ||
            convertColorToHex(item.color) ||
            convertColorToHex(parentBaseColor) ||
            customPalette.value[index] ||
            palette[index] ||
            palette[index % palette.length];

        const renderedColor = item.sourceColor
            ? item.sourceColor
            : calcRectOpacity(branchColor, item, totalValue);

        const proportion = calcRectProportion(item, totalValue);
        const groupRootId = rootId ?? item.parentId ?? item.id;

        const childrenTotal =
            Array.isArray(item.children) && item.children.length
                ? item.children.reduce(
                      (accumulator, child) =>
                          accumulator + (Number(child.value) || 0),
                      0,
                  ) || 1
                : 1;

        return {
            ...item,
            color: renderedColor,
            proportion,
            parentName,
            rootId: groupRootId,
            children:
                Array.isArray(item.children) && item.children.length
                    ? mapChildren(
                          item.children,
                          branchColor,
                          item.name,
                          childrenTotal,
                          groupRootId,
                      )
                    : undefined,
        };
    });
}

function getInnerTreemapBounds(rect) {
    const fontSize = calcFontSize(rect);
    const showLabel = shouldShowNodeLabel(rect);

    const horizontalPadding = fontSize * 0.55;
    const bottomPadding = fontSize * 0.55;

    const titleLineHeight = fontSize * 1.05;
    const valueLineHeight = fontSize * 1.05;
    const headerGap = fontSize * 0.35;

    const reservedHeaderHeight = showLabel
        ? titleLineHeight + valueLineHeight + headerGap
        : fontSize * 0.45;

    const x0 = rect.x0 + horizontalPadding;
    const x1 = rect.x1 - horizontalPadding;
    const y0 = rect.y0 + reservedHeaderHeight;
    const y1 = rect.y1 - bottomPadding;

    if (x1 <= x0 || y1 <= y0) {
        return null;
    }

    return { x0, y0, x1, y1 };
}

function shouldShowNodeLabel(rect) {
    return (
        cfgLabels.value.hideUnderProportion === 0 ||
        shouldShowLabelByProportion(rect)
    );
}

function shouldShowLabelByProportion(rect) {
    const hideUnderProportion = Number(cfgLabels.value.hideUnderProportion);
    if (!Number.isFinite(hideUnderProportion) || hideUnderProportion <= 0) {
        return true;
    }
    return rect.proportion > hideUnderProportion;
}

function buildVisibleTreemapLayout(
    nodes,
    bounds,
    depth = 0,
    visibleParentId = null,
) {
    if (!Array.isArray(nodes) || !nodes.length) return [];

    const levelNodes = nodes.map((node) => {
        const { children, ...rest } = node;
        return {
            ...rest,
        };
    });

    const childrenById = new Map(
        nodes.map((node) => [
            node.id,
            Array.isArray(node.children) ? node.children : [],
        ]),
    );

    const nodeById = new Map(nodes.map((node) => [node.id, node]));

    const levelRects = generateTreemap(levelNodes, bounds);
    const output = [];

    for (const rect of levelRects) {
        const originalChildren = childrenById.get(rect.id) || [];
        const originalNode = nodeById.get(rect.id);

        const nodeRect = {
            ...rect,
            depth,
            parentId: visibleParentId ?? rect.parentId ?? null,
            color: originalNode?.color ?? rect.color ?? null,
            children: originalChildren,
            isVisibleNode: true,
            showLabel: shouldShowNodeLabel(rect),
        };

        output.push(nodeRect);

        if (originalChildren.length) {
            const innerBounds = getInnerTreemapBounds(nodeRect);

            if (innerBounds) {
                output.push(
                    ...buildVisibleTreemapLayout(
                        originalChildren,
                        innerBounds,
                        depth + 1,
                        rect.id,
                    ),
                );
            }
        }
    }

    return output;
}

const squarified = computed(() => {
    const source = orderedDataset.value;

    const levelTotal =
        source.map((el) => Number(el.value) || 0).reduce((a, b) => a + b, 0) ||
        1;

    const nodes = source.map((element, index) => {
        const parentChildrenTotal = element.children
            ? element.children.reduce(
                  (accumulator, child) =>
                      accumulator + (Number(child.value) || 0),
                  0,
              )
            : element.value;

        const { children, ...extra } = element;

        const branchColor =
            element.sourceColor ||
            convertColorToHex(element.color) ||
            rootColorMap.value.get(element.id) ||
            customPalette.value[index] ||
            palette[index] ||
            palette[index % palette.length];

        const renderedColor = element.sourceColor
            ? element.sourceColor
            : calcRectOpacity(branchColor, element, levelTotal);

        return {
            ...extra,
            id: element.id || createUid(),
            parentId: element.parentId ?? null,
            name: element.name,
            value: element.value,
            color: renderedColor,
            proportion: (Number(element.value) || 0) / levelTotal,
            children:
                Array.isArray(element.children) && element.children.length
                    ? mapChildren(
                          element.children,
                          branchColor,
                          element.name,
                          parentChildrenTotal || 1,
                      )
                    : undefined,
        };
    });

    const bounds = {
        x0: svg.value.left,
        y0: svg.value.top,
        x1: svg.value.left + svg.value.width,
        y1: svg.value.top + svg.value.height,
    };

    return buildVisibleTreemapLayout(nodes, bounds);
});

function getStrokeWidth(rect) {
    const base =
        selectedRect.value && selectedRect.value.id === rect.id
            ? cfgLayout.value.rects.selected.strokeWidth
            : cfgLayout.value.rects.strokeWidth;
    return base * inverseScale.value;
}

function getHeight({ y0, y1 }) {
    return y1 - y0 <= 0 ? 0.0001 : Math.round((y1 - y0) * 10000) / 10000;
}

function getWidth({ x0, x1 }) {
    return x1 - x0 <= 0 ? 0.0001 : Math.round((x1 - x0) * 10000) / 10000;
}

function getLabelFontBounds() {
    const cfg = cfgLabels.value;
    const minFontSize = Number(cfg.minFontSize);
    const maxFontSize = Number(cfg.fontSize);

    const lowerBound = Math.max(
        0,
        Math.min(
            Number.isFinite(minFontSize) ? minFontSize : 0,
            Number.isFinite(maxFontSize) ? maxFontSize : 0,
        ),
    );
    const upperBound = Math.max(
        lowerBound,
        Number.isFinite(maxFontSize) ? maxFontSize : lowerBound,
    );

    return {
        lowerBound,
        upperBound,
    };
}

function getLabelPadding(fontSize) {
    const minPadding = Math.min(4, Math.max(fontSize * 0.25, 0.5));
    return {
        paddingX: minPadding,
        paddingTop: minPadding,
    };
}

function getTreemapTextBoxForFontSize(rect, fontSize) {
    const { paddingX, paddingTop } = getLabelPadding(fontSize);
    const lineHeight = fontSize * 1.1;

    const x = rect.x0 + paddingX;
    const y = rect.y0 + paddingTop;
    const width = Math.max(getWidth(rect) - paddingX * 2, 0);
    const height = Math.max(getHeight(rect) - paddingTop * 2, 0);

    return {
        x,
        y,
        width,
        height,
        lineHeight,
    };
}

function getFormattedLabelValue(rect, seriesIndex) {
    return applyDataLabel(
        cfgLabels.value.formatter,
        rect.value,
        dataLabel({
            p: cfgLabels.value.prefix,
            v: rect.value,
            s: cfgLabels.value.suffix,
            r: cfgTooltip.value.roundingValue,
        }),
        { datapoint: rect, seriesIndex },
    );
}

function getFullLabelLines(rect, seriesIndex) {
    const formattedValue = getFormattedLabelValue(rect, seriesIndex);
    if (Array.isArray(rect.children) && rect.children.length) {
        return [`${rect.name} (${formattedValue})`];
    }
    return [`${rect.name}`, formattedValue].filter((line) => `${line}`.length);
}

function fullLabelFits(rect, fontSize, lines) {
    const textBox = getTreemapTextBoxForFontSize(rect, fontSize);
    if (!lines.length || textBox.width <= 0 || textBox.height <= 0) {
        return false;
    }
    if (lines.length * textBox.lineHeight > textBox.height) {
        return false;
    }
    return lines.every((line, index) => {
        return (
            measureTreemapTextWidth(line, fontSize, index === 0 ? 500 : 400) <=
            textBox.width
        );
    });
}

function getComfortableClippedFontSize(rect, lines, lowerBound, upperBound) {
    const longestLineLength = Math.max(
        1,
        ...lines.map((line) => String(line).length),
    );
    const targetVisibleCharacters = Math.min(
        18,
        Math.max(10, Math.ceil(longestLineLength * 0.7)),
    );
    const lineCount = Math.max(1, lines.length);
    const availableWidth = Math.max(getWidth(rect) - 1, 0.0001);
    const availableHeight = Math.max(getHeight(rect) - 1, 0.0001);
    const widthLimitedSize = availableWidth / (targetVisibleCharacters * 0.58);
    const heightLimitedSize = availableHeight / (lineCount * 1.35);

    return Math.max(
        lowerBound,
        Math.min(upperBound, widthLimitedSize, heightLimitedSize),
    );
}

function calcFontSize(
    rect,
    seriesIndex,
    lines = getFullLabelLines(rect, seriesIndex),
) {
    const { lowerBound, upperBound } = getLabelFontBounds();
    const maxOfMinDim = 0.9;

    const minDim = Math.max(0.0001, Math.min(getWidth(rect), getHeight(rect)));
    const maxRectFontSize = Math.max(
        lowerBound,
        Math.min(upperBound, minDim * maxOfMinDim),
    );
    const comfortableFontSize = Math.min(
        maxRectFontSize,
        getComfortableClippedFontSize(rect, lines, lowerBound, upperBound),
    );

    if (fullLabelFits(rect, comfortableFontSize, lines)) {
        return comfortableFontSize;
    }

    if (!fullLabelFits(rect, lowerBound, lines)) {
        return comfortableFontSize;
    }

    let start = lowerBound;
    let end = comfortableFontSize;
    let best = lowerBound;

    for (let i = 0; i < 8; i += 1) {
        const middle = (start + end) / 2;
        if (fullLabelFits(rect, middle, lines)) {
            best = middle;
            start = middle;
        } else {
            end = middle;
        }
    }

    const readableFullFitFloor = Math.max(
        lowerBound,
        comfortableFontSize * 0.7,
    );

    return best >= readableFullFitFloor ? best : comfortableFontSize;
}
function toggleFullscreen(state) {
    isFullscreen.value = state;
    step.value += 1;
}

const initialViewBox = computed(() => {
    return {
        x: 0,
        y: 0,
        width: svg.value.vbWidth,
        height: svg.value.vbHeight,
    };
});

function getAncestorIds(id) {
    const ancestors = [];
    let node = findNodeById(id);
    while (node && node.parentId) {
        const parent = findNodeById(node.parentId);
        if (!parent) break;
        ancestors.unshift(parent.id);
        node = parent;
    }
    return ancestors;
}

const isZoom = computed(() => drillStack.value.length > 0);

function resetDrillZoom() {
    currentSet.value = immutableDataset.value.slice();
    drillStack.value = [];
    emit('selectDatapoint', undefined);
}

function getCurrentZoomId() {
    return drillStack.value[drillStack.value.length - 1] ?? null;
}

function setZoomTarget(node, rect, seriesIndex) {
    drillStack.value = [...getAncestorIds(node.id), node.id];
    currentSet.value = [node];
    if (FINAL_CONFIG.value.events.datapointClick) {
        FINAL_CONFIG.value.events.datapointClick({
            datapoint: rect ?? node,
            seriesIndex,
        });
    }
    emit('selectDatapoint', rect ?? node);
}

function zoomOutOneLevel(rect, seriesIndex) {
    const currentZoomId = getCurrentZoomId();
    if (!currentZoomId) {
        resetDrillZoom();
        return;
    }
    const currentNode = findNodeById(currentZoomId);
    if (!currentNode?.parentId) {
        if (FINAL_CONFIG.value.events.datapointClick) {
            FINAL_CONFIG.value.events.datapointClick({
                datapoint: rect,
                seriesIndex,
            });
        }
        resetDrillZoom();
        return;
    }
    const parentNode = findNodeById(currentNode.parentId);
    if (!parentNode) {
        resetDrillZoom();
        return;
    }
    drillStack.value = [...getAncestorIds(parentNode.id), parentNode.id];
    currentSet.value = [parentNode];
    if (FINAL_CONFIG.value.events.datapointClick) {
        FINAL_CONFIG.value.events.datapointClick({
            datapoint: rect,
            seriesIndex,
        });
    }

    emit('selectDatapoint', rect);
}

function zoom(rect, seriesIndex) {
    if (!rect) {
        resetDrillZoom();
        return;
    }
    const node = findNodeById(rect.id);
    if (!node) return;
    const currentZoomId = getCurrentZoomId();
    if (currentZoomId === node.id) {
        zoomOutOneLevel(rect, seriesIndex);
        return;
    }

    setZoomTarget(node, rect, seriesIndex);
}

function isCurrentZoomTarget(rect) {
    if (!rect) return false;
    return getCurrentZoomId() === rect.id;
}

const breadcrumbs = computed(() => {
    const crumbs = [{ id: null, label: 'All' }];

    if (drillStack.value.length > 0) {
        let node = findNodeById(drillStack.value[drillStack.value.length - 1]);
        const path = [];
        while (node) {
            path.unshift(node);
            node = node.parentId ? findNodeById(node.parentId) : null;
        }
        for (const n of path) {
            crumbs.push({
                id: n.id,
                label: n.name,
                node: n,
            });
        }
    }
    return crumbs;
});

const selectedRect = shallowRef(null);

const legendTotal = computed(() =>
    immutableDataset.value.reduce((sum, node) => sum + node.value, 0),
);

function getLegendDisplay(el) {
    const cfg = cfgLegend.value;
    const value = cfg.showValue
        ? applyDataLabel(
              cfgLabels.value.formatter,
              el.value,
              dataLabel({
                  p: cfgLabels.value.prefix,
                  v: el.value,
                  s: cfgLabels.value.suffix,
                  r: cfg.roundingValue,
              }),
              { datapoint: el },
          )
        : '';
    let percentage = '';
    if (cfg.showPercentage) {
        percentage = segregated.value.includes(el.id)
            ? '- %'
            : `${isNaN(el.value / total.value) ? '-' : ((el.value / total.value) * 100).toFixed(cfg.roundingPercentage)}%`;
        if (cfg.showValue) percentage = ` (${percentage})`;
    }
    return `${el.name}${cfg.showPercentage || cfg.showValue ? ': ' : ''}${value}${percentage}`;
}

const legendSet = computed(() => {
    return immutableDataset.value
        .map((ds, i) => {
            return {
                ...ds,
                color:
                    convertColorToHex(ds.color) ||
                    customPalette.value[i] ||
                    palette[i] ||
                    palette[i % palette.length],
                shape: 'square',
            };
        })
        .sort((a, b) => b.value - a.value)
        .map((el, _i) => {
            return {
                ...el,
                proportion: el.value / legendTotal.value,
                isSegregated: segregated.value.includes(el.id),
                segregate: () => segregate(el),
                opacity: segregated.value.includes(el.id) ? 0.5 : 1,
                display: getLegendDisplay(el),
            };
        });
});

const legendConfig = computed(() => {
    return {
        cy: 'treemap-div-legend',
        backgroundColor: cfgLegend.value.backgroundColor,
        color: cfgLegend.value.color,
        fontSize: cfgLegend.value.fontSize,
        paddingBottom: 12,
        fontWeight: cfgLegend.value.bold ? 'bold' : '',
    };
});

const allSegregated = computed(
    () => segregated.value.length === legendSet.value.length,
);

function toggleLegend() {
    if (segregated.value.length) {
        segregated.value = [];
    } else {
        legendSet.value.forEach((l) => {
            segregated.value.push(l.id);
        });
    }
    emit(
        'selectLegend',
        immutableDataset.value.filter(
            (ds) => !segregated.value.includes(ds.id),
        ),
    );
}

function segregate(rect) {
    selectedRect.value = null;
    if (segregated.value.includes(rect.id)) {
        segregated.value = segregated.value.filter((s) => s !== rect.id);
    } else {
        if (segregated.value.length < props.dataset.length - 1) {
            segregated.value.push(rect.id);
        }
    }
    emit(
        'selectLegend',
        immutableDataset.value.filter(
            (ds) => !segregated.value.includes(ds.id),
        ),
    );
}

function validSeriesToToggle(name) {
    if (!immutableDataset.value.length) {
        if (debug.value) {
            console.warn('VueUiTreemap - There are no series to show.');
        }
        return null;
    }
    const dp = immutableDataset.value.find((d) => d.name === name);
    if (!dp) {
        if (debug.value) {
            console.warn(`VueUiTreemap - Series name not found "${name}"`);
        }
        return null;
    }
    return dp;
}

/**
 * Show the named series only if its visibility needs to change.
 * Unknown names leave visibility unchanged.
 *
 * @param {string} name - Series name matched by the component.
 * @returns {void}
 */
function showSeries(name) {
    const dp = validSeriesToToggle(name);
    if (dp === null) return;
    if (segregated.value.includes(dp.id)) {
        segregate({ id: dp.id });
    }
}

/**
 * Hide the named series only if its visibility needs to change.
 * Unknown names leave visibility unchanged.
 *
 * @param {string} name - Series name matched by the component.
 * @returns {void}
 */
function hideSeries(name) {
    const dp = validSeriesToToggle(name);
    if (dp === null) return;
    if (!segregated.value.includes(dp.id)) {
        segregate({ id: dp.id });
    }
}

function onTrapLeave({ datapoint, seriesIndex }) {
    selectedRect.value = null;
    isTooltip.value = false;
    activeTooltipIndex.value = null;
    tooltipTriggerMode.value = 'pointer';
    if (FINAL_CONFIG.value.events.datapointLeave) {
        FINAL_CONFIG.value.events.datapointLeave(
            entered?.datapoint.id === datapoint.id
                ? entered
                : { datapoint, seriesIndex },
        );
    }
    entered = null;
}

const dataTooltipSlot = ref(null);

// An animation makes the pointer leave an item which may be gone from the data:
// datapointLeave then reports what datapointEnter did.
let entered = null;

function useTooltip({ datapoint, seriesIndex, triggerMode = 'pointer' }) {
    if (allSegregated.value) return;
    if (triggerMode === 'pointer' && panZoomDragStart.value) return;

    if (FINAL_CONFIG.value.events.datapointEnter) {
        FINAL_CONFIG.value.events.datapointEnter({ datapoint, seriesIndex });
    }

    activeTooltipIndex.value = seriesIndex;
    tooltipTriggerMode.value = triggerMode;
    selectedRect.value = datapoint;
    entered = { datapoint, seriesIndex };
    dataTooltipSlot.value = {
        datapoint,
        seriesIndex,
        config: FINAL_CONFIG.value,
        series: datasetCopy.value,
    };

    const customFormat = cfgTooltip.value.customFormat;

    const formatted = isFunction(customFormat)
        ? customFormat(dataTooltipSlot.value)
        : undefined;
    if (typeof formatted === 'string') {
        tooltipContent.value = formatted;
    } else {
        let html = '';

        html += `<div data-cy="treemap-tooltip-name" style="width:100%;text-align:center;border-bottom:1px solid ${cfgTooltip.value.borderColor};padding-bottom:6px;margin-bottom:3px;">${datapoint.name}</div>`;

        html += `<div style="display:flex;flex-direction:row;gap:6px;align-items:center;"><svg viewBox="0 0 12 12" height="14" width="14"><rect data-cy="treemap-tooltip-marker" x="0" y="0" height="12" width="12" stroke="none" fill="${datapoint.color}"/></svg>`;

        html += `<b data-cy="treemap-tooltip-value">${applyDataLabel(
            cfgLabels.value.formatter,
            datapoint.value,
            dataLabel({
                p: cfgLabels.value.prefix,
                v: datapoint.value,
                s: cfgLabels.value.suffix,
                r: cfgTooltip.value.roundingValue,
            }),
            { datapoint, seriesIndex },
        )}</b>`;

        tooltipContent.value = `<div>${html}</div>`;
    }
    isTooltip.value = true;
}

const table = computed(() => {
    const head = squarified.value.map((ds) => {
        return {
            name: ds.name,
            color: ds.color,
        };
    });
    const body = squarified.value.map((ds) => ds.value);
    return { head, body };
});

function generateCsv(callback = null) {
    nextTick(() => {
        const labels = table.value.head.map((h, i) => {
            return [
                [h.name],
                [table.value.body[i]],
                [
                    isNaN(table.value.body[i] / total.value)
                        ? '-'
                        : (table.value.body[i] / total.value) * 100,
                ],
            ];
        });
        const tableXls = [
            [cfgChart.value.title.text],
            [cfgChart.value.title.subtitle.text],
            [[''], ['val'], ['%']],
        ].concat(labels);

        const csvContent = createCsvContent(tableXls);

        if (!callback) {
            downloadCsv({
                csvContent,
                title: cfgChart.value.title.text || 'vue-ui-treemap',
            });
        } else {
            callback(csvContent);
        }
    });
}

const dataTable = computed(() => {
    const head = [
        FINAL_CONFIG.value.table.columnNames.series,
        FINAL_CONFIG.value.table.columnNames.value,
        FINAL_CONFIG.value.table.columnNames.percentage,
    ];

    const body = table.value.head.map((h, i) => {
        const label = applyDataLabel(
            cfgLabels.value.formatter,
            table.value.body[i],
            dataLabel({
                p: cfgLabels.value.prefix,
                v: table.value.body[i],
                s: cfgLabels.value.suffix,
                r: FINAL_CONFIG.value.table.td.roundingValue,
            }),
        );
        return [
            {
                color: h.color,
                name: h.name,
                shape: 'square',
            },
            label,
            isNaN(table.value.body[i] / total.value)
                ? '-'
                : dataLabel({
                      v: (table.value.body[i] / total.value) * 100,
                      s: '%',
                      r: FINAL_CONFIG.value.table.td.roundingPercentage,
                  }),
        ];
    });

    const config = {
        th: {
            backgroundColor: FINAL_CONFIG.value.table.th.backgroundColor,
            color: FINAL_CONFIG.value.table.th.color,
            outline: FINAL_CONFIG.value.table.th.outline,
        },
        td: {
            backgroundColor: FINAL_CONFIG.value.table.td.backgroundColor,
            color: FINAL_CONFIG.value.table.td.color,
            outline: FINAL_CONFIG.value.table.td.outline,
        },
        breakpoint: FINAL_CONFIG.value.table.responsiveBreakpoint,
    };

    const colNames = [
        FINAL_CONFIG.value.table.columnNames.series,
        FINAL_CONFIG.value.table.columnNames.value,
    ];

    return {
        colNames,
        head,
        body,
        config,
    };
});

/**
 * Return the current squarified.
 * The result is the internal reactive value, not a defensive copy.
 *
 * @returns The current component data; treat it as read-only.
 */
function getData() {
    return squarified.value;
}

function toggleTable() {
    mutableConfig.value.showTable = !mutableConfig.value.showTable;
}

function toggleTooltip() {
    mutableConfig.value.showTooltip = !mutableConfig.value.showTooltip;
}

function toggleZoom() {
    mutableConfig.value.showZoom = !mutableConfig.value.showZoom;
}

const isAnnotator = ref(false);
function toggleAnnotator() {
    isAnnotator.value = !isAnnotator.value;
}

const active = computed(
    () => !isAnnotator.value && mutableConfig.value.showZoom,
);
const panZoomDragStart = ref(null);
const didPanZoomDrag = ref(false);
const PAN_ZOOM_DRAG_THRESHOLD = 4;

const {
    viewBox,
    resetZoom,
    isZoom: isPanZoom,
    setInitialViewBox,
    scale,
} = usePanZoom(
    svgRef,
    {
        x: initialViewBox.value.x,
        y: initialViewBox.value.y,
        width: Math.max(10, initialViewBox.value.width),
        height: Math.max(10, initialViewBox.value.height),
    },
    1,
    active,
);

const inverseScale = computed(() => 1 / scale.value);

const labelZoomFactor = computed(() => {
    return Math.min(
        1,
        cfgLabels.value.fontSizeZoomFactor / Math.max(scale.value, 0.0001),
    );
});

const labelZoomTransform = computed(() => `scale(${labelZoomFactor.value})`);

const shouldClipPanZoom = computed(() => {
    return mutableConfig.value.showZoom || isPanZoom.value;
});

watch(
    [
        () => initialViewBox.value.x,
        () => initialViewBox.value.y,
        () => initialViewBox.value.width,
        () => initialViewBox.value.height,
    ],
    () => {
        nextTick(() => {
            setInitialViewBox({
                x: initialViewBox.value.x,
                y: initialViewBox.value.y,
                width: Math.max(10, initialViewBox.value.width),
                height: Math.max(10, initialViewBox.value.height),
            });
        });
    },
    { immediate: true },
);

function onPanZoomPointerDown(event) {
    if (!active.value) return;
    if (event.button !== undefined && event.button !== 0) return;
    panZoomDragStart.value = {
        x: event.clientX,
        y: event.clientY,
    };
    didPanZoomDrag.value = false;
}

function onPanZoomPointerMove(event) {
    if (!active.value || !panZoomDragStart.value) return;

    const deltaX = event.clientX - panZoomDragStart.value.x;
    const deltaY = event.clientY - panZoomDragStart.value.y;

    if (Math.hypot(deltaX, deltaY) > PAN_ZOOM_DRAG_THRESHOLD) {
        didPanZoomDrag.value = true;
    }
}

function onPanZoomPointerUp() {
    panZoomDragStart.value = null;

    if (didPanZoomDrag.value) {
        clearTimeout(clickSuppressionTimer);
        clickSuppressionTimer = window.setTimeout(() => {
            didPanZoomDrag.value = false;
            clickSuppressionTimer = null;
        }, 0);
    }
}

function onRectClick(rect, seriesIndex) {
    if (didPanZoomDrag.value) return;
    zoom(rect, seriesIndex);
}

const activeCrumbIndex = ref(null);

function activateHomeIcon(id) {
    activeCrumbIndex.value = id;
}
function deactivateHomeIcon() {
    activeCrumbIndex.value = null;
}

const getImage = createChartImageGetter(
    treemapChart,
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
        parent: treemapChart,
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

const svgLegendItems = computed(() => {
    return legendSet.value.map((l) => ({
        ...l,
        name: l.display,
    }));
});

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

function getLabelMetrics(rect, seriesIndex, lines) {
    const fontSize = calcFontSize(rect, seriesIndex, lines);
    const { paddingX, paddingTop } = getLabelPadding(fontSize);
    const lineHeight = fontSize * 1.1;

    return {
        fontSize,
        paddingX,
        paddingTop,
        lineHeight,
    };
}

function getLabelTextColor(rect) {
    return adaptColorToBackground(rect.color ?? cfgChart.value.backgroundColor);
}

function getLabelLineMaxZoomFactor({ availableHeight, lineHeight, lineIndex }) {
    if (lineIndex === 0) {
        return Infinity;
    }

    const minimumAdaptedLineHeight = 0.0001;
    const maximumLineHeight = availableHeight / (lineIndex + 1);

    if (maximumLineHeight < minimumAdaptedLineHeight) {
        return -Infinity;
    }

    if (lineHeight <= 0) {
        return Infinity;
    }

    return maximumLineHeight / lineHeight;
}

function shouldAlwaysShowAllLabelLines() {
    return Number(cfgLabels.value.hideUnderProportion) === 0;
}

function getTreemapLabelZoomTransform(label) {
    const zoomFactor = labelZoomFactor.value;

    if (!label.alwaysShowAllLines) {
        return labelZoomTransform.value;
    }

    return `scale(${Math.min(zoomFactor, label.allLinesScaleCap)})`;
}

function buildTreemapLabel({ rect, seriesIndex }) {
    if (
        !rect ||
        !cfgLabels.value.showDefaultLabels ||
        !shouldShowNodeLabel(rect)
    ) {
        return null;
    }

    const lines = getFullLabelLines(rect, seriesIndex).map((line) =>
        String(line ?? ''),
    );
    const { fontSize, paddingX, paddingTop, lineHeight } = getLabelMetrics(
        rect,
        seriesIndex,
        lines,
    );
    const textColor = getLabelTextColor(rect);
    const textBox = getTreemapTextBoxForFontSize(rect, fontSize);

    if (!lines.some(Boolean) || textBox.width <= 0 || textBox.height <= 0) {
        return null;
    }

    const alwaysShowAllLines = shouldAlwaysShowAllLabelLines();
    const allLinesScaleCap = alwaysShowAllLines
        ? Math.max(
              0.0001,
              Math.min(
                  1,
                  textBox.height / Math.max(lines.length * lineHeight, 0.0001),
              ),
          )
        : 1;

    const clipId = `treemap_clip_${uid.value}_${rect.id}`;

    const clipX = rect.x0;
    const clipY = rect.y0;
    const clipWidth = Math.max(getWidth(rect), 0);
    const clipHeight = Math.max(getHeight(rect), 0);

    return {
        key: getTreemapLabelCacheKey(rect),
        clipId,
        clipX,
        clipY,
        clipWidth,
        clipHeight,
        translate: `translate(${rect.x0}, ${rect.y0})`,
        alwaysShowAllLines,
        allLinesScaleCap,
        lines: lines.map((line, index) => ({
            key: `${rect.id}_${index}`,
            text: line,
            x: paddingX,
            y: paddingTop + lineHeight * index,
            maxZoomFactor: getLabelLineMaxZoomFactor({
                availableHeight: textBox.height,
                lineHeight,
                lineIndex: index,
            }),
            fill: textColor,
            fontSize,
            fontFamily: FINAL_CONFIG.value.style.fontFamily,
            fontWeight: index === 0 ? 500 : 400,
        })),
    };
}

function getTreemapLabelCacheKey(rect) {
    return `${rect.id}`;
}

const treemapLabels = computed(() => {
    if (
        slots.rect ||
        loading.value ||
        !cfgLabels.value.showDefaultLabels ||
        allSegregated.value
    ) {
        return [];
    }

    return squarified.value
        .map((rect, seriesIndex) => {
            if (!rect.showLabel) return null;

            return buildTreemapLabel({
                rect,
                seriesIndex,
            });
        })
        .filter(Boolean);
});

/***************************************************************************************************
 * Animation, when drilling or toggling series
 *
 * CSS can move a rect, but not the ones entering or leaving, nor the labels.
 * Only what is drawn is animated: squarified always holds the final layout.
 **************************************************************************************************/
const animation = shallowRef(null);
let currentTransition = null;

const {
    canAnimate,
    start: startAnimation,
    stop: stopAnimation,
    settled,
    isSettling,
} = useFrameAnimation({
    isEnabled: () =>
        transitionEnabled.value && !loading.value && readyTeleport.value,
    onStop: () => {
        animation.value = null;
        currentTransition = null;
    },
});

// CSS and frame by frame animations would add up
const isCssTransition = computed(
    () => transitionEnabled.value && !animation.value && !isSettling.value,
);

function createDrawnItems(rects, labels) {
    const labelsById = new Map(labels.map((label) => [label.key, label]));
    return rects.map((rect, seriesIndex) => {
        const label = labelsById.get(getTreemapLabelCacheKey(rect));
        return {
            rect,
            seriesIndex,
            label,
            fontSize: slots.rect
                ? calcFontSize(rect, seriesIndex)
                : label?.lines[0]?.fontSize,
        };
    });
}

const drawnRects = computed(
    () =>
        animation.value?.items ??
        squarified.value.map((rect, seriesIndex) => ({ rect, seriesIndex })),
);

const drawnLabels = computed(() => {
    if (!animation.value) return treemapLabels.value;
    return animation.value.items
        .filter(({ label, labelOpacity }) => label && labelOpacity > 0)
        .map(({ rect, label, fontSize, labelFontSize, labelOpacity }) => ({
            ...label,
            opacity: labelOpacity,
            clipX: rect.x0,
            clipY: rect.y0,
            clipWidth: getWidth(rect),
            clipHeight: getHeight(rect),
            translate: `translate(${rect.x0}, ${rect.y0}) scale(${fontSize / labelFontSize})`,
        }));
});

// Identifies what is displayed: a change of the layout alone does not animate
const viewKey = computed(() =>
    JSON.stringify([segregated.value, getCurrentZoomId()]),
);
let previousZoomId = null;

function hasSameRects(items, rects) {
    const ids = new Set(items.map(({ rect }) => rect.id));
    return ids.size === rects.length && rects.every((rect) => ids.has(rect.id));
}

// Once mounted, not to compute the layout before the first render
onMounted(() => {
    watch(
        [squarified, treemapLabels, viewKey],
        (
            [rects, labels, key],
            [previousRects, previousLabels, previousKey],
        ) => {
            const zoomId = getCurrentZoomId();

            if (key !== previousKey) {
                const anchorIds = [zoomId, previousZoomId];
                previousZoomId = zoomId;
                if (!canAnimate()) {
                    stopAnimation();
                    return;
                }
                // Start from the rects on screen when interrupting an animation
                const from =
                    animation.value?.items ??
                    createDrawnItems(previousRects, previousLabels);
                const to = createDrawnItems(rects, labels);
                const isIn = (items, id) =>
                    items.some(({ rect }) => rect.id === id);
                const anchorId =
                    anchorIds.find(
                        (id) => id && isIn(from, id) && isIn(to, id),
                    ) ?? null;
                currentTransition = {
                    from,
                    to,
                    anchorId,
                    items: createRectTransition({ from, to, anchorId }),
                };
                startAnimation((progress) => {
                    animation.value = {
                        items: interpolateRectTransition(
                            currentTransition.items,
                            progress,
                        ),
                        // Rects following a zoom go past the edges of the chart
                        clip: anchorId !== null,
                    };
                });
                return;
            }

            if (!currentTransition) return;

            // The breadcrumbs shown by a drill resize the chart: adjust the target
            if (canAnimate() && hasSameRects(currentTransition.to, rects)) {
                const { from, anchorId } = currentTransition;
                const to = createDrawnItems(rects, labels);
                currentTransition = {
                    from,
                    to,
                    anchorId,
                    items: createRectTransition({ from, to, anchorId }),
                };
                return;
            }
            stopAnimation();
        },
    );
});

let treemapMeasureCanvas;

function getTreemapMeasureContext() {
    if (typeof document === 'undefined') {
        return null;
    }

    if (!treemapMeasureCanvas) {
        treemapMeasureCanvas = document.createElement('canvas');
    }

    return treemapMeasureCanvas.getContext('2d');
}

function measureTreemapTextWidth(text, fontSize, fontWeight = 400) {
    const context = getTreemapMeasureContext();

    if (!context) {
        return text.length * fontSize * 0.6;
    }

    context.font = `${fontWeight} ${fontSize}px ${FINAL_CONFIG.value.style.fontFamily}`;
    return context.measureText(String(text)).width;
}

function getSafeRadius(rect) {
    const r = cfgLayout.value.rects.borderRadius;
    const w = getWidth(rect);
    const h = getHeight(rect);
    return Math.min(r, Math.min(w, h) / 6);
}

async function copyAlt() {
    await emitCopyAlt(
        emit,
        () => FINAL_CONFIG.value.userOptions.callbacks.altCopy,
        () => ({
            config: FINAL_CONFIG.value,
            dataset: squarified.value,
        }),
    );
}

/***************************************************************************************************
 * a11y
 **************************************************************************************************/
function onSvgFocus() {
    activeTooltipIndex.value = null;
    isFocus.value = true;
}

function onSvgBlur() {
    activeTooltipIndex.value = null;
    tooltipTriggerMode.value = 'pointer';
    isTooltip.value = false;
    selectedRect.value = null;
    isFocus.value = false;
}

function onSvgKeydown(event) {
    if (!svgRef.value || isAnnotator.value) return;
    if (document.activeElement !== svgRef.value) return;
    if (!squarified.value.length) return;
    if (allSegregated.value) return;

    const isPreviousKey = ['ArrowLeft', 'ArrowUp'].includes(event.key);
    const isNextKey = ['ArrowRight', 'ArrowDown'].includes(event.key);
    const isActivationKey = event.key === 'Enter' || event.key === ' ';
    const isEscapeKey = event.key === 'Escape';

    if (!isPreviousKey && !isNextKey && !isActivationKey && !isEscapeKey)
        return;

    event.preventDefault();
    event.stopPropagation();

    if (isEscapeKey) {
        activeTooltipIndex.value = null;
        tooltipTriggerMode.value = 'pointer';
        isTooltip.value = false;
        selectedRect.value = null;
        return;
    }

    if (isActivationKey) {
        if (activeTooltipIndex.value === null) return;

        const rect = squarified.value[activeTooltipIndex.value];
        if (!rect) return;

        zoom(rect, activeTooltipIndex.value);
        return;
    }

    let nextIndex = activeTooltipIndex.value;

    const hoveredVisibleIndex = selectedRect.value
        ? squarified.value.findIndex(
              (rect) => rect.id === selectedRect.value.id,
          )
        : null;

    const hasValidActiveIndex =
        nextIndex !== null &&
        nextIndex >= 0 &&
        nextIndex < squarified.value.length;

    const hasValidHoveredIndex =
        hoveredVisibleIndex !== null &&
        hoveredVisibleIndex >= 0 &&
        hoveredVisibleIndex < squarified.value.length;

    if (!hasValidActiveIndex) {
        if (hasValidHoveredIndex) {
            nextIndex = isNextKey
                ? hoveredVisibleIndex + 1
                : hoveredVisibleIndex - 1;

            if (nextIndex >= squarified.value.length) {
                nextIndex = 0;
            }

            if (nextIndex < 0) {
                nextIndex = squarified.value.length - 1;
            }
        } else if (isNextKey) {
            nextIndex = 0;
        } else {
            nextIndex = squarified.value.length - 1;
        }
    } else if (isNextKey) {
        nextIndex += 1;
        if (nextIndex >= squarified.value.length) {
            nextIndex = 0;
        }
    } else if (isPreviousKey) {
        nextIndex -= 1;
        if (nextIndex < 0) {
            nextIndex = squarified.value.length - 1;
        }
    }

    const rect = squarified.value[nextIndex];
    if (!rect) return;

    setKeyboardTooltipPositionFromIndex(nextIndex);
    useTooltip({
        datapoint: rect,
        seriesIndex: nextIndex,
        triggerMode: 'keyboard',
    });
}

function setKeyboardTooltipPositionFromIndex(index) {
    if (!Number.isFinite(index)) return;
    if (!svgRef.value) return;

    const rect = squarified.value[index];
    if (!rect) return;

    const svgX = rect.x0 + getWidth(rect) / 2;
    const svgY = rect.y0 + getHeight(rect) / 2;

    const box = svgRef.value.getBoundingClientRect();

    tooltipA11yPosition.value = {
        x:
            box.left +
            ((svgX - viewBox.value.x) / viewBox.value.width) * box.width,
        y:
            box.top +
            ((svgY - viewBox.value.y) / viewBox.value.height) * box.height,
    };
}

const a11yTable = computed(() => {
    const headers = dataTable.value?.colNames ?? [];
    const rows = dataTable.value?.body ?? [];
    return { headers, rows };
});

const textColor = computed(() => cfgChart.value.color);

const settledExports = {
    pdf: settled(generatePdf),
    callback: settled(() => {}),
    image: settled(onGenerateImage),
    svg: settled(generateSvg),
};

defineExpose({
    getData,
    getImage: settled(getImage),
    generateCsv,
    generateImage: settled(generateImage),
    generateSvg: settled(generateSvg),
    generatePdf: settled(generatePdf),
    hideSeries,
    showSeries,
    toggleTable,
    toggleTooltip,
    toggleZoom,
    toggleAnnotator,
    toggleFullscreen,
    resetZoom,
    copyAlt,
});
const annotationViewport = computed(() =>
    createPanZoomAnnotationViewport(
        FINAL_CONFIG.value.userOptions?.annotator?.followZoom,
        viewBox.value,
    ),
);
</script>

<template>
    <div
        ref="treemapChart"
        :class="`vue-data-ui-component vue-ui-treemap ${isFullscreen ? 'vue-data-ui-wrapper-fullscreen' : ''} ${FINAL_CONFIG.useCssAnimation ? '' : 'vue-ui-dna'}`"
        :style="`font-family:${FINAL_CONFIG.style.fontFamily};width:100%; ${FINAL_CONFIG.responsive ? 'height: 100%;' : ''} text-align:center;background:${cfgChart.backgroundColor}`"
        :id="`treemap_${uid}`"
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
            :followZoom="FINAL_CONFIG.userOptions?.annotator?.followZoom"
            :annotationViewport="annotationViewport"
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
                        cy: 'treemap-div-title',
                        ...cfgChart.title,
                    },
                    subtitle: {
                        cy: 'treemap-div-subtitle',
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
            :chartElement="treemapChart"
            v-bind="
                getUserOptionsProps(
                    cfgUserOptions,
                    'pdf csv img svg table fullscreen altCopy annotator zoom',
                )
            "
            :isAnnotation="isAnnotator"
            :tableDialog="FINAL_CONFIG.table.useDialog"
            :isCursorPointer="isCursorPointer"
            :isZoom="mutableConfig.showZoom"
            @toggleFullscreen="toggleFullscreen"
            @beforeCapture="settledExports.callback"
            @generatePdf="settledExports.pdf"
            @generateCsv="generateCsv"
            @generateImage="settledExports.image"
            @generateSvg="settledExports.svg"
            @toggleTable="toggleTable"
            @toggleTooltip="toggleTooltip"
            @toggleAnnotator="toggleAnnotator"
            @toggleZoom="toggleZoom"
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
                    'menuIcon optionTooltip optionPdf optionCsv optionImg optionSvg optionTable optionFullscreen optionAnnotator optionZoom optionAltCopy custom-menu-before custom-menu-after',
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
            class="vue-ui-treemap-breadcrumbs"
            v-if="breadcrumbs.length > 1"
            data-dom-to-png-ignore
            ref="breadcrumbsNav"
        >
            <span
                v-for="(crumb, i) in breadcrumbs"
                role="button"
                :tabindex="i < breadcrumbs.length - 1 ? 0 : undefined"
                :key="crumb.id || 'root'"
                @click="
                    i === breadcrumbs.length - 1 ? () => {} : zoom(crumb.node)
                "
                @keydown.enter.prevent="
                    i === breadcrumbs.length - 1 ? undefined : zoom(crumb.node)
                "
                @keydown.space.prevent="
                    i === breadcrumbs.length - 1 ? undefined : zoom(crumb.node)
                "
                class="vue-ui-treemap-crumb"
                :data-last-crumb="i === breadcrumbs.length - 1"
                :style="{
                    color: cfgChart.color,
                    cursor: isCursorPointer ? 'pointer' : 'default',
                }"
                @mouseenter="activateHomeIcon(i)"
                @mouseleave="deactivateHomeIcon"
                @focus="activateHomeIcon(i)"
                @blur="deactivateHomeIcon"
            >
                <span class="vue-ui-treemap-crumb-unit">
                    <span class="vue-ui-treemap-crumb-unit-label">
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
                        v-if="i < breadcrumbs.length - 1"
                        class="vue-ui-treemap-crumb-unit-arrow"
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
                    'vue-data-ui-zoom-plus': !isZoom,
                    'vue-data-ui-zoom-minus': isZoom,
                    'vue-data-ui-no-transition': !transitionEnabled,
                    loading: loading,
                }"
                data-cy="treemap-svg"
                :viewBox="`${viewBox.x} ${viewBox.y} ${viewBox.width <= 0 ? 10 : viewBox.width} ${viewBox.height <= 0 ? 10 : viewBox.height}`"
                :style="`max-width:100%; overflow:${shouldClipPanZoom || animation?.clip ? 'hidden' : 'visible'}; background:transparent;color:${cfgChart.color}`"
                tabindex="0"
                @focus="onSvgFocus"
                @blur="onSvgBlur"
                @keydown="onSvgKeydown"
                @pointerdown="onPanZoomPointerDown"
                @pointermove="onPanZoomPointerMove"
                @pointerup="onPanZoomPointerUp"
                @pointercancel="onPanZoomPointerUp"
                @pointerleave="onPanZoomPointerUp"
            >
                <PackageVersion />
                <slot
                    name="svg-underlayer"
                    v-bind="{
                        svg,
                        isZoom,
                        rect: selectedRect,
                        config: FINAL_CONFIG,
                        isPrintingImg:
                            isPrinting || isImaging || isCallbackImaging,
                        isPrintingSvg: isCallbackSvg,
                    }"
                />

                <g v-for="{ rect } in drawnRects" :key="`tgrad_${rect.id}`">
                    <defs v-if="cfgLayout.rects.gradient.show">
                        <DefGrad
                            t="radial"
                            :id="`tgrad_${rect.id}`"
                            gradientTransform="translate(-1, -1.000001) scale(2, 2)"
                            :stops="[
                                ['18%', rect.color, 1],
                                [
                                    '100%',
                                    lightenHexColor(
                                        rect.color,
                                        cfgLayout.rects.gradient.intensity /
                                            100,
                                    ),
                                    1,
                                ],
                            ]"
                        />
                    </defs>
                </g>

                <!-- PARENT WRAPPERS -->
                <g>
                    <g
                        v-for="{ rect, seriesIndex: i } in drawnRects"
                        :key="`rect_${rect.id}_${rect.depth}`"
                    >
                        <rect
                            data-cy="datapoint-rect"
                            :x="rect.x0"
                            :y="rect.y0"
                            :height="getHeight(rect)"
                            :width="getWidth(rect)"
                            :fill="
                                isSafari
                                    ? (rect.color ?? cfgChart.backgroundColor)
                                    : cfgLayout.rects.gradient.show
                                      ? allSegregated
                                          ? cfgChart.backgroundColor
                                          : `url(#tgrad_${rect.id})`
                                      : (rect.color ?? cfgChart.backgroundColor)
                            "
                            :rx="
                                scale > 1
                                    ? getSafeRadius(rect) * inverseScale
                                    : getSafeRadius(rect)
                            "
                            :stroke="
                                selectedRect && selectedRect.id === rect.id
                                    ? cfgLayout.rects.selected.stroke
                                    : cfgLayout.rects.stroke
                            "
                            :stroke-width="getStrokeWidth(rect)"
                            @click.stop="onRectClick(rect, i)"
                            @mouseenter="
                                () =>
                                    useTooltip({
                                        datapoint: rect,
                                        seriesIndex: i,
                                        triggerMode: 'pointer',
                                    })
                            "
                            @mouseleave="
                                onTrapLeave({ datapoint: rect, seriesIndex: i })
                            "
                            :style="`opacity:${selectedRect ? (selectedRect.id === rect.id ? 1 : cfgLayout.rects.selected.unselectedOpacity) : 1};${animation ? 'pointer-events:none' : ''}`"
                            :class="[
                                'vue-ui-treemap-rect',
                                isCssTransition ? 'vue-data-ui-transition' : '',
                                isCurrentZoomTarget(rect)
                                    ? 'vue-data-ui-zoom-minus'
                                    : 'vue-data-ui-zoom-plus',
                            ]"
                        />
                    </g>

                    <g
                        v-for="label in drawnLabels"
                        :key="label.key"
                        :opacity="label.opacity"
                        style="pointer-events: none"
                    >
                        <defs>
                            <clipPath
                                :id="label.clipId"
                                clipPathUnits="userSpaceOnUse"
                            >
                                <rect
                                    :class="{
                                        'vue-data-ui-transition':
                                            isCssTransition,
                                    }"
                                    :x="label.clipX"
                                    :y="label.clipY"
                                    :width="label.clipWidth"
                                    :height="label.clipHeight"
                                />
                            </clipPath>
                        </defs>
                        <g :clip-path="`url(#${label.clipId})`">
                            <g :transform="label.translate">
                                <g
                                    :class="{
                                        'vue-data-ui-transition':
                                            isCssTransition,
                                    }"
                                    :transform="
                                        getTreemapLabelZoomTransform(label)
                                    "
                                >
                                    <template
                                        v-for="line in label.lines"
                                        :key="line.key"
                                    >
                                        <text
                                            v-if="
                                                line.text &&
                                                (label.alwaysShowAllLines ||
                                                    labelZoomFactor <=
                                                        line.maxZoomFactor)
                                            "
                                            :x="line.x"
                                            :y="line.y"
                                            :fill="line.fill"
                                            :font-size="line.fontSize"
                                            :font-family="line.fontFamily"
                                            :font-weight="line.fontWeight"
                                            :class="{
                                                'vue-data-ui-transition':
                                                    isCssTransition,
                                            }"
                                            text-anchor="start"
                                            dominant-baseline="text-before-edge"
                                        >
                                            {{ line.text }}
                                        </text>
                                    </template>
                                </g>
                            </g>
                        </g>
                    </g>

                    <g v-if="$slots.rect">
                        <g
                            v-for="{
                                rect,
                                seriesIndex: i,
                                fontSize,
                            } in drawnRects"
                            :key="`slot_${rect.id}_${rect.depth}`"
                        >
                            <foreignObject
                                :x="rect.x0"
                                :y="rect.y0"
                                :height="getHeight(rect)"
                                :width="getWidth(rect)"
                                class="vue-ui-treemap-cell-foreignObject"
                                style="pointer-events: none; overflow: hidden"
                            >
                                <div
                                    :style="{
                                        width: '100%',
                                        height: '100%',
                                        overflow: 'hidden',
                                    }"
                                    class="vue-ui-treemap-cell"
                                >
                                    <slot
                                        v-if="!loading"
                                        name="rect"
                                        v-bind="{
                                            rect: {
                                                ...rect,
                                                height: getHeight(rect),
                                                width: getWidth(rect),
                                                isSelected: !selectedRect
                                                    ? true
                                                    : selectedRect.id ===
                                                      rect.id,
                                            },
                                            shouldShow:
                                                shouldShowLabelByProportion(
                                                    rect,
                                                ) || isZoom,
                                            fontSize:
                                                fontSize ??
                                                calcFontSize(rect, i),
                                            isZoom,
                                            textColor: adaptColorToBackground(
                                                rect.color,
                                            ),
                                        }"
                                    />
                                </div>
                            </foreignObject>
                        </g>
                    </g>
                </g>

                <slot
                    name="svg"
                    v-bind="{
                        svg,
                        isZoom,
                        rect: selectedRect,
                        config: FINAL_CONFIG,
                        isPrintingImg:
                            isPrinting || isImaging || isCallbackImaging,
                        isPrintingSvg: isCallbackSvg,
                    }"
                />
            </svg>

            <div v-if="isPanZoom" data-dom-to-png-ignore class="reset-wrapper">
                <slot name="reset-action" :reset="resetZoom">
                    <button
                        data-cy-reset
                        tabindex="0"
                        role="button"
                        class="vue-data-ui-refresh-button"
                        :style="{
                            background: cfgChart.backgroundColor,
                            cursor: isCursorPointer ? 'pointer' : 'default',
                        }"
                        @click="resetZoom(true)"
                    >
                        <BaseIcon name="refresh" :stroke="cfgChart.color" />
                    </button>
                </slot>
            </div>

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
                        :id="`treemap_legend_${uid}`"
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
            :parent="treemapChart"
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

.vue-ui-treemap * {
    transition: unset;
}

.vue-ui-treemap {
    user-select: none;
    position: relative;
}

.vue-ui-treemap-cell-default {
    text-align: left;
}

.vue-ui-treemap-cell {
    pointer-events: none;
    padding: 3px;
}

.vue-ui-treemap-cell-foreignObject {
    overflow: hidden;
    pointer-events: none;
}

.vue-ui-treemap-cell {
    height: 100%;
    overflow: hidden;
    width: 100%;
}

.vue-ui-treemap-zoom-info {
    pointer-events: none;
    position: absolute;
    top: 0;
    left: 0;
    height: 100%;
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
}

.reset-wrapper {
    display: flex;
    flex-direction: row;
    align-items: center;
    justify-content: center;
    padding: 0 24px;
    height: 40px;
    position: absolute;
    bottom: 12px;
    right: 0;
}

.vue-data-ui-refresh-button {
    outline: none;
    border: none;
    background: transparent;
    height: 36px;
    width: 36px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 50%;
    transition: transform 0.2s ease-in-out;
    transform-origin: center;
    &:focus {
        outline: 1px solid v-bind(textColor);
    }
    &:hover {
        transform: rotate(-90deg);
    }
}

.vue-ui-treemap-breadcrumbs {
    display: flex;
    flex-wrap: nowrap;
    overflow-x: auto;
    padding: 0.5rem 1rem;
    gap: 0.5rem;
    scrollbar-width: none;
}
.vue-ui-treemap-breadcrumbs::-webkit-scrollbar {
    display: none;
}

.vue-ui-treemap-crumb {
    flex-shrink: 1;
    min-width: 40px;
}

.vue-ui-treemap-crumb-unit-label {
    flex-shrink: 1;
    min-width: 0;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}

.vue-ui-treemap-crumb-unit-arrow {
    min-width: 12px;
}

.vue-ui-treemap-crumb[data-last-crumb='true'] {
    pointer-events: none;
    cursor: default;
    font-weight: bold;
}

.vue-ui-treemap-crumb:hover .vue-ui-treemap-crumb-unit-label {
    text-decoration: underline;
}

.vue-ui-treemap-crumb-unit {
    display: flex;
    flex-direction: row;
    align-items: center;
    gap: 3px;
}

svg:focus {
    outline: none;
}

svg:focus-visible,
.vue-ui-treemap-crumb:focus-visible {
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

.vue-data-ui-transition {
    transition: all 0.2s ease-in-out;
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
