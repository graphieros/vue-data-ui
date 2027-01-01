declare module 'vue-data-ui' {
    import type {
        Ref,
        DefineComponent,
        VNodeChild,
        Component,
        ComputedRef,
    } from 'vue';

    export type VueUiGraphId = string | number;
    export type VueUiGraphNode = {
        id: VueUiGraphId;
        label?: string;
        group?: string | number;
        value?: number;
        color?: string;
        radius?: number;
        x?: number;
        y?: number;
        fixed?: boolean;
        metadata?: unknown;
    };
    export type VueUiGraphLink = {
        source: VueUiGraphId;
        target: VueUiGraphId;
        value?: number;
        color?: string;
        width?: number;
        label?: string;
        directed?: boolean;
        metadata?: unknown;
    };

    export type VueUiGraphDataset = {
        nodes: VueUiGraphNode[];
        links: VueUiGraphLink[];
    };

    export type VueUiGraphEvent = (payload: {
        datapoint: VueUiGraphNode;
        seriesIndex: number;
    }) => void;

    export type VueUiGraphConfig = {
        devHints?: DevHints;
        skeletonDataset?: VueUiGraphDataset;
        skeletonConfig?: VueUiGraphConfig;
        events?: {
            datapointEnter?: VueUiGraphEvent | null;
            datapointLeave?: VueUiGraphEvent | null;
            datapointClick?: VueUiGraphEvent | null;
        };
        a11y?: { translations?: { keyboardNavigation?: string } };
        responsive?: boolean;
        theme?: string;
        loading?: boolean;
        debug?: boolean;
        customPalette?: string[];
        style?: {
            chart?: {
                width?: number;
                height?: number;
                padding?: number;
                backgroundColor?: string;
                color?: string;
                fontFamily?: string;
                title?: ChartTitle;
                controls?: ChartZoomControls;
                nodes?: {
                    radius?: number;
                    minRadius?: number;
                    maxRadius?: number;
                    sizeByValue?: boolean;
                    sizeByDegree?: boolean;
                    colorByGroup?: boolean;
                    color?: string;
                    opacity?: number;
                    strokeWidth?: number;
                    stroke?: string;
                    gradient?: boolean;
                    gradientColor?: string;
                    glow?: { show?: boolean; blur?: number; opacity?: number };
                    hover?: { stroke?: string; strokeWidth?: number };
                    selected?: { stroke?: string; strokeWidth?: number };
                    labels?: {
                        strokeWidth?: number;
                        show?: boolean;
                        fontSize?: number;
                        color?: string;
                        position?: 'top' | 'bottom';
                        offsetY?: number;
                        hoverOnly?: boolean;
                        selectedOnly?: boolean;
                        maxCount?: number;
                        minZoom?: number;
                        maxLength?: number;
                    };
                };
                links?: {
                    color?: string;
                    opacity?: number;
                    width?: number;
                    widthByValue?: boolean;
                    maxWidth?: number;
                    arrows?: { show?: boolean; showOnHover?: boolean };
                    pulses?: {
                        show?: boolean;
                        showOnHover?: boolean;
                        reverse?: boolean;
                        color?: string;
                        colorBySource?: boolean;
                        radius?: number;
                        opacity?: number;
                        duration?: number;
                    };
                    glow?: boolean;
                };
            };
        };
        layout?: {
            chargeStrength?: number;
            linkDistance?: number;
            linkStrength?: number;
            centerStrength?: number;
            collisionPadding?: number;
            friction?: number;
            clusterStrength?: number;
            iterations?: number;
            strength?: number;
            theta?: number;
        };
        interaction?: {
            zoom?: {
                enabled?: boolean;
                min?: number;
                max?: number;
                fitOnDoubleClick?: boolean;
            };
            pan?: { enabled?: boolean };
            drag?: { enabled?: boolean; pinOnRelease?: boolean };
            highlight?: {
                enabled?: boolean;
                neighbors?: boolean;
                keepSelection?: boolean;
                dimOpacity?: number;
            };
        };
        tooltip?: ChartTooltip & {
            showMetadata?: boolean;
            customFormat?:
                | ((scope: VueUiGraphTooltipSlotProps) => string)
                | null;
        };
        animation?: { enabled?: boolean; duration?: number };
        userOptions?: ChartUserOptions<VueUiGraphDataset, VueUiGraphConfig>;
        table?: {
            show?: boolean;
            useDialog?: boolean;
            responsiveBreakpoint?: number;
            columnNames?: Partial<
                Record<
                    | 'nodes'
                    | 'links'
                    | 'id'
                    | 'label'
                    | 'group'
                    | 'value'
                    | 'connections'
                    | 'source'
                    | 'target'
                    | 'directed'
                    | 'metadata',
                    string
                >
            >;
            th?: ChartTableCell;
            td?: ChartTableCell;
        };
        viewport?: {
            initialFit?: boolean;
            fitOnResize?: boolean;
            fitOnUpdate?: boolean;
        };
        performance?: {
            effectThreshold?: number;
            stepsPerFrame?: number;
            nodeBatchThreshold?: number;
        };
    };

    export type VueUiGraphViewport = {
        x: number;
        y: number;
        k: number;
    };

    export type VueUiGraphTooltipSlotProps = {
        datapoint: VueUiGraphNode;
        node: VueUiGraphNode | null;
        connections?: number;
        config: VueUiGraphConfig;
    };

    export type VueUiGraphExpose = {
        copyAlt(): Promise<void>;
        zoomIn(): void;
        zoomOut(): void;
        resetZoom(): void;
        fitToView(): void;
        focusNode(id: VueUiGraphId): void;
        resetLayout(): void;
        getData(): VueUiGraphDataset;
        getImage(options?: { scale?: number }): Promise<
            | {
                  imageUri: string;
                  base64: string;
                  title: string;
                  width: number;
                  height: number;
                  aspectRatio: number;
              }
            | undefined
        >;
        generateImage(): Promise<unknown>;
        generatePdf(): Promise<unknown>;
        generateSvg(options?: { isCb: boolean }): Promise<void>;
        generateCsv(callback?: ((content: string) => void) | null): string;
        toggleTable(): void;
        toggleFullscreen(state: boolean): void;
        toggleZoom(): void;
        toggleTooltip(): void;
        toggleAnnotator(): void;
    };

    export type VueUiGraphProps = {
        dataset?: VueUiGraphDataset;
        config?: VueUiGraphConfig;
    };

    export type VueUiGraphEmits = {
        copyAlt: (
            args: AltCopyArgs<VueUiGraphDataset, VueUiGraphConfig>,
        ) => void;
        selectNode: (node: VueUiGraphNode | null) => void;
        hoverNode: (node: VueUiGraphNode | null) => void;
        zoom: (viewport: VueUiGraphViewport) => void;
        zoomReset: (viewport: VueUiGraphViewport) => void;
        layoutStart: () => void;
        layoutEnd: (dataset: VueUiGraphDataset) => void;
    };
    const VueUiGraphBase: DefineComponent<
        VueUiGraphProps,
        {},
        {},
        {},
        {},
        {},
        {},
        VueUiGraphEmits
    >;

    export const VueUiGraph: typeof VueUiGraphBase & {
        new (): VueUiGraphExpose & {
            $slots: CommonAnnotatorSlots & {
                optionAltCopy?: () => VNodeChild;
                hint?: (props: {
                    hint: string;
                    isVisible: boolean;
                }) => VNodeChild;
                menuIcon?: (props: VueUiMenuIconSlotProps) => VNodeChild;
                optionPdf?: () => VNodeChild;
                optionImg?: () => VNodeChild;
                optionSvg?: () => VNodeChild;
                optionCsv?: () => VNodeChild;
                optionTable?: () => VNodeChild;
                optionTooltip?: () => VNodeChild;
                optionAnnotator?: (
                    props: VueUiOptionAnnotatorSlotProps,
                ) => VNodeChild;
                optionZoom?: (props: {
                    toggleZoom: () => void;
                    isZoomLocked: boolean;
                }) => VNodeChild;
                optionFullscreen?: (
                    props: VueUiOptionFullscreenSlotProps,
                ) => VNodeChild;
                'custom-menu-before'?: () => VNodeChild;
                'custom-menu-after'?: () => VNodeChild;
                'tooltip-before'?: (
                    props: VueUiGraphTooltipSlotProps,
                ) => VNodeChild;
                'tooltip-after'?: (
                    props: VueUiGraphTooltipSlotProps,
                ) => VNodeChild;
                tooltip?: (props: VueUiGraphTooltipSlotProps) => VNodeChild;
                node?: (props: {
                    node: VueUiGraphNode;
                    radius: number;
                    color: string;
                    selected: boolean;
                    hovered: boolean;
                }) => VNodeChild;
                svg?: (props: {
                    nodes: VueUiGraphNode[];
                    links: unknown[];
                    config: VueUiGraphConfig;
                    viewport: VueUiGraphViewport;
                }) => VNodeChild;
                'svg-underlayer'?: (props: {
                    nodes: VueUiGraphNode[];
                    links: unknown[];
                    config: VueUiGraphConfig;
                    viewport: VueUiGraphViewport;
                }) => VNodeChild;
                'chart-background'?: (props: {
                    width: number;
                    height: number;
                    config: VueUiGraphConfig;
                }) => VNodeChild;
                watermark?: (props: {
                    width: number;
                    height: number;
                }) => VNodeChild;
                skeleton?: () => VNodeChild;
                source?: () => VNodeChild;
            };
        };
    };

    export type VueUiUnknownObj = {
        [key: string]: unknown;
    };

    export type AnyVueComponent = DefineComponent<any, any, any, any>;

    export type VueDataUiLoader = () => Promise<
        { default: AnyVueComponent } | AnyVueComponent
    >;

    export type VueDataUiAnyDataset =
        | VueUiGraphDataset
        | VueUiHillDatasetItem[]
        | VueUi3dBarDataset
        | VueUiAgePyramidDataset
        | VueUiAnnotatorDataset
        | Array<Array<string | number>>
        | VueUiChestnutDatasetRoot[]
        | VueUiDashboardElement[]
        | number
        | string
        | VueUiDonutEvolutionDatasetItem[]
        | VueUiDonutDatasetItem[]
        | VueUiGaugeDataset
        | VueUiHeatmapDatasetItem[]
        | VueUiMoleculeDatasetNode[]
        | VueUiMoodRadarDataset
        | VueUiNestedDonutsDatasetItem[]
        | VueUiOnionDatasetItem[]
        | VueUiQuadrantDatasetItem[]
        | VueUiRadarDataset
        | VueUiRatingDataset
        | VueUiRelationCircleDatasetItem[]
        | VueUiRingsDatasetItem[]
        | VueUiScatterDatasetItem[]
        | VueUiSparkbarDatasetItem[]
        | VueUiSparkgaugeDataset
        | VueUiSparkHistogramDatasetItem[]
        | VueUiSparklineDatasetItem[]
        | VueUiSparkStackbarDatasetItem[]
        | VueUiTableSparklineDatasetItem[]
        | VueUiTableDataset
        | VueUiThermometerDataset
        | VueUiTiremarksDataset
        | VueUiVerticalBarDatasetItem[]
        | VueUiHorizontalBarDatasetItem[]
        | VueUiWaffleDatasetItem[]
        | VueUiWheelDataset
        | VueUiXyDatasetItem[]
        | VueUiSunburstDatasetItem[]
        | VueUiTreemapDatasetItem[]
        | VueUiQuickChartDataset
        | number[]
        | Array<number | null>
        | VueUiStripPlotDataset[]
        | VueUiWordCloudDatasetItem[]
        | VueUiXyCanvasDatasetItem[]
        | VueUiFlowDatasetItem[]
        | VueUiParallelCoordinatePlotDatasetItem[]
        | VueUiCarouselTableDataset
        | VueUiGizmoDataset
        | VueUiStackbarDatasetItem[]
        | VueUiBulletDataset
        | VueUiFunnelDatasetItem[]
        | VueUiHistoryPlotDatasetItem[]
        | VueUiCirclePackDatasetItem[]
        | VueUiWorldDataset
        | VueUiRidgelineDatasetItem[]
        | VueUiChordDataset
        | VueUiStacklineDatasetItem[]
        | VueUiDagDataset
        | VueUiGeoDatasetItem[]
        | VueUiBumpDatasetItem[]
        | VueUiLabelDataset;

    export type VueDataUiAnyConfig =
        | VueUiGraphConfig
        | VueUiHillConfig
        | VueUi3dBarConfig
        | VueUiAgePyramidConfig
        | VueUiAnnotatorConfig
        | VueUiCandlestickConfig
        | VueUiChestnutConfig
        | VueUiDashboardConfig
        | VueUiDigitsConfig
        | VueUiDonutEvolutionConfig
        | VueUiDonutConfig
        | VueUiGaugeConfig
        | VueUiHeatmapConfig
        | VueUiMiniLoaderConfig
        | VueUiMoleculeConfig
        | VueUiMoodRadarConfig
        | VueUiNestedDonutsConfig
        | VueUiOnionConfig
        | VueUiQuadrantConfig
        | VueUiRadarConfig
        | VueUiRatingConfig
        | VueUiRelationCircleConfig
        | VueUiRingsConfig
        | VueUiScatterConfig
        | VueUiSkeletonConfig
        | VueUiSmileyConfig
        | VueUiSparkbarConfig
        | VueUiSparkgaugeConfig
        | VueUiSparkHistogramConfig
        | VueUiSparklineConfig
        | VueUiSparkStackbarConfig
        | VueUiTableSparklineConfig
        | VueUiTableConfig
        | VueUiThermometerConfig
        | VueUiTiremarksConfig
        | VueUiVerticalBarConfig
        | VueUiHorizontalBarConfig
        | VueUiWaffleConfig
        | VueUiWheelConfig
        | VueUiXyConfig
        | VueUiKpiConfig
        | VueUiSunburstConfig
        | VueUiTreemapConfig
        | VueUiQuickChartConfig
        | VueUiCursorConfig
        | VueUiSparkTrendConfig
        | VueUiStripPlotConfig
        | VueUiDumbbellConfig
        | VueUiWordCloudConfig
        | VueUiXyCanvasConfig
        | VueUiFlowConfig
        | VueUiParallelCoordinatePlotConfig
        | VueUiTimerConfig
        | VueUiCarouselTableConfig
        | VueUiGizmoConfig
        | VueUiStackbarConfig
        | VueUiBulletConfig
        | VueUiFunnelConfig
        | VueUiHistoryPlotConfig
        | VueUiCirclePackConfig
        | VueUiWorldConfig
        | VueUiRidgelineConfig
        | VueUiChordConfig
        | VueUiStacklineConfig
        | VueUiDagConfig
        | VueUiGeoConfig
        | VueUiBumpConfig
        | VueUiLabelConfig;

    export type VueDataUiProps = {
        loader?: VueDataUiLoader | null;
        component?: string;
        dataset: VueDataUiAnyDataset;
        config?: VueDataUiAnyConfig;
        points?: VueUiWorldPoint[];
        selectedCountries?: string[];
    };

    export type VueDataUiExpose = {
        focusCountry?: (code: string) => boolean | null;
        fitCountries?: (codes: string[]) => boolean | null;
        resetView?: () => void;
        clearSelection?: () => void;
        fitToView(): void;
        focusNode(id: VueUiGraphId): void;
        resetLayout(): void;
        getData?: (...args: any[]) => Promise<any> | any;
        getWaterfallSteps?: () => VueUiStackbarWaterfallComputedStep[];
        getImage?: (options?: { scale?: number }) => Promise<any>;
        generateCsv?: () => void;
        generateImage?: () => void;
        generateSvg(): () => void;
        generatePdf?: () => void;
        toggleAnnotator?: () => void;
        toggleFullscreen?: () => void;
        toggleLabels?: () => void;
        toggleStack?: () => void;
        toggleTable?: () => void;
        toggleTooltip?: () => void;
        autoSize?: () => void;
        getItemsPositions?: () => any;
        toggleReadonly?: () => void;
        shoot?: () => void;
        close?: () => void;
        restoreOrder?: () => void;
        recalculateHeight?: () => void;
        toggleLock?: () => void;
        toggleSort?: () => void;
        start?: () => void;
        pause?: () => void;
        reset?: () => void;
        restart?: () => void;
        lap?: () => void;
        pauseAnimation?: () => void;
        resumeAnimation?: () => void;
        toggleAnimation?: () => void;
        selectNode?: (...args: any[]) => void;
        selectGroup?: (...args: any[]) => void;
        selectRibbon?: (...args: any[]) => void;
        resetZoom?: () => void;
        resetDrill?: () => void;
        zoomIn?: () => void;
        zoomOut?: () => void;
        switchDirection?: () => void;
        [key: string]: any;
    };

    export const VueDataUi: DefineComponent<VueDataUiProps, VueDataUiExpose>;

    export type ChartEvent<T> =
        | null
        | (({
              datapoint,
              seriesIndex,
          }: {
              datapoint: T;
              seriesIndex: number;
          }) => void);

    export type VueUiFlowEvent = ChartEvent<VueUiFlowNode>;
    export type VueUi3dBarEvent = ChartEvent<VueUi3dBarDatapoint>;
    export type VueUiDonutEvent = ChartEvent<VueUiDonutDatapoint>;
    export type VueUiRadarEvent = ChartEvent<VueUiRadarDatapoint>;
    export type VueUiXyEvent = ChartEvent<VueUiXyDatasetItem[]>;
    export type VueUiXyCanvasEvent = ChartEvent<VueUiXyCanvasDatasetItem[]>;
    export type VueUiRingsEvent = ChartEvent<VueUiRingsDatapoint>;
    export type VueUiOnionEvent = ChartEvent<VueUiOnionDatapoint>;
    export type VueUiWorldEvent = ChartEvent<VueUiWorldDatapoint>;
    export type VueUiGeoPointEvent = ChartEvent<VueUiGeoDatapoint>;
    export type VueUiGeoTerritoryEvent = ChartEvent<VueUiGeoTerritory>;
    export type VueUiGalaxyEvent = ChartEvent<VueUiGalaxyDatapoint>;
    export type VueUiWaffleEvent = ChartEvent<VueUiWaffleDatapoint>;
    export type VueUiScatterEvent = ChartEvent<VueUiScatterDatapoint>;
    export type VueUiSunburstEvent = ChartEvent<VueUiSunburstDatapoint>;
    export type VueUiTreemapEvent = ChartEvent<VueUiTreemapDatapoint>;
    export type VueUiHeatmapEvent = ChartEvent<VueUiHeatmapDatapoint>;
    export type VueUiDumbbellEvent = ChartEvent<VueUiDumbbellDatapoint>;
    export type VueUiMoleculeEvent = ChartEvent<VueUiMoleculeDatapoint>;
    export type VueUiQuadrantEvent = ChartEvent<VueUiQuadrantDatapoint>;
    export type VueUiSparkbarEvent = ChartEvent<VueUiSparkbarDatasetItem>;
    export type VueUiWordCloudEvent = ChartEvent<VueUiWordCloudDatapoint>;
    export type VueUiStripPlotEvent = ChartEvent<VueUiStripPlotDatapoint>;
    export type VueUiMoodRadarEvent = ChartEvent<VueUiMoodRadarDatapoint>;
    export type VueUiCirclePackEvent = ChartEvent<VueUiCirclePackDatapoint>;
    export type VueUiSparklineEvent = ChartEvent<VueUiSparklineDatasetItem>;
    export type VueUiAgePyramidEvent = ChartEvent<VueUiAgePyramidDatapoint>;
    export type VueUiStackbarEvent =
        | null
        | ((payload: {
              datapoint: VueUiStackbarInteractionDatapoint[];
              seriesIndex: number;
              // Present for waterfall clicks
              waterfall?: VueUiStackbarWaterfallComputedStep;
          }) => void);
    export type VueUiStacklineEvent = ChartEvent<VueUiStacklineDatapointItem[]>;
    export type VueUiCandlestickEvent = ChartEvent<VueUiCandlestickDatapoint>;
    export type VueUiRidgelineEvent = ChartEvent<VueUiRidgelineDatapointEvent>;
    export type VueUiSparkStackbarEvent =
        ChartEvent<VueUiSparkStackbarDatapoint>;
    export type VueUiHistoryPlotEvent =
        ChartEvent<VueUiHistoryPlotDatapointEvent>;
    export type VueUiRelationCircleEvent =
        ChartEvent<VueUiRelationCircleDatapoint>;
    export type VueUiDonutEvolutionEvent =
        ChartEvent<VueUiDonutEvolutionDatapoint>;
    export type VueUiSparkHistogramEvent =
        ChartEvent<VueUiSparkHistogramDatasetItem>;
    export type VueUiChordEvent = ChartEvent<
        VueUiChordDatapointArc | VueUiChordDatapointRibbon
    >;
    export type VueUiParallelCoordinatePlotEvent =
        ChartEvent<VueUiParallelCoordinatePlotEventDatapoint>;
    export type VueUiBumpEvent = ChartEvent<VueUiBumpDatapoint>;

    export type VueUiConfigNumberString = `${number}`;

    export type VueUiBuiltInSkeletonConfig<C> = Omit<
        C,
        'skeletonConfig' | 'skeletonDataset'
    >;
    export type VueUiBuiltInSkeletonDataset<D> = D | null;

    export type A11YConfig = {
        includeTable?: boolean;
        translations?: {
            keyboardNavigation?: string;
            tableAvailable?: string;
            tableCaption?: string;
        };
    };

    export type VueUiPatternName =
        | 'bubbles'
        | 'flooring'
        | 'grid'
        | 'hexagon-diamond'
        | 'hexagon-flooring'
        | 'hexagon-grid'
        | 'maze'
        | 'redrum'
        | 'scales'
        | 'squares'
        | 'wave'
        | 'zig-zag';

    export const VueUiPattern: DefineComponent<{
        name: VueUiPatternName;
        id: string;
        fill?: string;
        stroke?: string;
        strokeWidth?: number;
        scale?: number;
    }>;

    export type DevHints = { enable?: boolean };

    export type ChartTitle = {
        text?: string;
        color?: string;
        fontSize?: number;
        bold?: boolean;
        textAlign?: TextAlign;
        paddingLeft?: number;
        paddingRight?: number;
        subtitle?: {
            color?: string;
            text?: string;
            fontSize?: number;
            bold?: boolean;
        };
    };

    export type ChartTransitions = {
        enable?: boolean;
        pauseOnLoad?: boolean;
        pauseOnDatasetChange?: boolean;
        activationDelayMs?: number;
    };

    export type ChartComments = {
        show?: boolean;
        showInTooltip?: boolean;
        width?: number;
        offsetY?: number;
        offsetX?: number;
    };

    export type ChartPadding = {
        top?: number;
        right?: number;
        bottom?: number;
        left?: number;
    };

    export type ChartLegendToggle = {
        show?: boolean;
        backgroundColor?: string;
        color?: string;
    };

    export type ChartBaseLegend = {
        color?: string;
        show?: boolean;
        fontSize?: number;
        bold?: boolean;
        selectAllToggle?: ChartLegendToggle;
        backgroundColor?: string;
    };

    export type ChartFrame = {
        show?: boolean;
        stroke?: string;
        strokeWidth?: number;
        strokeLinecap?: 'round' | 'butt' | 'square';
        strokeLinejoin?: 'arcs' | 'bevel' | 'miter' | 'miter-clip' | 'round';
        strokeDasharray?: number;
    };

    export type ChartZoomControls = {
        position?: 'top' | 'bottom';
        show?: boolean;
        backgroundColor?: string;
        buttonColor?: string;
        color?: string;
        fontSize?: number;
        border?: string;
        padding?: string;
        borderRadius?: string;
    };

    export type AltCopyArgs<
        TDataset = unknown,
        TConfig = Record<string, any>,
    > = {
        dataset: TDataset;
        config: TConfig;
    };

    export type VueUiXyAnalysisSeries = {
        id: string;
        name: string;
        points: { index: number; value: number; x: number }[];
        count: number;
        excluded: number;
        minimum: { value: number; indices: number[] };
        maximum: { value: number; indices: number[] };
        change: number | null;
        increase: { value: number; from: number; to: number } | null;
        decrease: { value: number; from: number; to: number } | null;
    };
    export type VueUiXyAnalysisResult = {
        scope: 'visible-datapoints';
        options: Record<VueUiXyAnalysisOption, boolean>;
        seriesIds: string[];
        appearance: {
            color: string;
            fontSize: number;
            strokeWidth: number;
        } | null;
        range: { start: number; end: number; scale: 'continuous' | 'category' };
        series: VueUiXyAnalysisSeries[];
        text: string;
    };
    export type VueUiXyAnalysisOption =
        | 'minimum'
        | 'maximum'
        | 'increase'
        | 'decrease'
        | 'change'
        | 'average'
        | 'median'
        | 'threshold'
        | 'outlier'
        | 'gap'
        | 'trend';
    export type VueUiXyAnalysisConfig = {
        /** Available analysis options. False hides and disables an option. All default to true; checkboxes initially remain unchecked. */
        options?: Partial<Record<VueUiXyAnalysisOption, boolean>>;
        optionsTitle?: string;
        seriesTitle?: string;
        appearanceTitle?: string;
        colorLabel?: string;
        fontSizeLabel?: string;
        strokeWidthLabel?: string;
        apply?: string;
        cancel?: string;
        thresholdUnavailable?: string;
        /** Targets in original series values. Crossings mark the first observed sample on the new side. */
        thresholds?: number[];
        /** Maximum generated annotation groups; defaults to 24, capped at 100. */
        maxAnnotations?: number;
        optionLabels?: Partial<Record<VueUiXyAnalysisOption, string>>;
        visualIncrease?: string;
        visualDecrease?: string;
        visualChange?: string;
        visualAverage?: string;
        visualMedian?: string;
        visualThreshold?: string;
        visualOutlier?: string;
        visualGap?: string;
        visualTrend?: string;
        visualMinimum?: string;
        visualMaximum?: string;
        visualAdded?: string;
        visualEmpty?: string;
        visualBusy?: string;
        locale?: string;
        series?: string;
        summary?: string;
        minimum?: string;
        maximum?: string;
        change?: string;
        increase?: string;
        decrease?: string;
    };

    export type ChartCallbacks<
        TDataset = unknown,
        TConfig = Record<string, any>,
    > = {
        analyze?: null | ((result: VueUiXyAnalysisResult) => void);
        animation?: null | (() => void);
        annotator?: null | (() => void);
        csv?: null | ((csvStr?: string) => void);
        fullscreen?: null | (() => void);
        img?:
            | null
            | ((args?: {
                  domElement?: string;
                  imageUri?: string;
                  base64?: string;
              }) => void);
        labels?: null | (() => void);
        pdf?:
            | null
            | ((args?: {
                  domElement?: string;
                  imageUri?: string;
                  base64?: string;
              }) => void);
        sort?: null | (() => void);
        stack?: null | (() => void);
        table?: null | (() => void);
        tooltip?: null | (() => void);
        svg?:
            | null
            | ((args: {
                  blob: Blob;
                  url: URL;
                  text: string;
                  dataUrl: string;
              }) => void);
        zoom?: null | (() => void);
        altCopy?: null | ((args: AltCopyArgs<TDataset, TConfig>) => void);
    };

    export type ChartUserOptions<
        TDataset = unknown,
        TConfig = Record<string, any>,
    > = {
        show?: boolean;
        showOnChartHover?: boolean;
        keepStateOnChartLeave?: boolean;
        position?: 'left' | 'right';
        useCursorPointer?: boolean;
        annotatorPalette?: string[];
        annotator?: {
            /** Show multi-selection, group and ungroup actions. Defaults to true. */
            showGroupActions?: boolean;
            followZoom?: boolean;
            /** Background-colored outlines for manual and analysis annotations. Defaults to true. */
            useOutline?: boolean;
            /** Outline thickness in CSS pixels. Defaults to 1. */
            outlineThickness?: number;
            /** Outline color. Defaults to null, which uses the chart background color. */
            outlineColor?: string | null;
        };
        buttons?: {
            /** Prototype: supported by VueUiXy only; defaults to false. */
            analyze?: boolean;
            animation?: boolean;
            annotator?: boolean;
            csv?: boolean;
            fullscreen?: boolean;
            img?: boolean;
            labels?: boolean;
            pdf?: boolean;
            sort?: boolean;
            stack?: boolean;
            table?: boolean;
            tooltip?: boolean;
            svg?: boolean;
            zoom?: boolean;
            altCopy?: boolean;
        };
        buttonTitles?: {
            analyze?: string;
            animation?: string;
            annotator?: string;
            close?: string;
            csv?: string;
            fullscreen?: string;
            img?: string;
            labels?: string;
            open?: string;
            pdf?: string;
            sort?: string;
            stack?: string;
            table?: string;
            tooltip?: string;
            svg?: string;
            zoom?: string;
            altCopy?: string;
        };
        callbacks?: ChartCallbacks<TDataset, TConfig>;
        print?: {
            scale?: number;
            orientation?: 'auto' | 'l' | 'p';
            /** @deprecated PDF exports always fit on one page. */
            overflowTolerance?: number;
        };
    };

    export type ChartTableCell = {
        backgroundColor?: string;
        color?: string;
        outline?: string;
    };

    export type ChartTooltip = {
        show?: boolean;
        color?: string;
        backgroundColor?: string;
        fontSize?: number;
        borderRadius?: number;
        borderColor?: string;
        borderWidth?: number;
        backgroundOpacity?: number;
        position?: TooltipPosition;
        offsetX?: number;
        offsetY?: number;
        smooth?: boolean;
        backdropFilter?: boolean;
        smoothForce?: number;
        smoothSnapThreshold?: number;
        teleportTo?: string;
    };

    export type ZoomMinimap = {
        show?: boolean;
        smooth?: boolean;
        selectedColor?: string;
        selectedColorOpacity?: number;
        lineColor?: string;
        selectionRadius?: number;
        indicatorColor?: string;
        verticalHandles?: boolean;
        compact?: boolean;
        merged?: boolean;
        frameColor?: string;
        additionalHeight?: number;
        handleIconColor?: string | null;
        handleBorderWidth?: number;
        handleBorderColor?: string | null;
        handleFill?: string | null;
        handleWidth?: number;
        handleType?: '' | 'empty' | 'chevron' | 'grab' | 'arrow';
    };

    export type ZoomOnChart = {
        show?: boolean;
        selection?: {
            fill?: string;
            stroke?: string;
            fillOpacity?: number;
            strokeOpacity?: number;
            strokeWidth?: number;
            strokeDasharray?: number | string;
        };
    };

    export type ChartZoom = {
        show?: boolean;
        autoFit?: boolean;
        color?: string;
        highlightColor?: string;
        fontSize?: number;
        useResetSlot?: boolean; // TODO: Legacy, now useless, remove in v4
        minimap?: ZoomMinimap;
        startIndex?: number | null;
        endIndex?: number | null;
        enableRangeHandles?: boolean;
        enableSelectionDrag?: boolean;
        focusOnDrag?: boolean;
        focusRangeRatio?: number;
        maxWidth?: number | null;
        dragToZoom?: ZoomOnChart;
        keepState?: boolean;
    };

    export type Theme =
        | ''
        | 'zen'
        | 'dark'
        | 'hack'
        | 'concrete'
        | 'celebration'
        | 'celebrationNight'
        | 'minimal'
        | 'minimalDark';
    export type TextAlign = 'left' | 'center' | 'right';
    export type TooltipPosition = TextAlign;
    export type FontVariantNumeric =
        | 'normal'
        | 'slashed-zero'
        | 'tabular-nums'
        | 'oldstyle-nums';
    export type Shape =
        | 'circle'
        | 'triangle'
        | 'square'
        | 'diamond'
        | 'pentagon'
        | 'hexagon'
        | 'star';

    export type FormatterParams = {
        value: number;
        config?: any;
    };
    export type Formatter =
        | null
        | ((params: FormatterParams) => string | number);

    export type Locale = string;

    export type AxisDateFormatter = {
        enable?: boolean;
        locale?: Locale;
        useUTC?: boolean;
        januaryAsYear?: boolean;
        options?: {
            year?: string;
            month?: string;
            day?: string;
            hour?: string;
            minute?: string;
            second?: string;
        };
    };

    export type MinimalCustomFormatParams<TDatapoint = any> = {
        absoluteIndex: number;
        seriesIndex: number;
        datapoint: TDatapoint;
    };

    export type VueUiTooltipParams<
        TDatapoint,
        TSeries,
        TConfig,
        TBar = any,
        TLine = any,
        TPlot = any,
    > = {
        seriesIndex?: number;
        plotIndex?: number;
        series?: TSeries;
        datapoint?: TDatapoint;
        config?: TConfig;
        bars?: TBar;
        lines?: TLine;
        plots?: TPlot;
    };

    export type GetImagePromise = Promise<{
        imageUri: string;
        base64: string;
        title: string;
        width: number;
        height: number;
        aspectRatio: number;
    }>;

    export type CommonAnnotatorSlots = {
        ['annotator-action-close']?: () => VNodeChild;
        ['annotator-action-color']?: (
            props: VueUiAnnotatorActionColorSlotProps,
        ) => VNodeChild;
        ['annotator-action-draw']?: (
            props: VueUiAnnotatorActionDrawSlotProps,
        ) => VNodeChild;
        ['annotator-action-undo']?: (
            props: VueUiAnnotatorActionUndoSlotProps,
        ) => VNodeChild;
        ['annotator-action-redo']?: (
            props: VueUiAnnotatorActionRedoSlotProps,
        ) => VNodeChild;
        ['annotator-action-delete']?: (
            props: VueUiAnnotatorActionDeleteSlotProps,
        ) => VNodeChild;
        ['annotator-action-select-multiple']?: (
            props: VueUiAnnotatorActionSelectMultipleSlotProps,
        ) => VNodeChild;
        ['annotator-action-group']?: (
            props: VueUiAnnotatorActionGroupSlotProps,
        ) => VNodeChild;
        ['annotator-action-ungroup']?: (
            props: VueUiAnnotatorActionUngroupSlotProps,
        ) => VNodeChild;
    };

    export type VueUiZoomState = {
        start?: number;
        end?: number;
    } | null;

    export type VueUiEmitZoom = {
        index: number;
        isZoom: boolean;
    };

    export type VueUiSunburstDatasetItem = {
        [key: string]: any;
        name: string;
        /** Defaults to the sum of the children. */
        value?: number;
        children?: VueUiSunburstDatasetItem[];
        color?: string;
    };

    export type VueUiSunburstConfig = {
        devHints?: DevHints;
        skeletonConfig?: VueUiBuiltInSkeletonConfig<VueUiSunburstConfig> | null;
        skeletonDataset?: VueUiBuiltInSkeletonDataset<
            VueUiSunburstDatasetItem[]
        > | null;
        debug?: boolean; // v3
        loading?: boolean; // v3
        responsive?: boolean;
        a11y?: A11YConfig;
        transitions?: ChartTransitions;
        events?: {
            datapointEnter?: VueUiSunburstEvent; // v3
            datapointLeave?: VueUiSunburstEvent; // v3
            datapointClick?: VueUiSunburstEvent; // v3
        };
        theme?: Theme;
        customPalette?: string[];
        userOptions?: ChartUserOptions<
            VueUiSunburstDatapoint[],
            VueUiSunburstConfig
        >;
        style?: {
            fontFamily?: string;
            chart?: {
                backgroundColor?: string;
                color?: string;
                height?: number;
                width?: number;
                padding?: ChartPadding;
                layout?: {
                    sorted?: boolean;
                    maxDepth?: number;
                    startAngle?: number;
                    innerRadiusRatio?: number;
                    arcs?: {
                        stroke?: string;
                        strokeWidth?: number;
                        lightenRatio?: number;
                        selected?: {
                            stroke?: string;
                            strokeWidth?: number;
                            unselectedOpacity?: number;
                        };
                    };
                    labels?: {
                        show?: boolean;
                        fontSize?: number;
                        minFontSize?: number;
                        bold?: boolean;
                        showValue?: boolean;
                        hideUnderProportion?: number;
                        prefix?: string;
                        suffix?: string;
                        rounding?: number;
                        formatter?: Formatter;
                    };
                    center?: {
                        show?: boolean;
                        totalLabel?: string;
                        name?: VueUiSunburstCenterTextConfig;
                        value?: VueUiSunburstCenterTextConfig;
                    };
                };
                legend?: ChartBaseLegend & {
                    backgroundColor?: string;
                    roundingValue?: number;
                    roundingPercentage?: number;
                    showValue?: boolean;
                    showPercentage?: boolean;
                    position?: 'bottom' | 'top';
                };
                title?: ChartTitle;
                tooltip?: ChartTooltip & {
                    showPercentage?: boolean;
                    roundingValue?: number;
                    roundingPercentage?: number;
                    customFormat?:
                        | null
                        | ((
                              params: VueUiTooltipParams<
                                  VueUiSunburstDatapoint,
                                  VueUiSunburstNode[],
                                  VueUiSunburstConfig
                              >,
                          ) => string);
                };
            };
        };
        table?: {
            show?: boolean;
            useDialog?: boolean;
            responsiveBreakpoint?: number;
            columnNames?: {
                series?: string;
                value?: string;
                percentage?: string;
            };
            th?: ChartTableCell;
            td?: ChartTableCell & {
                roundingValue?: number;
                roundingPercentage?: number;
            };
        };
    };

    export type VueUiSunburstCenterTextConfig = {
        show?: boolean;
        color?: string;
        fontSize?: number;
        bold?: boolean;
    };

    export type VueUiSunburstNode = {
        [key: string]: any;
        id: string;
        parentId: string | null;
        rootId: string;
        depth: number;
        name: string;
        value: number;
        color: string;
        children: VueUiSunburstNode[];
    };

    export type VueUiSunburstDatapoint = VueUiSunburstNode & {
        /** Position of the ring in the current view, from the center. */
        ring: number;
        /** Start and end angles in radians, clockwise from 12 o'clock. */
        a0: number;
        a1: number;
        /** Inner and outer radii. */
        r0: number;
        r1: number;
        path: string;
        /** Share of the parent. */
        proportion: number;
        /** Share of the full circle. */
        totalProportion: number;
        hasChildren: boolean;
    };

    export type VueUiSunburstExpose = {
        getData(): VueUiSunburstDatapoint[];
        getImage(options?: { scale?: number }): GetImagePromise;
        generateCsv(callback?: ((csv: string) => void) | null): void;
        generateImage(): void;
        generateSvg(): void;
        generatePdf(): void;
        toggleTable(): void;
        toggleTooltip(): void;
        toggleAnnotator(): void;
        toggleFullscreen(): void;
        showSeries(name: string): void;
        hideSeries(name: string): void;
        resetDrill(): void;
        copyAlt(): Promise<void>;
    };

    export type VueUiSunburstBreadcrumbLabelSlotProps = {
        crumb: {
            id: string | null;
            label: string;
            node?: VueUiSunburstNode;
        };
        isFocus: boolean;
        isRoot: boolean;
    };

    export type VueUiSunburstSvg = {
        left: number;
        top: number;
        right: number;
        bottom: number;
        width: number;
        height: number;
        vbWidth: number;
        vbHeight: number;
        cx: number;
        cy: number;
        innerRadius: number;
        outerRadius: number;
    };

    export type VueUiSunburstSvgSlotProps = {
        svg: VueUiSunburstSvg;
        isDrilled: boolean;
        datapoint: VueUiSunburstDatapoint | null;
        config: VueUiSunburstConfig;
        isPrintingImg: boolean;
        isPrintingSvg: boolean;
    };

    export type VueUiSunburstCenterSlotProps = {
        svg: VueUiSunburstSvg;
        /** The drilled node, null when the whole dataset is displayed. */
        datapoint: VueUiSunburstNode | null;
        name: string;
        value: number;
        displayValue: string;
        isDrilled: boolean;
        drillUp: () => void;
        resetDrill: () => void;
    };

    export type VueUiSunburstLegendItem = VueUiSunburstNode & {
        display: string;
        isSegregated: boolean;
        opacity: number;
        proportion: number;
        segregate: () => void;
        shape: Shape;
    };

    export type VueUiSunburstLegendSlotProps = {
        legend: VueUiSunburstLegendItem[];
    };

    export type VueUiSunburstTooltipSlotProps = {
        config: VueUiSunburstConfig;
        datapoint: VueUiSunburstDatapoint;
        series: VueUiSunburstNode[];
        seriesIndex: number;
    };

    export type VueUiSunburstProps = {
        config?: VueUiSunburstConfig;
        dataset: VueUiSunburstDatasetItem[];
    };

    export type VueUiSunburstEmitSelectLegend = VueUiSunburstNode[];

    /** An arc when drilling down, a node or undefined (whole dataset) when going back up. */
    export type VueUiSunburstEmitSelectDatapoint =
        | VueUiSunburstDatapoint
        | VueUiSunburstNode
        | undefined;

    export type VueUiSunburstEmitCopyAlt = {
        config: VueUiSunburstConfig;
        dataset: VueUiSunburstDatapoint[];
    };

    export type VueUiSunburstEmits = {
        selectLegend: (payload: VueUiSunburstEmitSelectLegend) => void;
        selectDatapoint: (payload: VueUiSunburstEmitSelectDatapoint) => void;
        copyAlt: (payload: VueUiSunburstEmitCopyAlt) => void;
    };

    const VueUiSunburstBase: DefineComponent<
        VueUiSunburstProps,
        {},
        {},
        {},
        {},
        {},
        {},
        VueUiSunburstEmits
    >;

    export const VueUiSunburst: typeof VueUiSunburstBase & {
        new (): VueUiSunburstExpose & {
            $slots: CommonAnnotatorSlots & {
                ['custom-menu-before']?: () => VNodeChild;
                ['custom-menu-after']?: () => VNodeChild;
                menuIcon?: (props: VueUiMenuIconSlotProps) => VNodeChild;
                optionTooltip?: () => VNodeChild;
                optionPdf?: () => VNodeChild;
                optionCsv?: () => VNodeChild;
                optionImg?: () => VNodeChild;
                optionSvg?: () => VNodeChild;
                optionTable?: () => VNodeChild;
                optionFullscreen?: (
                    props: VueUiOptionFullscreenSlotProps,
                ) => VNodeChild;
                optionAltCopy?: () => VNodeChild;
                optionAnnotator?: (
                    props: VueUiOptionAnnotatorSlotProps,
                ) => VNodeChild;
                ['breadcrumb-label']?: (
                    props: VueUiSunburstBreadcrumbLabelSlotProps,
                ) => VNodeChild;
                ['breadcrumb-arrow']?: () => VNodeChild;
                center?: (props: VueUiSunburstCenterSlotProps) => VNodeChild;
                svg?: (props: VueUiSunburstSvgSlotProps) => VNodeChild;
                'svg-underlayer'?: (
                    props: VueUiSunburstSvgSlotProps,
                ) => VNodeChild;
                hint?: (
                    props: VueUiKeyboardNavigationHintSlotProps,
                ) => VNodeChild;
                watermark?: (props: VueUiWatermarkSlotProps) => VNodeChild;
                source?: () => VNodeChild;
                skeleton?: () => VNodeChild;
                legend?: (props: VueUiSunburstLegendSlotProps) => VNodeChild;
                ['tooltip-before']?: (
                    props: VueUiSunburstTooltipSlotProps,
                ) => VNodeChild;
                tooltip?: (props: VueUiSunburstTooltipSlotProps) => VNodeChild;
                ['tooltip-after']?: (
                    props: VueUiSunburstTooltipSlotProps,
                ) => VNodeChild;
            };
        };
    };

    export type VueUiTreemapDatasetItem = {
        [key: string]: any;
        name: string;
        value: number;
        children?: VueUiTreemapDatasetItem[];
        parentId?: string;
        color?: string;
    };

    export type VueUiTreemapConfig = {
        devHints?: DevHints;
        skeletonConfig?: VueUiBuiltInSkeletonConfig<VueUiTreemapConfig> | null;
        skeletonDataset?: VueUiBuiltInSkeletonDataset<
            VueUiTreemapDatasetItem[]
        > | null;
        debug?: boolean; // v3
        loading?: boolean; // v3
        responsive?: boolean;
        a11y?: A11YConfig;
        transitions?: ChartTransitions;
        events?: {
            datapointEnter?: VueUiTreemapEvent; // v3
            datapointLeave?: VueUiTreemapEvent; // v3
            datapointClick?: VueUiTreemapEvent; // v3
        };
        theme?: Theme;
        customPalette?: string[];
        userOptions?: ChartUserOptions<
            VueUiTreemapDatapoint[],
            VueUiTreemapConfig
        >;
        style?: {
            fontFamily?: string;
            chart?: {
                backgroundColor?: string;
                color?: string;
                height?: number;
                width?: number;
                padding?: ChartPadding;
                zoom?: {
                    show?: boolean;
                };
                layout?: {
                    sorted?: boolean;
                    rects?: {
                        stroke?: string;
                        strokeWidth?: number;
                        borderRadius?: number;
                        colorRatio?: number;
                        gradient?: {
                            show?: boolean;
                            intensity?: number;
                        };
                        selected?: {
                            stroke?: string;
                            strokeWidth?: number;
                            unselectedOpacity?: number;
                        };
                        group?: {
                            stroke?: string;
                            strokeWidth?: number;
                            useSeriesBackgroundColor?: boolean;
                            backgroundLighterRatio?: number;
                            label?: {
                                adaptColorToBackground?: boolean;
                                color?: string;
                            };
                        };
                    };
                    labels?: {
                        showDefaultLabels?: boolean;
                        fontSize?: number;
                        fontSizeZoomFactor?: number;
                        minFontSize?: number;
                        hideUnderProportion?: number;
                        prefix?: string;
                        suffix?: string;
                        rounding?: number;
                        formatter?: Formatter;
                        name?: {
                            show?: boolean;
                            bold?: boolean;
                        };
                        value?: {
                            show?: boolean;
                            bold?: boolean;
                        };
                    };
                };
                legend?: ChartBaseLegend & {
                    backgroundColor?: string;
                    roundingValue?: number;
                    roundingPercentage?: number;
                    showValue?: boolean;
                    showPercentage?: boolean;
                    position?: 'bottom' | 'top';
                };
                title?: ChartTitle;
                tooltip?: ChartTooltip & {
                    roundingValue?: number;
                    customFormat?:
                        | null
                        | ((
                              params: VueUiTooltipParams<
                                  VueUiTreemapDatapoint,
                                  VueUiTreemapSeriesItem[],
                                  VueUiTreemapConfig
                              >,
                          ) => string);
                };
            };
        };
        table?: {
            show?: boolean;
            useDialog?: boolean;
            responsiveBreakpoint?: number;
            columnNames?: {
                series?: string;
                value?: string;
                percentage?: string;
            };
            th?: ChartTableCell;
            td?: ChartTableCell & {
                roundingValue?: number;
                roundingPercentage?: number;
            };
        };
    };

    export type VueUiTreemapDatapoint = {
        [key: string]: any;
        children?: VueUiTreemapDatapoint[];
        color: string;
        depth: number;
        id: string;
        isVisibleNode: boolean;
        name: string;
        normalizedValue: number;
        parentId?: string | null;
        proportion: number;
        showLabel: boolean;
        sourceColor: string | null;
        value: number;
        x0: number;
        x1: number;
        y0: number;
        y1: number;
    };

    export type VueUiTreemapSeriesItem = {
        children?: VueUiTreemapSeriesItem[];
        color?: string;
        id?: string;
        name?: string;
        value?: string;
        sourceColor?: string;
    };

    export type VueUiTreemapExpose = {
        getData(): Promise<Array<VueUiTreemapDatapoint>>;
        getImage(options?: { scale?: number }): GetImagePromise;
        generateCsv(): void;
        generateImage(): void;
        generateSvg(): void;
        generatePdf(): void;
        toggleTable(): void;
        toggleTooltip(): void;
        toggleAnnotator(): void;
        toggleFullscreen(): void;
        showSeries(name: string): void;
        hideSeries(name: string): void;
        toggleZoom(): void;
        resetZoom(): void;
    };

    export type VueUiTreemapBreadcrumbLabelSlotProps = {
        crumb: { id: null; label: string };
        isFocus: boolean;
        isRoot: boolean;
    };

    export type VueUiTreemapRectSlotProps = {
        fontSize: number;
        isZoom: boolean;
        key: number;
        rect: VueUiTreemapDatapoint;
        shouldShow: boolean;
        textColor: string;
    };

    export type VueUiTreemapSvgSlotProps = {
        svg: {
            left: number;
            top: number;
            right: number;
            bottom: number;
            width: number;
            height: number;
            vbWidth: number;
            vbHeight: number;
            offsetY: number;
        };
        isPrintingImg: boolean;
        isPrintingSvg: boolean;
        isZoom: boolean;
        rect: VueUiTreemapDatapoint | null;
        config: VueUiTreemapConfig;
    };

    export type VueUiTreemapLegendItem = {
        children: VueUiTreemapSeriesItem[];
        color: string;
        display: string;
        id: string;
        isSegregated: boolean;
        name: string;
        opacity: number;
        proportion: number;
        segregate: () => void;
        shape: Shape;
        sourceColor: null;
        value: number;
    };

    export type VueUiTreemapLegendSlotProps = {
        legend: VueUiTreemapLegendItem[];
    };

    export type VueUiTooltipSlotProps = {
        config: VueUiTreemapConfig;
        datapoint: VueUiTreemapDatapoint;
        series: VueUiTreemapSeriesItem[];
        seriesIndex: number;
    };

    export type VueUiTreemapOptionZoomSlotProps = {
        toggleZoom: () => void;
        isZoomLocked: boolean;
    };

    export type VueUiTreemapProps = {
        config?: VueUiTreemapConfig;
        dataset: VueUiTreemapDatasetItem[];
    };

    export type VueUiTreemapEmitSelectLegend = VueUiTreemapSeriesItem[];

    export type VueUiTreemapEmitSelectDatapoint = VueUiTreemapDatapoint;

    export type VueUiTreemapEmitCopyAlt = {
        config: VueUiTreemapConfig;
        dataset: VueUiTreemapDatapoint[];
    };

    export type VueUiTreemapEmits = {
        selectLegend: (payload: VueUiTreemapEmitSelectLegend) => void;
        selectDatapoint: (payload: VueUiTreemapEmitSelectDatapoint) => void;
        copyAlt: (payload: VueUiTreemapEmitCopyAlt) => void;
    };

    const VueUiTreemapBase: DefineComponent<
        VueUiTreemapProps,
        {},
        {},
        {},
        {},
        {},
        {},
        VueUiTreemapEmits
    >;

    export const VueUiTreemap: typeof VueUiTreemapBase & {
        new (): VueUiTreemapExpose & {
            $slots: CommonAnnotatorSlots & {
                ['custom-menu-before']?: () => VNodeChild;
                ['custom-menu-after']?: () => VNodeChild;
                menuIcon?: (props: VueUiMenuIconSlotProps) => VNodeChild;
                optionTooltip?: () => VNodeChild;
                optionPdf?: () => VNodeChild;
                optionCsv?: () => VNodeChild;
                optionImg?: () => VNodeChild;
                optionSvg?: () => VNodeChild;
                optionTable?: () => VNodeChild;
                optionZoom?: (
                    props: VueUiTreemapOptionZoomSlotProps,
                ) => VNodeChild;
                optionFullscreen?: (
                    props: VueUiOptionFullscreenSlotProps,
                ) => VNodeChild;
                optionAltCopy?: () => VNodeChild;
                optionAnnotator?: (
                    props: VueUiOptionAnnotatorSlotProps,
                ) => VNodeChild;
                ['breadcrumb-label']?: (
                    props: VueUiTreemapBreadcrumbLabelSlotProps,
                ) => VNodeChild;
                ['breadcrumb-arrow']?: () => VNodeChild;
                rect?: (props: VueUiTreemapRectSlotProps) => VNodeChild;
                svg?: (props: VueUiTreemapSvgSlotProps) => VNodeChild;
                'svg-underlayer'?: (
                    props: VueUiTreemapSvgSlotProps,
                ) => VNodeChild;
                hint?: (
                    props: VueUiKeyboardNavigationHintSlotProps,
                ) => VNodeChild;
                watermark?: (props: VueUiWatermarkSlotProps) => VNodeChild;
                source?: () => VNodeChild;
                skeleton?: () => VNodeChild;
                legend?: (props: VueUiTreemapLegendSlotProps) => VNodeChild;
                ['tooltip-before']?: (
                    props: VueUiTooltipSlotProps,
                ) => VNodeChild;
                tooltip?: (props: VueUiTooltipSlotProps) => VNodeChild;
                ['tooltip-after']?: (
                    props: VueUiTooltipSlotProps,
                ) => VNodeChild;
            };
        };
    };

    export type VueUiKpiConfig = {
        devHints?: DevHints;
        debug?: boolean;
        animationFrames?: number;
        animationValueStart?: number;
        backgroundColor?: string;
        fontFamily?: string;
        layoutClass?: string;
        layoutCss?: string;
        prefix?: string;
        suffix?: string;
        title?: string;
        titleBold?: boolean;
        titleColor?: string;
        titleClass?: string;
        titleCss?: string;
        titleFontSize?: number;
        useAnimation?: boolean;
        valueBold?: boolean;
        valueColor?: string;
        valueClass?: string;
        valueCss?: string;
        valueFontSize?: number;
        valueRounding?: number;
        formatter?: Formatter;
        analogDigits?: {
            show?: boolean;
            height?: number;
            color?: string;
            skeletonColor?: string;
        };
    };

    export type VueUiKpiCommentSlotProps = {
        comment: number;
    };

    export type VueUiKpiProps = {
        dataset: number;
        config?: VueUiKpiConfig;
    };

    const VueUiKpiBase: DefineComponent<VueUiKpiProps>;

    export const VueUiKpi: typeof VueUiKpiBase & {
        new (): {
            $slots: {
                title?: (props: VueUiKpiCommentSlotProps) => VNodeChild;
                ['comment-before']?: (
                    props: VueUiKpiCommentSlotProps,
                ) => VNodeChild;
                ['value']?: (props: VueUiKpiCommentSlotProps) => VNodeChild;
                ['comment-after']?: (
                    props: VueUiKpiCommentSlotProps,
                ) => VNodeChild;
            };
        };
    };

    export type VueUiGalaxyDatasetItem = VueUiDonutDatasetItem;

    export type VueUiGalaxyConfig = {
        devHints?: DevHints;
        skeletonDataset?: VueUiBuiltInSkeletonDataset<
            VueUiGalaxyDatasetItem[]
        > | null;
        skeletonConfig?: VueUiBuiltInSkeletonConfig<VueUiGalaxyConfig> | null;
        debug?: boolean; // v3
        loading?: boolean; // v3
        responsive?: boolean; // v3
        a11y?: A11YConfig;
        transitions?: ChartTransitions;
        events?: {
            // v3
            datapointEnter?: VueUiGalaxyEvent; // v3
            datapointLeave?: VueUiGalaxyEvent; // v3
            datapointClick?: VueUiGalaxyEvent; // v3
        };
        theme?: Theme;
        customPalette?: string[];
        /** Animate legend changes when transitions and motion preferences allow it. Default: true. */
        useAnimation?: boolean;
        /** Positive speed multiplier for legend animation. Default: 1 (200 ms). */
        animationSpeed?: number;
        useCssAnimation?: boolean;
        useBlurOnHover?: boolean;
        style?: {
            fontFamily?: string;
            chart?: {
                backgroundColor?: string;
                color?: string;
                layout?: {
                    arcs?: {
                        strokeWidth?: number;
                        borderWidth?: number;
                        offsetX?: number;
                        offsetY?: number;
                        hoverEffect?: {
                            show?: boolean;
                            multiplicator?: number;
                        };
                        gradient?: {
                            show?: boolean;
                            intensity?: number;
                            color?: string;
                        };
                    };
                    labels?: {
                        dataLabels?: {
                            show?: boolean;
                            showName?: boolean;
                            showValue?: boolean;
                            showPercentage?: boolean;
                            /** Hide chart labels below this percentage of the visible total. */
                            hideUnderValue?: number;
                            /** Use compact callouts at or below this percentage. */
                            smallArcClusterThreshold?: number;
                            smallArcClusterFontSize?: number;
                            roundingValue?: number;
                            roundingPercentage?: number;
                            fontSize?: number;
                            bold?: boolean;
                            color?: string | null;
                            showValueFirst?: boolean;
                            usePercentageParens?: boolean;
                            useValueParens?: boolean;
                            prefix?: string;
                            suffix?: string;
                            formatter?: Formatter;
                        };
                    };
                };
                legend?: ChartBaseLegend & {
                    backgroundColor?: string;
                    roundingValue?: number;
                    roundingPercentage?: number;
                    showValue?: boolean;
                    showPercentage?: boolean;
                    position?: 'bottom' | 'top';
                };
                title?: ChartTitle;
                tooltip?: ChartTooltip & {
                    showValue?: boolean;
                    showPercentage: boolean;
                    roundingValue?: number;
                    roundingPercentage?: number;
                    customFormat?:
                        | null
                        | ((
                              params: VueUiTooltipParams<
                                  VueUiGalaxyDatapoint,
                                  VueUiGalaxySeriesItem[],
                                  VueUiGalaxyConfig
                              >,
                          ) => string);
                };
            };
        };
        table?: {
            show?: boolean;
            useDialog?: boolean;
            responsiveBreakpoint?: number;
            columnNames?: {
                series?: string;
                value?: string;
                percentage?: string;
            };
            th?: ChartTableCell;
            td?: ChartTableCell & {
                roundingValue?: number;
                roundingPercentage?: number;
            };
        };
        userOptions?: ChartUserOptions<
            VueUiGalaxyFormattedDatapoint[],
            VueUiGalaxyConfig
        >;
    };

    export type VueUiGalaxyDatapoint = VueUiGalaxyDatasetItem & {
        color: string;
        id: string;
        path: string;
        points: number;
        proportion: number;
        seriesIndex: number;
        value: number;
        absoluteIndex: number;
    };

    export type VueUiGalaxySeriesItem = VueUiGalaxyDatasetItem & {
        id: string;
        color: string;
        seriesIndex: number;
        value: number;
    };

    export type VueUiGalaxyExpose = {
        getData(): Promise<
            Array<{
                name: string;
                color: string;
                value: number;
            }>
        >;
        getImage(options?: { scale?: number }): GetImagePromise;
        generateCsv(): void;
        generateImage(): void;
        generatePdf(): void;
        generateSvg(): void;
        toggleTable(): void;
        toggleLabels(): void;
        toggleTooltip(): void;
        toggleAnnotator(): void;
        toggleFullscreen(): void;
        showSeries(name: string): void;
        hideSeries(name: string): void;
    };

    export type VueUiGalaxyFormattedDatapoint = {
        absoluteIndex: number;
        absoluteValues: Array<number | null>;
        color: string;
        id: string;
        name: string;
        value: number;
    };

    export type VueUiGalaxyLegendItem = VueUiGalaxyFormattedDatapoint & {
        display: string;
        isSegregated: boolean;
        opacity: number;
        proportion: number;
        segregate: () => void;
        shape: Shape;
    };

    export type VueUiGalaxyDatapointTooltip = Omit<
        VueUiGalaxyLegendItem,
        'isSegregated' | 'segregate'
    > & {
        path: string;
        points: number;
    };

    export type VueUiGalaxyTooltipSlotProps = {
        datapoint: VueUiGalaxyDatapointTooltip;
        series: VueUiGalaxyFormattedDatapoint[];
        seriesIndex: number;
        config: VueUiGalaxyConfig;
    };

    export type VueUiGalaxyLegendSlotProps = {
        legend: VueUiGalaxyLegendItem[];
    };

    export type VueUiGalaxySvgSlotProps = {
        svg: {
            height: number;
            isPrintingImg: boolean;
            isPrintingSvg: boolean;
            viewBox: string;
            width: number;
        };
    };

    export type VueUiGalaxyProps = {
        config?: VueUiGalaxyConfig;
        dataset: VueUiGalaxyDatasetItem[];
    };

    export type VueUiGalaxyEmitSelectLegend = Array<{
        name: string;
        color: string;
        value: number;
    }>;

    export type VueUiGalaxyEmitSelectDatapoint =
        VueUiGalaxyFormattedDatapoint & {
            path: string;
            points: number;
            proportion: number;
            seriesIndex: number;
        };

    export type VueUiGalaxyEmitCopyAlt = {
        config: VueUiGalaxyConfig;
        dataset: VueUiGalaxyFormattedDatapoint[];
    };

    export type VueUiGalaxyEmits = {
        selectLegend: (payload: VueUiGalaxyEmitSelectLegend) => void;
        selectDatapoint: (payload: VueUiGalaxyEmitSelectDatapoint) => void;
        copyAlt: (payload: VueUiGalaxyEmitCopyAlt) => void;
    };

    const VueUiGalaxyBase: DefineComponent<
        VueUiGalaxyProps,
        {},
        {},
        {},
        {},
        {},
        {},
        VueUiGalaxyEmits
    >;

    export const VueUiGalaxy: typeof VueUiGalaxyBase & {
        new (): VueUiGalaxyExpose & {
            $slots: CommonAnnotatorSlots & {
                ['custom-menu-before']?: () => VNodeChild;
                ['custom-menu-after']?: () => VNodeChild;
                menuIcon?: (props: VueUiMenuIconSlotProps) => VNodeChild;
                optionTooltip?: () => VNodeChild;
                optionPdf?: () => VNodeChild;
                optionCsv?: () => VNodeChild;
                optionImg?: () => VNodeChild;
                optionSvg?: () => VNodeChild;
                optionLabels?: () => VNodeChild;
                optionTable?: () => VNodeChild;
                optionFullscreen?: (
                    props: VueUiOptionFullscreenSlotProps,
                ) => VNodeChild;
                optionAnnotator?: (
                    props: VueUiOptionAnnotatorSlotProps,
                ) => VNodeChild;
                optionAltCopy?: () => VNodeChild;
                ['chart-background']?: () => VNodeChild;
                svg?: (props: VueUiGalaxySvgSlotProps) => VNodeChild;
                'svg-underlayer'?: (
                    props: VueUiGalaxySvgSlotProps,
                ) => VNodeChild;
                hint?: (
                    props: VueUiKeyboardNavigationHintSlotProps,
                ) => VNodeChild;
                watermark?: (props: VueUiWatermarkSlotProps) => VNodeChild;
                legend?: (props: VueUiGalaxyLegendSlotProps) => VNodeChild;
                source?: () => VNodeChild;
                ['tooltip-before']?: (
                    props: VueUiGalaxyTooltipSlotProps,
                ) => VNodeChild;
                tooltip?: (props: VueUiGalaxyTooltipSlotProps) => VNodeChild;
                ['tooltip-after']?: (
                    props: VueUiGalaxyTooltipSlotProps,
                ) => VNodeChild;
                skeleton?: () => VNodeChild;
            };
        };
    };

    export type VueUiSparkgaugeDataset = {
        value: number;
        min: number;
        max: number;
        title?: string;
    };

    export type VueUiSparkgaugeConfig = {
        devHints?: DevHints;
        skeletonConfig?: VueUiBuiltInSkeletonConfig<VueUiSparkgaugeConfig> | null;
        skeletonDataset?: VueUiBuiltInSkeletonDataset<VueUiSparkgaugeDataset> | null;
        debug?: boolean; // v3
        loading?: boolean; // v3
        theme?: Theme;
        style?: {
            fontFamily?: string;
            background?: string;
            height?: number;
            basePosition?: number;
            animation?: {
                show?: boolean;
                speedMs?: number;
            };
            title?: {
                show?: boolean;
                fontSize?: number;
                position?: 'top' | 'bottom';
                textAlign?: TextAlign;
                bold?: boolean;
                color?: string;
            };
            dataLabel?: {
                fontSize?: number;
                autoColor?: boolean;
                color?: string;
                offsetY?: number;
                bold?: boolean;
                rounding?: number;
                prefix?: string;
                suffix?: string;
                formatter?: Formatter;
            };
            colors?: {
                min?: string;
                max?: string;
                showGradient?: boolean;
            };
            track?: {
                autoColor?: boolean;
                color?: string;
                strokeLinecap?: 'round' | 'square' | 'butt';
            };
            gutter?: {
                color?: string;
                strokeLinecap?: 'round' | 'square' | 'butt';
            };
        };
    };

    export type VueUiSparkgaugeProps = {
        dataset: VueUiSparkgaugeDataset;
        config?: VueUiSparkgaugeConfig;
    };

    const VueUiSparkgaugeBase: DefineComponent<VueUiSparkgaugeProps>;

    export const VueUiSparkgauge: typeof VueUiSparkgaugeBase & {
        new (): {
            $slots: {
                ['chart-background']?: () => VNodeChild;
                source?: () => VNodeChild;
                skeleton?: () => VNodeChild;
            };
        };
    };

    export type VueUiMiniLoaderConfigType = {
        gutterColor?: string;
        gutterOpacity?: number;
        gutterBlur?: number;
        trackHueRotate?: number;
        trackBlur?: number;
        trackColor?: string;
    };

    export type VueUiMiniLoaderConfig = {
        devHints?: DevHints;
        type?: 'line' | 'bar' | 'onion';
        onion?: VueUiMiniLoaderConfigType;
        line?: VueUiMiniLoaderConfigType;
        bar?: VueUiMiniLoaderConfigType;
    };

    export const VueUiMiniLoader: DefineComponent<{
        config?: VueUiMiniLoaderConfig;
    }>;

    export const Arrow: DefineComponent<{
        markerEnd?: boolean;
        markerSize?: number;
        markerStart?: boolean;
        stroke?: string;
        strokeDasharray?: number;
        strokeLinecap?: 'round' | 'butt' | 'square';
        strokeWidth?: number;
        x1: number;
        x2: number;
        y1: number;
        y2: number;
    }>;

    export type VueUiTableSparklineDatasetItem = {
        name: string;
        values: Array<number | null>;
        color?: string;
    };

    export type VueUiTableSparklineConfig = {
        debug?: boolean;
        devHints?: DevHints;
        theme?: Theme;
        customPalette?: string[];
        responsiveBreakpoint?: number;
        showAverage?: boolean;
        showMedian?: boolean;
        showTotal?: boolean;
        roundingAverage?: number;
        roundingMedian?: number;
        roundingValues?: number;
        roundingTotal?: number;
        prefix?: string;
        suffix?: string;
        showSparklines?: boolean;
        fontFamily?: string;
        colNames?: string[];
        sortedDataColumnIndices?: number[];
        sortedSeriesName?: boolean;
        sortedSum?: boolean;
        sortedAverage?: boolean;
        sortedMedian?: boolean;
        resetSortOnClickOutside?: boolean;
        formatter?: Formatter;
        sparkline?: {
            useGradient?: boolean;
            showArea?: boolean;
            strokeWidth?: number;
            type?: 'line' | 'bar';
            smooth?: boolean;
            cutNullValues?: boolean;
            dimensions?: {
                width?: number;
                heightRatio?: number;
            };
            animation?: {
                show?: boolean;
                animationFrames?: number;
            };
        };
        translations?: {
            serie?: string;
            total?: string;
            average?: string;
            median?: string;
            chart?: string;
        };
        title?: {
            backgroundColor?: string;
            text?: string;
            fontSize?: number;
            color?: string;
            bold?: boolean;
            textAlign?: TextAlign;
            subtitle?: {
                text?: string;
                color?: string;
                fontSize?: number;
                bold?: boolean;
            };
        };
        thead?: ChartTableCell & {
            fontSize?: number;
            textAlign?: TextAlign;
            bold?: boolean;
        };
        tbody?: ChartTableCell & {
            fontSize?: number;
            textAlign?: TextAlign;
            bold?: boolean;
            showColorMarker?: boolean;
            selectedColor?: {
                useSerieColor?: boolean;
                fallback?: string;
            };
        };
        userOptions?: ChartUserOptions<
            VueUiTableSparklineFormattedDatasetItem[],
            VueUiTableSparklineConfig
        >;
    };

    export type VueUiTableSparklineFormattedDatasetItem = {
        average: number;
        color: string;
        median: number;
        name: string;
        sparklineDataset: Array<{ period: string; value: number | null }>;
        sum: number;
        values: Array<number | null>;
    };

    export type VueUiTableSparklineProps = {
        dataset: VueUiTableSparklineDatasetItem[];
        config: VueUiTableSparklineConfig;
    };

    export type VueUiTableSparklineEmitCopyAlt = {
        config: VueUiTableSparklineConfig;
        dataset: VueUiTableSparklineFormattedDatasetItem[];
    };

    export type VueUiTableSparklineEmits = {
        copyAlt: (payload: VueUiTableSparklineEmitCopyAlt) => void;
    };

    const VueUiTableSparklineBase: DefineComponent<
        VueUiTableSparklineProps,
        {},
        {},
        {},
        {},
        {},
        {},
        VueUiTableSparklineEmits
    >;

    export const VueUiTableSparkline: typeof VueUiTableSparklineBase & {
        new (): {
            $slots: {
                ['custom-menu-before']?: () => VNodeChild;
                ['custom-menu-after']?: () => VNodeChild;
                menuIcon?: (props: VueUiMenuIconSlotProps) => VNodeChild;
                optionPdf?: () => VNodeChild;
                optionCsv?: () => VNodeChild;
                optionImg?: () => VNodeChild;
                optionFullscreen?: (
                    props: VueUiOptionFullscreenSlotProps,
                ) => VNodeChild;
                optionAltCopy?: () => VNodeChild;
                source?: () => VNodeChild;
            };
        };
    };

    export type VueUiMoleculeDatasetNode = {
        name: string;
        details?: string;
        nodes?: VueUiMoleculeDatasetNode[];
        color?: string;
    };

    export type VueUiMoleculeConfig = {
        devHints?: DevHints;
        skeletonDataset?: VueUiBuiltInSkeletonDataset<
            VueUiMoleculeDatasetNode[]
        > | null;
        skeletonConfig?: VueUiBuiltInSkeletonConfig<VueUiMoleculeConfig> | null;
        debug?: boolean; // v3
        loading?: boolean; // v3
        events?: {
            datapointEnter?: VueUiMoleculeEvent; // v3
            datapointLeave?: VueUiMoleculeEvent; // v3
            datapointClick?: VueUiMoleculeEvent; // v3
        };
        theme?: Theme;
        customPalette?: string[];
        style?: {
            fontFamily?: string;
            chart?: {
                backgroundColor?: string;
                color?: string;
                nodes?: {
                    stroke?: string;
                    strokeHovered?: string;
                };
                links?: {
                    stroke?: string;
                    strokeWidth?: number;
                    useChildColor?: boolean;
                };
                title?: ChartTitle;
                tooltip?: ChartTooltip & {
                    customFormat?:
                        | null
                        | ((
                              params: VueUiTooltipParams<
                                  VueUiMoleculeDatapoint,
                                  VueUiMoleculeDatapoint[],
                                  VueUiMoleculeConfig
                              >,
                          ) => string);
                };
                zoom?: {
                    show?: boolean;
                    speed?: number;
                };
            };
        };
        table?: {
            show?: boolean;
            useDialog?: boolean;
            responsiveBreakpoint?: number;
            th?: ChartTableCell;
            td?: ChartTableCell;
            translations?: {
                nodeName?: string;
                details?: string;
                ancestor?: string;
            };
        };
        userOptions?: ChartUserOptions<
            VueUiMoleculeDatapoint[],
            VueUiMoleculeConfig
        >;
    };

    export type VueUiMoleculeDatapoint = {
        circleRadius: number;
        color: string;
        name: string;
        details?: string;
        nodes?: VueUiMoleculeDatapoint[];
        ancestor?: VueUiMoleculeDatapoint;
        polygonPath: {
            coordinates: Array<{
                x: number;
                y: number;
            }>;
        };
        strokeWidth: number;
        uid: string;
    };

    export type VueUiMoleculeExpose = {
        getData(): Promise<Array<VueUiMoleculeDatapoint>>;
        getImage(options?: { scale?: number }): GetImagePromise;
        generatePdf(): void;
        generateCsv(): void;
        generateImage(): void;
        generateSvg(): void;
        toggleTable(): void;
        toggleTooltip(): void;
        toggleLabels(): void;
        toggleAnnotator(): void;
        toggleFullscreen(): void;
        toggleZoom(): void;
    };

    export type VueUiMoleculeOptionZoomSlotProps = {
        toggleZoom: () => void;
        isZoomLocked: boolean;
    };

    export type VueUiMoleculeNodeSlotProps = {
        node: VueUiMoleculeDatapoint;
    };

    export type VueUiMoleculeNodeSvgSlotProps = {
        nodeSvg: {
            x: number;
            y: number;
            radius: number;
            color: string;
            stroke: string;
            strokeWidth: number;
            isSelected: boolean;
            onClick: () => void;
            onEnter: () => void;
            onLeave: () => void;
        };
    };

    export type VueUiMoleculeSvgSlotProps = {
        svg: {
            drawingArea: {
                x: number;
                y: number;
                width: number;
                height: number;
            };
            height: number;
            isPrintingImg: boolean;
            isPrintingSvg: boolean;
            width: number;
        };
    };

    export type VueUiMoleculeTooltipSlotProps = {
        config: VueUiMoleculeConfig;
        datapoint: VueUiMoleculeDatapoint;
        series: VueUiMoleculeDatapoint[];
        seriesIndex: number;
    };

    export type VueUiMoleculeProps = {
        dataset: VueUiMoleculeDatasetNode[];
        config?: VueUiMoleculeConfig;
    };

    export type VueUiMoleculeEmitSelectNode = VueUiMoleculeDatapoint;

    export type VueUiMoleculeEmitCopyAlt = {
        config: VueUiMoleculeConfig;
        dataset: VueUiMoleculeDatapoint[];
    };

    export type VueUiMoleculeEmits = {
        selectNode: (payload: VueUiMoleculeEmitSelectNode) => void;
        copyAlt: (payload: VueUiMoleculeEmitCopyAlt) => void;
    };

    const VueUiMoleculeBase: DefineComponent<
        VueUiMoleculeProps,
        {},
        {},
        {},
        {},
        {},
        {},
        VueUiMoleculeEmits
    >;

    export const VueUiMolecule: typeof VueUiMoleculeBase & {
        new (): VueUiMoleculeExpose & {
            $slots: CommonAnnotatorSlots & {
                ['custom-menu-before']?: () => VNodeChild;
                ['custom-menu-after']?: () => VNodeChild;
                menuIcon?: (props: VueUiMenuIconSlotProps) => VNodeChild;
                optionTooltip?: () => VNodeChild;
                optionPdf?: () => VNodeChild;
                optionCsv?: () => VNodeChild;
                optionImg?: () => VNodeChild;
                optionSvg?: () => VNodeChild;
                optionTable?: () => VNodeChild;
                optionLabels?: () => VNodeChild;
                optionFullscreen?: (
                    props: VueUiOptionFullscreenSlotProps,
                ) => VNodeChild;
                optionAltCopy?: () => VNodeChild;
                optionAnnotator?: (
                    props: VueUiOptionAnnotatorSlotProps,
                ) => VNodeChild;
                optionZoom?: (
                    props: VueUiMoleculeOptionZoomSlotProps,
                ) => VNodeChild;
                ['chart-background']?: () => VNodeChild;
                node?: (props: VueUiMoleculeNodeSlotProps) => VNodeChild;
                ['node-svg']?: (
                    props: VueUiMoleculeNodeSvgSlotProps,
                ) => VNodeChild;
                svg?: (props: VueUiMoleculeSvgSlotProps) => VNodeChild;
                'svg-underlayer'?: (
                    props: VueUiMoleculeSvgSlotProps,
                ) => VNodeChild;
                watermark?: (props: VueUiWatermarkSlotProps) => VNodeChild;
                ['reset-action']?: (
                    props: VueUiResetActionSlotProps,
                ) => VNodeChild;
                source?: () => VNodeChild;
                ['tooltip-before']?: (
                    props: VueUiMoleculeTooltipSlotProps,
                ) => VNodeChild;
                tooltip?: (props: VueUiMoleculeTooltipSlotProps) => VNodeChild;
                ['tooltip-after']?: (
                    props: VueUiMoleculeTooltipSlotProps,
                ) => VNodeChild;
            };
        };
    };

    export type VueUiDigitsConfig = {
        devHints?: DevHints;
        backgroundColor?: string;
        height?: string;
        width?: string;
        digits?: {
            color?: string;
            skeletonColor?: string;
            thickness?: number;
        };
    };

    export const VueUiDigits: DefineComponent<{
        dataset: number;
        config?: VueUiDigitsConfig;
    }>;

    export type VueUi3dBarDatasetBreakdown = {
        name: string;
        value: number;
    };

    export type VueUi3dBarDataset = {
        percentage?: number;
        series?: Array<{
            [key: string]: unknown;
            name: string;
            value: number;
            color?: string;
            breakdown?: VueUi3dBarDatasetBreakdown[];
        }>;
    };

    export type VueUi3dBarDatapoint = {
        [key: string]: unknown;
        breakdown: null | Array<{
            name: string;
            value: number;
        }>;
        color: string;
        fill: Object; // Feeling too lazy to drill that one
        id: string;
        name: string;
        proportion: number;
        seriesIndex: number;
        value: number;
    };

    export type VueUi3dBarConfig = {
        devHints?: DevHints;
        skeletonDataset?: VueUiBuiltInSkeletonDataset<VueUi3dBarDataset> | null;
        skeletonConfig?: VueUiBuiltInSkeletonConfig<VueUi3dBarConfig> | null;
        debug?: boolean; // v3
        loading?: boolean; // v3
        responsive?: boolean; // v3
        a11y?: A11YConfig;
        events?: {
            // v3
            datapointEnter?: VueUi3dBarEvent; // v3
            datapointLeave?: VueUi3dBarEvent; // v3
            datapointClick?: VueUi3dBarEvent; // v3
        };
        useCssAnimation?: boolean; // v3
        theme?: Theme;
        customPalette?: string[];
        style?: {
            fontFamily?: string;
            shape?: 'bar' | 'tube';
            chart?: {
                animation?: {
                    use?: boolean;
                    speed?: number;
                    acceleration?: number;
                };
                backgroundColor?: string;
                color?: string;
                bar?: {
                    color?: string;
                    stroke?: string;
                    strokeWidth?: number;
                    shadeColor?: string;
                };
                box?: {
                    stroke?: string;
                    strokeWidth?: number;
                    strokeDasharray?: number;
                    dimensions?: {
                        width?: number;
                        height?: number;
                        top?: number;
                        bottom?: number;
                        left?: number;
                        right?: number;
                        perspective?: number;
                    };
                };
                title?: ChartTitle;
                legend?: {
                    showDefault?: boolean;
                    fontSize?: number;
                    color?: string;
                    bold?: boolean;
                    roundingValue?: number;
                    roundingPercentage?: number;
                    prefix?: string;
                    suffix?: string;
                    hideUnderPercentage?: number;
                };
                dataLabel?: {
                    show?: boolean;
                    bold?: boolean;
                    color?: string;
                    fontSize?: number;
                    rounding?: number;
                    formatter?: Formatter;
                };
            };
        };
        userOptions?: ChartUserOptions<
            Pick<VueUi3dBarDataset, 'series'>,
            VueUi3dBarConfig
        >;
        table?: {
            show?: boolean;
            useDialog?: boolean;
            responsiveBreakpoint?: number;
            columnNames?: {
                series?: string;
                value?: string;
                percentage?: string;
            };
            th?: ChartTableCell;
            td?: ChartTableCell & {
                roundingValue?: number;
                roundingPercentage?: number;
            };
        };
    };

    export type VueUi3dBarExpose = {
        getImage(options?: { scale?: number }): GetImagePromise;
        generatePdf(): void;
        generateCsv(): void;
        generateSvg(): void;
        generateImage(): void;
        toggleTable(): void;
        toggleAnnotator(): void;
        toggleFullscreen(): void;
    };

    export type VueUi3dBarProps = {
        config?: VueUi3dBarConfig;
        dataset: VueUi3dBarDataset;
    };

    export type VueUi3dBarEmitSelectDatapoint = {
        breakdown: Array<{ name: string; value: number }>;
        color: string;
        fill: Record<string, any>;
        id: string;
        name: string;
        proportion: number;
        seriesIndex: number;
        value: number;
    };

    export type VueUi3dBarEmitCopyAlt = {
        config: VueUi3dBarConfig;
        dataset: VueUi3dBarDataset;
    };

    export type VueUi3dBarEmits = {
        selectDatapoint: (payload: VueUi3dBarEmitSelectDatapoint) => void;
        copyAlt: (payload: VueUi3dBarEmitCopyAlt) => void;
    };

    const VueUi3dBarBase: DefineComponent<
        VueUi3dBarProps,
        {},
        {},
        {},
        {},
        {},
        {},
        VueUi3dBarEmits
    >;

    export type VueUi3dBarLegendSlotProps = {
        config: VueUi3dBarConfig;
        datapoint: VueUi3dBarDatapoint;
        dataset: Array<
            VueUi3dBarDatapoint & {
                id: string;
                fill: Record<string, unknown>;
            }
        >;
        ref_for: boolean;
    };

    export type VueUi3dBarSvgSlotProps = {
        svg: {
            height: number;
            width: number;
            absoluteWidth: number;
            top: number;
            bottom: number;
            left: number;
            right: number;
            perspective: number;
        };
    };

    export const VueUi3dBar: typeof VueUi3dBarBase & {
        new (): VueUi3dBarExpose & {
            $slots: CommonAnnotatorSlots & {
                ['custom-menu-before']?: () => VNodeChild;
                ['custom-menu-after']?: () => VNodeChild;
                menuIcon?: (props: VueUiMenuIconSlotProps) => VNodeChild;
                optionPdf?: () => VNodeChild;
                optionCsv?: () => VNodeChild;
                optionImg?: () => VNodeChild;
                optionSvg?: () => VNodeChild;
                optionTable?: () => VNodeChild;
                optionFullscreen?: (
                    props: VueUiOptionFullscreenSlotProps,
                ) => VNodeChild;
                optionAnnotator?: (
                    props: VueUiOptionAnnotatorSlotProps,
                ) => VNodeChild;
                optionAltCopy?: () => VNodeChild;
                ['chart-background']?: () => VNodeChild;
                legend?: (props: VueUi3dBarLegendSlotProps) => VNodeChild;
                svg?: (props: VueUi3dBarSvgSlotProps) => VNodeChild;
                'svg-underlayer'?: (
                    props: VueUi3dBarSvgSlotProps,
                ) => VNodeChild;
                watermark?: (props: VueUiWatermarkSlotProps) => VNodeChild;
                source?: () => VNodeChild;
                skeleton?: () => VNodeChild;
            };
        };
    };

    export type VueUiMoodRadarDataset = {
        '1': number;
        '2': number;
        '3': number;
        '4': number;
        '5': number;
    };

    export type VueUiMoodRadarDatapoint = {
        index: number;
        key: '1' | '2' | '3' | '4' | '5';
        value: number;
        proportion: number;
        color: string;
        onSelect: () => void;
    };

    export type VueUiMoodRadarConfig = {
        devHints?: DevHints;
        skeletonConfig?: VueUiBuiltInSkeletonConfig<VueUiMoodRadarConfig> | null;
        skeletonDataset?: VueUiBuiltInSkeletonDataset<VueUiMoodRadarDataset> | null;
        debug?: boolean; // v3
        loading?: boolean; // v3
        responsive?: boolean; // v3
        a11y?: A11YConfig;
        events?: {
            datapointEnter?: VueUiMoodRadarEvent; // v3
            datapointLeave?: VueUiMoodRadarEvent; // v3
            datapointClick?: VueUiMoodRadarEvent; // v3
        };
        theme?: Theme;
        style?: {
            fontFamily?: string;
            chart?: {
                backgroundColor?: string;
                color?: string;
                layout?: {
                    grid?: {
                        show?: boolean;
                        stroke?: string;
                        strokeWidth?: number;
                    };
                    outerPolygon?: {
                        stroke?: string;
                        strokeWidth?: number;
                    };
                    dataPolygon?: {
                        color?: string;
                        opacity?: number;
                        gradient?: {
                            show?: boolean;
                            intensity?: number;
                        };
                        stroke?: string;
                        strokeWidth?: number;
                    };
                    smileys?: {
                        strokeWidth?: number;
                        colors?: {
                            '1': string;
                            '2': string;
                            '3': string;
                            '4': string;
                            '5': string;
                        };
                    };
                    dataLabel?: {
                        color?: string;
                        roundingPercentage?: number;
                        roundingValue?: number;
                        bold?: boolean;
                        formatter?: Formatter;
                        prefix?: string;
                        suffix?: string;
                    };
                };
                title?: ChartTitle;
                legend?: ChartBaseLegend & {
                    backgroundColor?: string;
                    roundingPercentage?: number;
                    roundingValue?: number;
                    position?: 'bottom' | 'top';
                };
            };
        };
        table?: {
            show?: boolean;
            useDialog?: boolean;
            responsiveBreakpoint?: number;
            columnNames?: {
                series?: string;
                value?: string;
                percentage?: string;
            };
            th?: ChartTableCell;
            td?: ChartTableCell & {
                roundingValue?: number;
                roundingPercentage?: number;
            };
        };
        userOptions?: ChartUserOptions<
            VueUiMoodRadarDatapoint[],
            VueUiMoodRadarConfig
        >;
    };

    export type VueUiMoodRadarExpose = {
        getData(): Promise<
            Array<{
                color: string;
                index: number;
                key: string;
                proportion: number;
                value: number;
            }>
        >;
        getImage(options?: { scale?: number }): GetImagePromise;
        generatePdf(): void;
        generateCsv(): void;
        generateImage(): void;
        generateSvg(): void;
        toggleTable(): void;
        toggleAnnotator(): void;
        toggleFullscreen(): void;
    };

    export type VueUiMoodRadarSvgSlotProps = {
        svg: {
            height: number;
            isPrintingImg: boolean;
            isPrintingSvg: boolean;
            width: number;
        };
    };

    export type VueUiMoodRadarLegendSlotProps = {
        legend: VueUiMoodRadarDatapoint[];
    };

    export type VueUiMoodRadarProps = {
        dataset: VueUiMoodRadarDataset;
        config?: VueUiMoodRadarConfig;
    };

    export type VueUiMoodRadarEmitCopyAlt = {
        config: VueUiMoodRadarConfig;
        dataset: VueUiMoodRadarDatapoint[];
    };

    export type VueUiMoodRadarEmits = {
        copyAlt: (payload: VueUiMoodRadarEmitCopyAlt) => void;
    };

    const VueUiMoodRadarBase: DefineComponent<
        VueUiMoodRadarProps,
        {},
        {},
        {},
        {},
        {},
        {},
        VueUiMoodRadarEmits
    >;

    export const VueUiMoodRadar: typeof VueUiMoodRadarBase & {
        new (): VueUiMoodRadarExpose & {
            $slots: CommonAnnotatorSlots & {
                ['custom-menu-before']?: () => VNodeChild;
                ['custom-menu-after']?: () => VNodeChild;
                menuIcon?: (props: VueUiMenuIconSlotProps) => VNodeChild;
                optionPdf?: () => VNodeChild;
                optionCsv?: () => VNodeChild;
                optionImg?: () => VNodeChild;
                optionSvg?: () => VNodeChild;
                optionTable?: () => VNodeChild;
                optionFullscreen?: (
                    props: VueUiOptionFullscreenSlotProps,
                ) => VNodeChild;
                optionAltCopy?: () => VNodeChild;
                optionAnnotator?: (
                    props: VueUiOptionAnnotatorSlotProps,
                ) => VNodeChild;
                ['chart-background']?: () => VNodeChild;
                svg?: (props: VueUiMoodRadarSvgSlotProps) => VNodeChild;
                'svg-underlayer'?: (
                    props: VueUiMoodRadarSvgSlotProps,
                ) => VNodeChild;
                hint?: (
                    props: VueUiKeyboardNavigationHintSlotProps,
                ) => VNodeChild;
                watermark?: (props: VueUiWatermarkSlotProps) => VNodeChild;
                legend?: (props: VueUiMoodRadarLegendSlotProps) => VNodeChild;
                source?: () => VNodeChild;
                skeleton?: () => VNodeChild;
            };
        };
    };

    export type VueUiIconName =
        | 'analyze'
        | 'accessibility'
        | 'addColumn'
        | 'addRow'
        | 'aToZ'
        | 'accordion'
        | 'annotation'
        | 'annotator'
        | 'annotatorDisabled'
        | 'apiStream'
        | 'arrowBottom'
        | 'arrowLeft'
        | 'arrowRight'
        | 'arrowTop'
        | 'battery'
        | 'bell'
        | 'bellOff'
        | 'bellRing'
        | 'binary'
        | 'blur'
        | 'boxes'
        | 'branches'
        | 'bringToBack'
        | 'bringToFront'
        | 'bucket'
        | 'bucketEmpty'
        | 'bucketFill'
        | 'bucketRecycle'
        | 'bug'
        | 'building'
        | 'calendar'
        | 'carouselTable'
        | 'chart3dBar'
        | 'chartAgePyramid'
        | 'chartBar'
        | 'chartBullet'
        | 'chartBump'
        | 'chartCandlestick'
        | 'chartChestnut'
        | 'chartChord'
        | 'chartCirclePack'
        | 'chartCluster'
        | 'chartDag'
        | 'chartDonut'
        | 'chartDonutEvolution'
        | 'chartDumbbell'
        | 'chartFlow'
        | 'chartFunnel'
        | 'chartGalaxy'
        | 'chartGraph'
        | 'chartGauge'
        | 'chartHeatmap'
        | 'chartHill'
        | 'chartHistoryPlot'
        | 'chartLine'
        | 'chartMoodRadar'
        | 'chartNestedDonuts'
        | 'chartOnion'
        | 'chartParallelCoordinatePlot'
        | 'chartQuadrant'
        | 'chartRadar'
        | 'chartRelationCircle'
        | 'chartRidgeline'
        | 'chartRings'
        | 'chartScatter'
        | 'chartSparkHistogram'
        | 'chartSparkStackbar'
        | 'chartSparkbar'
        | 'chartSparkline'
        | 'chartStackbar'
        | 'chartStackline'
        | 'chartStripPlot'
        | 'chartSunburst'
        | 'chartTable'
        | 'chartTableSparkline'
        | 'chartThermometer'
        | 'chartTiremarks'
        | 'chartVerticalBar'
        | 'chartWaffle'
        | 'chartWheel'
        | 'chartWordCloud'
        | 'chartWordCloudZh'
        | 'check'
        | 'checkList'
        | 'chip'
        | 'chipAi'
        | 'chipBinary'
        | 'circle'
        | 'circleCancel'
        | 'circleCheck'
        | 'circleExclamation'
        | 'circleFill'
        | 'circleQuestion'
        | 'clankerCrazy'
        | 'clankerNasty'
        | 'clip'
        | 'clipBoard'
        | 'clipboardBar'
        | 'clipboardDonut'
        | 'clipboardLine'
        | 'clipboardVariable'
        | 'close'
        | 'cloud'
        | 'cloudRain'
        | 'colorPicker'
        | 'computer'
        | 'copy'
        | 'copyLeft'
        | 'croissant'
        | 'csv'
        | 'curlyBrackets'
        | 'curlySpread'
        | 'cursor'
        | 'dashboard'
        | 'database'
        | 'diamond'
        | 'diamondFill'
        | 'digit0'
        | 'digit1'
        | 'digit2'
        | 'digit3'
        | 'digit4'
        | 'digit5'
        | 'digit6'
        | 'digit7'
        | 'digit8'
        | 'digit9'
        | 'direction'
        | 'document'
        | 'doubleCheck'
        | 'doubleSpark'
        | 'download'
        | 'envelope'
        | 'excel'
        | 'exitFullscreen'
        | 'export'
        | 'externalLink'
        | 'eye'
        | 'file'
        | 'fileCsv'
        | 'filePdf'
        | 'filePlus'
        | 'filePng'
        | 'fileSvg'
        | 'fileSearch'
        | 'focus'
        | 'folder'
        | 'folderFill'
        | 'folderOpen'
        | 'folderOpenFill'
        | 'fork'
        | 'frameLine'
        | 'fullscreen'
        | 'func'
        | 'gisLayerQuery'
        | 'gisLayerSearch'
        | 'group'
        | 'hexagon'
        | 'hexagonFill'
        | 'hierarchy'
        | 'histogram'
        | 'histogramDown'
        | 'histogramUp'
        | 'home'
        | 'homeFilled'
        | 'hourglass'
        | 'htmlTag'
        | 'icons'
        | 'image'
        | 'key'
        | 'knobs'
        | 'kpi'
        | 'kpiBox'
        | 'labelClose'
        | 'labelOpen'
        | 'lambda'
        | 'lap'
        | 'laptop'
        | 'legend'
        | 'lightBulbOff'
        | 'lightBulbOn'
        | 'lineUp'
        | 'link'
        | 'listType'
        | 'lock'
        | 'magnify'
        | 'menu'
        | 'microscope'
        | 'minimap'
        | 'minus'
        | 'monitor'
        | 'moodEmbarrassed'
        | 'moodFlat'
        | 'moodHappy'
        | 'moodLaughing'
        | 'moodNeutral'
        | 'moodSad'
        | 'moodSurprised'
        | 'moodWink'
        | 'move'
        | 'mu'
        | 'network'
        | 'nineToZero'
        | 'npmx'
        | 'numbers'
        | 'palette'
        | 'pause'
        | 'pdf'
        | 'pentagon'
        | 'pentagonFill'
        | 'people'
        | 'people'
        | 'percentage'
        | 'percentageDown'
        | 'percentageUp'
        | 'person'
        | 'pi'
        | 'pie'
        | 'play'
        | 'plotArrow'
        | 'plotLine'
        | 'plug'
        | 'plus'
        | 'pointer'
        | 'printer'
        | 'puzzle'
        | 'puzzleFill'
        | 'ratio'
        | 'recycle'
        | 'refresh'
        | 'resize'
        | 'resizeTLBR'
        | 'resizeTRBL'
        | 'resizeX'
        | 'resizeY'
        | 'restart'
        | 'revert'
        | 'robot'
        | 'save'
        | 'scada'
        | 'screenshot'
        | 'selectAndGroup'
        | 'settings'
        | 'shield'
        | 'shieldExclam'
        | 'sigma'
        | 'skeleton'
        | 'sliders'
        | 'smiley'
        | 'sort'
        | 'spark'
        | 'spin'
        | 'spinner1'
        | 'spinner2'
        | 'spinner3'
        | 'spinner4'
        | 'sql'
        | 'sqlQuery'
        | 'sqlSearch'
        | 'square'
        | 'squareFill'
        | 'stack'
        | 'star'
        | 'starFace'
        | 'starFill'
        | 'stop'
        | 'sun'
        | 'svg'
        | 'tableClose'
        | 'tableDialogClose'
        | 'tableDialogOpen'
        | 'tableOpen'
        | 'tag'
        | 'target'
        | 'test'
        | 'text'
        | 'tooltip'
        | 'tooltipDisabled'
        | 'trash'
        | 'trend'
        | 'trendDown'
        | 'trendUp'
        | 'triangle'
        | 'triangleExclamation'
        | 'triangleFill'
        | 'triangleInformation'
        | 'twig'
        | 'ungroup'
        | 'unlock'
        | 'unplug'
        | 'unstack'
        | 'upload'
        | 'vueDataUi'
        | 'wifi'
        | 'world'
        | 'wrench'
        | 'zToA'
        | 'zeroToNine'
        | 'zoomLock'
        | 'zoomMinus'
        | 'zoomPlus'
        | 'zoomUnlock'
        | 'selectMultiple'
        | 'selectMultipleActive';

    export const VueUiIcon: DefineComponent<{
        name: VueUiIconName;
        stroke?: string;
        strokeWidth?: number;
        size?: number | string;
        isSpin?: boolean;
        spinDuration?: string;
    }>;

    export type VueUiDonutEvolutionDatapoint = {
        activeRadius: number;
        donut: VueUiDonutDatapoint[];
        donutFocus: VueUiDonutDatapoint[];
        donutHover: VueUiDonutDatapoint[];
        hoverRadius: number;
        index: number;
        percentages: number[];
        radius: number;
        subtotal: number;
        values: Array<number | null>;
        x: number;
        y: number;
    };

    export type VueUiDonutEvolutionConfig = {
        devHints?: DevHints;
        skeletonDataset?: VueUiBuiltInSkeletonDataset<
            VueUiDonutEvolutionDatasetItem[]
        > | null;
        skeletonConfig?: VueUiBuiltInSkeletonConfig<VueUiDonutEvolutionConfig> | null;
        debug?: boolean; // v3
        loading?: boolean; // v3
        responsive?: boolean; // v3
        a11y?: A11YConfig;
        transitions?: ChartTransitions;
        events?: {
            // v3
            datapointEnter?: VueUiDonutEvolutionEvent; // v3
            datapointLeave?: VueUiDonutEvolutionEvent; // v3
            datapointClick?: VueUiDonutEvolutionEvent; // v3
        };
        theme?: Theme;
        customPalette?: string[];
        style?: {
            fontFamily?: string;
            chart?: {
                backgroundColor?: string;
                color?: string;
                zoom?: ChartZoom;
                donuts?: {
                    hover?: {
                        hideLabelsUnderValue?: number;
                    };
                    /** Deprecated since v2.12.4. Use style.chart.dialog */
                    zoom?: {
                        /** Deprecated since v2.12.4. Use style.chart.dialog */
                        hideLabelsUnderValue?: number;
                    };
                };
                dialog?: {
                    show?: boolean;
                    backgroundColor?: string;
                    color?: string;
                    header?: {
                        backgroundColor?: string;
                        color?: string;
                    };
                    donutChart?: VueUiDonutConfig;
                };
                layout?: {
                    height?: number;
                    width?: number;
                    padding?: ChartPadding;
                    grid?: {
                        show?: boolean;
                        stroke?: string;
                        strokeWidth?: number;
                        showVerticalLines?: boolean;
                        axis?: {
                            // v3
                            yLabel?: string; // v3
                            yLabelOffsetX?: number; // v3
                            xLabel?: string; // v3
                            xLabelOffsetY?: number; // v3
                            fontSize?: number; // v3
                            color?: string; // v3
                        };
                        yAxis?: {
                            position?: 'left' | 'right';
                            scaleMin?: number | null;
                            scaleMax?: number | null;
                            autoScale?: boolean;
                            dataLabels?: {
                                show?: boolean;
                                fontSize?: number;
                                color?: string;
                                roundingValue?: number;
                                offsetX?: number;
                                bold?: boolean;
                                steps?: number;
                            };
                        };
                        xAxis?: {
                            dataLabels?: {
                                show?: boolean;
                                values?: Array<number | string>;
                                datetimeFormatter?: AxisDateFormatter;
                                fontSize?: number;
                                showOnlyFirstAndLast?: boolean;
                                color?: string;
                                rotation?: number;
                                autoRotate?: {
                                    // v3
                                    enable?: boolean; // v3
                                    angle?: number; // v3
                                };
                                offsetY?: number;
                            };
                        };
                    };
                    line?: {
                        show?: boolean;
                        stroke?: string;
                        strokeWidth?: number;
                    };
                    highlighter?: {
                        color?: string;
                        opacity?: number;
                    };
                    dataLabels?: {
                        show?: boolean;
                        fontSize?: number;
                        color?: string;
                        bold?: boolean;
                        rounding?: number;
                        prefix?: string;
                        suffix?: string;
                        offsetY?: number;
                        formatter?: Formatter;
                    };
                };
                title?: ChartTitle;
                legend?: ChartBaseLegend & {
                    backgroundColor?: string;
                    roundingPercentage?: number;
                    roundingValue?: number;
                    showValue?: boolean;
                    showPercentage?: boolean;
                    position?: 'bottom' | 'top';
                };
            };
        };
        table?: {
            show?: boolean;
            useDialog?: boolean;
            responsiveBreakpoint?: number;
            columnNames?: {
                period?: string;
                total?: string;
            };
            th?: ChartTableCell;
            td?: ChartTableCell & {
                roundingValue?: number;
                roundingPercentage?: number;
            };
        };
        userOptions?: ChartUserOptions<
            VueUiDonutEvolutionDatapoint[],
            VueUiDonutEvolutionConfig
        >;
    };

    export type VueUiDonutEvolutionDatasetItem = {
        name: string;
        values: Array<number | null>;
        color?: string;
    };

    export type VueUiDonutEvolutionSeries = {
        color: string;
        length: number;
        name: string;
        uid: string;
        values: Array<number | null>;
    };

    export type VueUiDonutEvolutionExpose = {
        getData(): Promise<Array<VueUiDonutEvolutionSeries>>;
        getImage(options?: { scale?: number }): GetImagePromise;
        generateCsv(): void;
        generateImage(): void;
        generateSvg(): void;
        generatePdf(): void;
        toggleAnnotator(): void;
        toggleTable(): void;
        toggleFullscreen(): void;
        showSeries(name: string): void;
        hideSeries(name: string): void;
        setZoomState(state: VueUiZoomState): void;
        resetZoom(): void;
    };

    export type VueUiDonutEvolutionSvgSlotProps = {
        svg: {
            absoluteHeight: number;
            absoluteWidth: number;
            bottom: number;
            centerX: number;
            centerY: number;
            height: number;
            isPrintingImg: boolean;
            isPrintingSvg: boolean;
            left: number;
            right: number;
            top: number;
            width: number;
            scaleLabelsWidth: number;
            yAxisLabelWidth: number;
            crosshair: number;
        };
    };

    export type VueUiDonutEvolutionLegendItem = {
        color: string;
        display: string;
        isSegregated: boolean;
        name: string;
        opacity: number;
        segregate: () => void;
        shape: Shape;
        uid: string;
        value: number;
    };

    export type VueUiDonutEvolutionLegendSlotProps = {
        legend: VueUiDonutEvolutionLegendItem[];
    };

    export type VueUiDonutEvolutionProps = {
        config?: VueUiDonutEvolutionConfig;
        dataset: VueUiDonutEvolutionDatasetItem[];
        zoomState?: VueUiZoomState; // synced
    };

    export type VueUiDonutEvolutionEmitSelectLegend =
        VueUiDonutEvolutionSeries[];

    export type VueUiDonutEvolutionEmitCopyAlt = {
        config: VueUiDonutEvolutionConfig;
        dataset: VueUiDonutEvolutionDatapoint[];
    };

    export type VueUiDonutEvolutionEmits = {
        selectLegend: (payload: VueUiDonutEvolutionEmitSelectLegend) => void;
        copyAlt: (payload: VueUiDonutEvolutionEmitCopyAlt) => void;
        zoomStart: (payload: VueUiEmitZoom) => void;
        zoomEnd: (payload: VueUiEmitZoom) => void;
        zoomReset: () => void;
        'update:zoomState': (state: VueUiZoomState) => void;
    };

    const VueUiDonutEvolutionBase: DefineComponent<
        VueUiDonutEvolutionProps,
        {},
        {},
        {},
        {},
        {},
        {},
        VueUiDonutEvolutionEmits
    >;

    export const VueUiDonutEvolution: typeof VueUiDonutEvolutionBase & {
        new (): VueUiDonutEvolutionExpose & {
            $slots: CommonAnnotatorSlots & {
                ['custom-menu-before']?: () => VNodeChild;
                ['custom-menu-after']?: () => VNodeChild;
                menuIcon?: (props: VueUiMenuIconSlotProps) => VNodeChild;
                optionPdf?: () => VNodeChild;
                optionCsv?: () => VNodeChild;
                optionImg?: () => VNodeChild;
                optionSvg?: () => VNodeChild;
                optionTable?: () => VNodeChild;
                optionFullscreen?: (
                    props: VueUiOptionFullscreenSlotProps,
                ) => VNodeChild;
                optionAnnotator?: (
                    props: VueUiOptionAnnotatorSlotProps,
                ) => VNodeChild;
                optionAltCopy?: () => VNodeChild;
                ['chart-background']?: () => VNodeChild;
                svg?: (props: VueUiDonutEvolutionSvgSlotProps) => VNodeChild;
                'svg-underlayer'?: (
                    props: VueUiDonutEvolutionSvgSlotProps,
                ) => VNodeChild;
                hint?: (
                    props: VueUiKeyboardNavigationHintSlotProps,
                ) => VNodeChild;
                watermark?: (props: VueUiWatermarkSlotProps) => VNodeChild;
                ['reset-action']?: (
                    props: VueUiResetActionSlotProps,
                ) => VNodeChild;
                legend?: (
                    props: VueUiDonutEvolutionLegendSlotProps,
                ) => VNodeChild;
                source?: () => VNodeChild;
            };
        };
    };

    export type VueUiTiremarksConfig = {
        devHints?: DevHints;
        skeletonConfig?: VueUiBuiltInSkeletonConfig<VueUiTiremarksConfig> | null;
        skeletonDataset?: VueUiBuiltInSkeletonDataset<VueUiTiremarksDataset> | null;
        debug?: boolean; // v3
        loading?: boolean; // v3
        responsive?: boolean; // v3
        theme?: Theme;
        userOptions?: ChartUserOptions<
            VueUiTiremarksDataset,
            VueUiTiremarksConfig
        >;
        style?: {
            fontFamily?: string;
            chart?: {
                width?: number; // v3
                height?: number; // v3
                backgroundColor?: string;
                color?: string;
                animation?: {
                    use?: boolean;
                    speed?: number;
                    acceleration?: number;
                };
                layout?: {
                    display?: 'horizontal' | 'vertical';
                    crescendo?: boolean;
                    curved?: boolean;
                    curveAngleX?: number;
                    curveAngleY?: number;
                    activeColor?: string;
                    inactiveColor?: string;
                    ticks?: {
                        gradient?: {
                            show?: boolean;
                            shiftHueIntensity?: number;
                        };
                    };
                };
                percentage?: {
                    show?: boolean;
                    useGradientColor?: boolean;
                    color?: string;
                    fontSize?: number;
                    bold?: boolean;
                    rounding?: number;
                    verticalPosition?: 'bottom' | 'top';
                    horizontalPosition?: 'left' | 'right';
                    formatter?: Formatter;
                };
                title?: ChartTitle;
            };
        };
    };

    export type VueUiTiremarksDataset = {
        percentage: number;
    };

    export type VueUiTiremarksExpose = {
        getImage(options?: { scale?: number }): GetImagePromise;
        generateImage(): void;
        generatePdf(): void;
        generateSvg(): void;
        toggleAnnotator(): void;
        toggleFullscreen(): void;
    };

    export type VueUiTiremarksSvgSlotProps = {
        svg: {
            height: number;
            isPrintingImg: boolean;
            isPrintingSvg: boolean;
            width: number;
        };
    };

    export type VueUiTiremarksProps = {
        config?: VueUiTiremarksConfig;
        dataset: VueUiTiremarksDataset;
    };

    export type VueUiTiremarksEmitCopyAlt = {
        config: VueUiTiremarksConfig;
        dataset: VueUiTiremarksDataset;
    };

    export type VueUiTiremarksEmits = {
        copyAlt: (payload: VueUiTiremarksEmitCopyAlt) => void;
    };

    const VueUiTiremarksBase: DefineComponent<
        VueUiTiremarksProps,
        {},
        {},
        {},
        {},
        {},
        {},
        VueUiTiremarksEmits
    >;

    export const VueUiTiremarks: typeof VueUiTiremarksBase & {
        new (): VueUiTiremarksExpose & {
            $slots: CommonAnnotatorSlots & {
                ['custom-menu-before']?: () => VNodeChild;
                ['custom-menu-after']?: () => VNodeChild;
                menuIcon?: (props: VueUiMenuIconSlotProps) => VNodeChild;
                optionPdf?: () => VNodeChild;
                optionImg?: () => VNodeChild;
                optionSvg?: () => VNodeChild;
                optionFullscreen?: (
                    props: VueUiOptionFullscreenSlotProps,
                ) => VNodeChild;
                optionAltCopy?: () => VNodeChild;
                optionAnnotator?: (
                    props: VueUiOptionAnnotatorSlotProps,
                ) => VNodeChild;
                ['chart-background']?: () => VNodeChild;
                svg?: (props: VueUiTiremarksSvgSlotProps) => VNodeChild;
                'svg-underlayer'?: (
                    props: VueUiTiremarksSvgSlotProps,
                ) => VNodeChild;
                watermark?: (props: VueUiWatermarkSlotProps) => VNodeChild;
                source?: () => VNodeChild;
                skeleton?: () => VNodeChild;
            };
        };
    };

    export type VueUiWheelConfig = {
        devHints?: DevHints;
        skeletonConfig?: VueUiBuiltInSkeletonConfig<VueUiWheelConfig> | null;
        skeletonDataset?: VueUiBuiltInSkeletonDataset<VueUiWheelDataset> | null;
        debug?: boolean; // v3
        loading?: boolean; // v3
        responsive?: boolean;
        theme?: Theme;
        layout?: 'classic' | '3d';
        style?: {
            fontFamily?: string;
            chart?: {
                backgroundColor?: string;
                color?: string;
                animation?: {
                    use?: boolean;
                    speed?: number;
                    acceleration?: number;
                };
                layout?: {
                    wheel?: {
                        radiusRatio?: number;
                        tiltAngle3d?: number;
                        ticks?: {
                            type?: 'classic' | 'arc';
                            rounded?: boolean;
                            inactiveColor?: string;
                            activeColor?: string;
                            sizeRatio?: number;
                            quantity?: number;
                            strokeWidth?: number;
                            stroke?: string;
                            spacingRatio3d?: number;
                            shadeColorRatio3d?: number;
                            depth3d?: number;
                            gradient?: {
                                show?: boolean;
                                shiftHueIntensity?: number;
                            };
                        };
                    };
                    innerCircle?: {
                        show?: boolean;
                        stroke?: string;
                        strokeWidth?: number;
                        radiusRatio?: number;
                    };
                    percentage?: {
                        show?: boolean;
                        fontSize?: number;
                        rounding?: number;
                        bold?: boolean;
                        formatter?: Formatter;
                        offsetX?: number;
                        offsetY?: number;
                        stroke?: string;
                        strokeWidth?: number;
                    };
                };
                title?: ChartTitle;
            };
        };
        userOptions?: ChartUserOptions<VueUiWheelDataset, VueUiWheelConfig>;
    };

    export type VueUiWheelDataset = {
        percentage: number;
    };

    export type VueUiWheelExpose = {
        getImage(options?: { scale?: number }): GetImagePromise;
        generateImage(): void;
        generatePdf(): void;
        generateSvg(): void;
        toggleAnnotator(): void;
        toggleFullscreen(): void;
    };

    export type VueUiWheelSvgSlotProps = {
        svg: {
            height: number;
            isPrintingImg: boolean;
            isPrintingSvg: boolean;
            size: number;
            width: number;
        };
    };

    export type VueUiWheelProps = {
        dataset: VueUiWheelDataset;
        config?: VueUiWheelConfig;
    };

    export type VueUiWheelEmitCopyAlt = {
        config: VueUiWheelConfig;
        dataset: VueUiWheelDataset;
    };

    export type VueUiWheelEmits = {
        copyAlt: (payload: VueUiWheelEmitCopyAlt) => void;
    };

    const VueUiWheelBase: DefineComponent<
        VueUiWheelProps,
        {},
        {},
        {},
        {},
        {},
        {},
        VueUiWheelEmits
    >;

    export const VueUiWheel: typeof VueUiWheelBase & {
        new (): VueUiWheelExpose & {
            $slots: CommonAnnotatorSlots & {
                ['custom-menu-before']?: () => VNodeChild;
                ['custom-menu-after']?: () => VNodeChild;
                menuIcon?: (props: VueUiMenuIconSlotProps) => VNodeChild;
                optionPdf?: () => VNodeChild;
                optionImg?: () => VNodeChild;
                optionSvg?: () => VNodeChild;
                optionFullscreen?: (
                    props: VueUiOptionFullscreenSlotProps,
                ) => VNodeChild;
                optionAltCopy?: () => VNodeChild;
                optionAnnotator?: (
                    props: VueUiOptionAnnotatorSlotProps,
                ) => VNodeChild;
                ['chart-background']?: () => VNodeChild;
                svg?: (props: VueUiWheelSvgSlotProps) => VNodeChild;
                'svg-underlayer'?: (
                    props: VueUiWheelSvgSlotProps,
                ) => VNodeChild;
                watermark?: (props: VueUiWatermarkSlotProps) => VNodeChild;
                source?: () => VNodeChild;
                skeleton?: () => VNodeChild;
            };
        };
    };

    export type VueUiRingsConfig = {
        devHints?: DevHints;
        skeletonConfig?: VueUiBuiltInSkeletonConfig<VueUiRingsConfig> | null;
        skeletonDataset?: VueUiBuiltInSkeletonDataset<
            VueUiRingsDatasetItem[]
        > | null;
        debug?: boolean; // v3
        loading?: boolean; // v3
        responsive?: boolean;
        a11y?: A11YConfig;
        transitions?: ChartTransitions;
        events?: {
            datapointEnter?: VueUiRingsEvent; // v3
            datapointLeave?: VueUiRingsEvent; // v3
            datapointClick?: VueUiRingsEvent; // v3
        };
        theme?: Theme;
        customPalette?: string[];
        useCssAnimation?: boolean;
        useBlurOnHover?: boolean;
        style?: {
            fontFamily?: string;
            chart?: {
                backgroundColor?: string;
                color?: string;
                size?: number;
                layout?: {
                    labels?: {
                        dataLabels?: {
                            showValueFirst?: boolean;
                            usePercentageParens?: boolean;
                            useValueParens?: boolean;
                            prefix?: string;
                            suffix?: string;
                            formatter?: Formatter;
                            show?: boolean;
                            offsetX?: number;
                            fontSize?: number;
                            color?: string;
                            bold?: boolean;
                            showValue?: boolean;
                            showPercentage?: boolean;
                            roundingValue?: number;
                            roundingPercentage?: number;
                            markers?: {
                                position?: 'left' | 'right';
                                stroke?: string;
                                strokeWidth?: number;
                                radius?: number;
                            };
                        };
                    };
                    rings?: {
                        strokeWidth?: number;
                        stroke?: string;
                        gradient?: {
                            show?: boolean;
                            intensity?: number;
                            underlayerColor?: string;
                        };
                        useShadow?: boolean;
                    };
                };
                legend?: ChartBaseLegend & {
                    backgroundColor?: string;
                    roundingValue?: number;
                    roundingPercentage?: number;
                    showValue?: boolean;
                    showPercentage?: boolean;
                    position?: 'bottom' | 'top';
                };
                title?: ChartTitle;
                tooltip?: ChartTooltip & {
                    showValue?: boolean;
                    showPercentage?: boolean;
                    roundingValue?: number;
                    roundingPercentage?: number;
                    customFormat?:
                        | null
                        | ((
                              params: VueUiTooltipParams<
                                  VueUiRingsDatapoint,
                                  VueUiRingsDatapoint[],
                                  VueUiRingsConfig
                              >,
                          ) => string);
                };
            };
        };
        userOptions?: ChartUserOptions<VueUiRingsDatapoint[], VueUiRingsConfig>;
        table?: {
            show?: boolean;
            useDialog?: boolean;
            responsiveBreakpoint?: number;
            columnNames?: {
                series?: string;
                value?: string;
                percentage?: string;
            };
            th?: ChartTableCell;
            td?: ChartTableCell & {
                roundingValue?: number;
                roundingPercentage?: number;
            };
        };
    };

    export type VueUiRingsDatapoint = {
        [key: string]: any;
        absoluteIndex: number;
        color: string;
        name: string;
        percentage: number;
        proportion: number;
        strokeWidth: number;
        uid: string;
        value: number;
    };

    export type VueUiRingsDatasetItem = {
        name: string;
        color?: string;
        values: number[];
    };

    export type VueUiRingsExpose = {
        getData(): Promise<
            Array<{
                name: string;
                color: string;
                value: number;
                absoluteValues: number[];
                percentage: number;
            }>
        >;
        getImage(options?: { scale?: number }): GetImagePromise;
        generateCsv(): void;
        generateImage(): void;
        generatePdf(): void;
        generateSvg(): void;
        toggleTable(): void;
        toggleTooltip(): void;
        toggleAnnotator(): void;
        toggleFullscreen(): void;
        showSeries(name: string): void;
        hideSeries(name: string): void;
    };

    export type VueUiRingsSvgSlotProps = {
        svg: {
            height: number;
            isPrintingImg: boolean;
            isPrintingSvg: boolean;
            width: number;
        };
    };

    export type VueUiRingsLegendItem = VueUiRingsDatapoint & {
        display: string;
        isSegregated: boolean;
        opacity: number;
        segregate: () => void;
        shape: Shape;
    };

    export type VueUiRingsLegendSlotProps = {
        legend: VueUiRingsLegendItem[];
    };

    export type VueUiRingsTooltipSlotProps = {
        config: VueUiRingsConfig;
        datapoint: VueUiRingsDatapoint;
        series: VueUiRingsDatapoint[];
        seriesIndex: number;
    };

    export type VueUiRingsProps = {
        config?: VueUiRingsConfig;
        dataset: VueUiRingsDatasetItem[];
    };

    export type VueUiRingsEmitSelectLegend = Array<{
        color: string;
        name: string;
        value: number;
    }>;

    export type VueUiRingsEmitCopyAlt = {
        config: VueUiRingsConfig;
        dataset: VueUiRingsDatapoint[];
    };

    export type VueUiRingsEmits = {
        selectLegend: (payload: VueUiRingsEmitSelectLegend) => void;
        copyAlt: (payload: VueUiRingsEmitCopyAlt) => void;
    };

    const VueUiRingsBase: DefineComponent<
        VueUiRingsProps,
        {},
        {},
        {},
        {},
        {},
        {},
        VueUiRingsEmits
    >;

    export const VueUiRings: typeof VueUiRingsBase & {
        new (): VueUiRingsExpose & {
            $slots: CommonAnnotatorSlots & {
                ['custom-menu-before']?: () => VNodeChild;
                ['custom-menu-after']?: () => VNodeChild;
                menuIcon?: (props: VueUiMenuIconSlotProps) => VNodeChild;
                optionTooltip?: () => VNodeChild;
                optionPdf?: () => VNodeChild;
                optionCsv?: () => VNodeChild;
                optionImg?: () => VNodeChild;
                optionSvg?: () => VNodeChild;
                optionTable?: () => VNodeChild;
                optionLabels?: () => VNodeChild;
                optionFullscreen?: (
                    props: VueUiOptionFullscreenSlotProps,
                ) => VNodeChild;
                optionAltCopy?: () => VNodeChild;
                optionAnnotator?: (
                    props: VueUiOptionAnnotatorSlotProps,
                ) => VNodeChild;
                ['chart-background']?: () => VNodeChild;
                pattern?: (props: VueUiPatternSlotProps) => VNodeChild;
                svg?: (props: VueUiRingsSvgSlotProps) => VNodeChild;
                'svg-underlayer'?: (
                    props: VueUiRingsSvgSlotProps,
                ) => VNodeChild;
                hint?: (
                    props: VueUiKeyboardNavigationHintSlotProps,
                ) => VNodeChild;
                watermark?: (props: VueUiWatermarkSlotProps) => VNodeChild;
                source?: () => VNodeChild;
                skeleton?: () => VNodeChild;
                legend?: (props: VueUiRingsLegendSlotProps) => VNodeChild;
                ['tooltip-before']?: (
                    props: VueUiRingsTooltipSlotProps,
                ) => VNodeChild;
                tooltip?: (props: VueUiRingsTooltipSlotProps) => VNodeChild;
                ['tooltip-after']?: (
                    props: VueUiRingsTooltipSlotProps,
                ) => VNodeChild;
            };
        };
    };

    export type VueUiSparkHistogramConfig = {
        devHints?: DevHints;
        skeletonConfig?: VueUiBuiltInSkeletonConfig<VueUiSparkHistogramConfig> | null;
        skeletonDataset?: VueUiBuiltInSkeletonDataset<
            VueUiSparkHistogramDatasetItem[]
        > | null;
        debug?: boolean; // v3
        loading?: boolean; // v3
        responsive?: boolean; // v3
        a11y?: A11YConfig & {
            translations?: A11YConfig['translations'] & {
                series?: string;
                time?: string;
                value?: string;
                label?: string;
            };
        };
        events?: {
            datapointEnter?: VueUiSparkHistogramEvent; // v3
            datapointLeave?: VueUiSparkHistogramEvent; // v3
            datapointClick?: VueUiSparkHistogramEvent; // v3
        };
        theme?: Theme;
        style?: {
            backgroundColor?: string;
            fontFamily?: string;
            animation?: {
                show?: boolean;
                speedMs?: number;
            };
            layout?: {
                height?: number;
                width?: number;
                padding?: ChartPadding;
            };
            bars?: {
                shape?:
                    | 'circle'
                    | 'triangle'
                    | 'square'
                    | 'diamond'
                    | 'pentagon'
                    | 'hexagon'
                    | 'star';
                strokeWidth?: number;
                colors?: {
                    positive?: string;
                    negative?: string;
                    gradient?: {
                        show?: boolean;
                    };
                };
                borderRadius?: number;
                gap?: number;
            };
            labels?: {
                value?: {
                    show?: boolean;
                    fontSize?: number;
                    minFontSize?: number; // v3
                    color?: string;
                    bold?: boolean;
                    rounding?: number;
                    prefix?: string;
                    suffix?: string;
                    offsetY?: number;
                    formatter?: Formatter;
                };
                valueLabel?: {
                    show?: boolean;
                    fontSize?: number;
                    minFontSize?: number; // v3
                    color?: string;
                    bold?: boolean;
                    rounding?: number;
                };
                timeLabel?: {
                    show?: boolean;
                    fontSize?: number;
                    minFontSize?: number; // v3
                    color?: string;
                    bold?: boolean;
                };
            };
            selector?: {
                stroke?: string;
                strokeDasharray?: number;
                strokeWidth?: number;
                borderRadius?: number;
                fill?: string;
            };
            title?: {
                textAlign?: TextAlign;
                text?: string;
                color?: string;
                fontSize?: number;
                bold?: boolean;
                margin?: string;
                subtitle?: {
                    color?: string;
                    text?: string;
                    fontSize?: number;
                    bold?: boolean;
                };
            };
        };
    };

    export type VueUiSparkHistogramDatasetItem = {
        intensity?: number;
        color?: string;
        gradient?: string;
        height?: number;
        proportion?: number;
        stroke?: string;
        textAnchor?: number;
        timeLabel?: string;
        trapX?: number;
        unitWidth?: number;
        value?: number | null;
        valueLabel?: string;
        width?: number;
        x?: number;
        y?: number;
    };

    export type VueUiSparkHistogramProps = {
        config?: VueUiSparkHistogramConfig;
        dataset: VueUiSparkHistogramDatasetItem[];
    };

    export type VueUiSparkHistogramEmitSelectDatapoint = {
        datapoint: VueUiSparkHistogramDatasetItem;
        index: number;
    };

    export type VueUiSparkHistogramEmits = {
        selectDatapoint: (
            payload: VueUiSparkHistogramEmitSelectDatapoint,
        ) => void;
    };

    const VueUiSparkHistogramBase: DefineComponent<
        VueUiSparkHistogramProps,
        {},
        {},
        {},
        {},
        {},
        {},
        VueUiSparkHistogramEmits
    >;

    export const VueUiSparkHistogram: typeof VueUiSparkHistogramBase & {
        new (): {
            $slots: {
                ['chart-background']?: () => VNodeChild;
                hint?: (
                    props: VueUiKeyboardNavigationHintSlotProps,
                ) => VNodeChild;
                source?: () => VNodeChild;
                skeleton?: () => VNodeChild;
            };
        };
    };

    export type VueUiSparkStackbarDatapoint = {
        color: string;
        id: string;
        name: string;
        proportion: number;
        proportionLabel: string;
        seriesIndex: number;
        start: number;
        value: number;
        width: number;
    };

    export type VueUiSparkStackbarConfig = {
        devHints?: DevHints;
        skeletonConfig?: VueUiBuiltInSkeletonConfig<VueUiSparkStackbarConfig> | null;
        skeletonDataset?: VueUiBuiltInSkeletonDataset<
            VueUiSparkStackbarDatasetItem[]
        > | null;
        debug?: boolean; // v3
        loading?: boolean; // v3
        useCursorPointer?: boolean;
        a11y?: A11YConfig & {
            translations?: A11YConfig['translations'] & {
                series?: string;
                percentage?: string;
                value?: string;
            };
        };
        events?: {
            datapointEnter?: VueUiSparkStackbarEvent; // v3
            datapointLeave?: VueUiSparkStackbarEvent; // v3
            datapointClick?: VueUiSparkStackbarEvent; // v3
        };
        theme?: Theme;
        customPalette?: string[];
        style?: {
            backgroundColor?: string;
            fontFamily?: string;
            animation?: {
                show?: boolean;
                animationFrames?: number;
            };
            bar?: {
                borderRadius?: number | null;
                gradient?: {
                    show?: boolean;
                    intensity?: number;
                    underlayerColor?: string;
                };
            };
            legend?: {
                textAlign?: TextAlign;
                show?: boolean;
                margin?: string;
                fontSize?: number;
                name?: {
                    color?: string;
                    bold?: boolean;
                };
                value?: {
                    show?: boolean;
                    color?: string;
                    bold?: boolean;
                    prefix?: string;
                    suffix?: string;
                    rounding?: number;
                    formatter?: Formatter;
                };
                percentage?: {
                    show?: boolean;
                    color?: string;
                    bold?: boolean;
                    rounding?: number;
                };
                selectAllToggle?: {
                    show?: boolean;
                    backgroundColor?: string;
                    color?: string;
                };
            };
            title?: {
                textAlign?: TextAlign;
                text?: string;
                color?: string;
                fontSize?: number;
                bold?: boolean;
                margin?: string;
                paddingLeft?: number;
                paddingRight?: number;
                subtitle?: {
                    color?: string;
                    text?: string;
                    fontSize?: number;
                    bold?: boolean;
                };
            };
            tooltip?: ChartTooltip & {
                customFormat?:
                    | null
                    | ((
                          params: VueUiTooltipParams<
                              VueUiSparkStackbarDatasetItem,
                              VueUiSparkStackbarDatasetItem[],
                              VueUiSparkStackbarConfig
                          >,
                      ) => string);
            };
        };
    };

    export type VueUiSparkStackbarDatasetItem = {
        name: string;
        color?: string;
        proportion?: number;
        proportionLabel?: string;
        start?: number;
        value?: number | null;
        width?: number;
    };

    export type VueUiSparkStackbarExpose = {
        showSeries(name: string): void;
        hideSeries(name: string): void;
    };

    export type VueUiSparkStackbarTooltipSlotProps = {
        config: VueUiSparkStackbarConfig;
        datapoint: VueUiSparkStackbarDatapoint;
        series: VueUiSparkStackbarDatapoint[];
        seriesIndex: number;
    };

    export type VueUiSparkStackbarProps = {
        config?: VueUiSparkStackbarConfig;
        dataset: VueUiSparkStackbarDatasetItem[];
    };

    export type VueUiSparkStackbarEmitSelectDatapoint = {
        datapoint: VueUiSparkStackbarDatapoint;
        index: number;
    };

    export type VueUiSparkStackbarEmitSelectLegend =
        VueUiSparkStackbarDatapoint[];

    export type VueUiSparkStackbarEmits = {
        selectDatapoint: (
            payload: VueUiSparkStackbarEmitSelectDatapoint,
        ) => void;
        selectLegend: (payload: VueUiSparkStackbarEmitSelectLegend) => void;
    };

    const VueUiSparkStackbarBase: DefineComponent<
        VueUiSparkStackbarProps,
        {},
        {},
        {},
        {},
        {},
        {},
        VueUiSparkStackbarEmits
    >;

    export const VueUiSparkStackbar: typeof VueUiSparkStackbarBase & {
        new (): VueUiSparkStackbarExpose & {
            $slots: {
                hint?: (
                    props: VueUiKeyboardNavigationHintSlotProps,
                ) => VNodeChild;
                ['tooltip-before']?: (
                    props: VueUiSparkStackbarTooltipSlotProps,
                ) => VNodeChild;
                tooltip?: (
                    props: VueUiSparkStackbarTooltipSlotProps,
                ) => VNodeChild;
                ['tooltip-after']?: (
                    props: VueUiSparkStackbarTooltipSlotProps,
                ) => VNodeChild;
                source?: () => VNodeChild;
                skeleton?: () => VNodeChild;
            };
        };
    };

    export type VueUiThermometerConfig = {
        devHints?: DevHints;
        skeletonConfig?: VueUiBuiltInSkeletonConfig<VueUiThermometerConfig> | null;
        skeletonDataset?: VueUiBuiltInSkeletonDataset<VueUiThermometerDataset> | null;
        debug?: boolean; // v3
        loading?: boolean; // v3
        responsive?: boolean; // v3
        theme?: Theme;
        customPalette?: string[];
        style?: {
            fontFamily?: string;
            chart?: {
                backgroundColor?: string;
                color?: string;
                height?: number;
                width?: number; // v3
                thermometer?: {
                    width?: number;
                };
                padding?: {
                    // v3 left and right are deprecated
                    top?: number;
                    bottom?: number;
                };
                graduations?: {
                    show?: boolean;
                    sides?: 'left' | 'right' | 'both' | 'none';
                    height?: number;
                    stroke?: string;
                    strokeWidth?: number;
                    showIntermediate?: boolean;
                    gradient?: {
                        show?: boolean;
                        intensity?: number;
                    };
                };
                animation?: {
                    use?: boolean;
                    speedMs?: number;
                };
                label?: {
                    show?: boolean; // v3
                    fontSize?: number;
                    minFontSize?: number;
                    rounding?: number;
                    bold?: boolean;
                    prefix?: string;
                    suffix?: string;
                    formatter?: Formatter;
                    color?: string;
                };
            };
            title?: ChartTitle;
        };
        userOptions?: ChartUserOptions<
            VueUiThermometerDataset,
            VueUiThermometerConfig
        >;
    };

    export type VueUiThermometerDataset = {
        value: number;
        from: number;
        to: number;
        steps?: number;
        colors?: {
            from?: string;
            to?: string;
        };
    };

    export type VueUiThermometerExpose = {
        getImage(options?: { scale?: number }): GetImagePromise;
        generateImage(): void;
        generatePdf(): void;
        generateSvg(): void;
        toggleAnnotator(): void;
        toggleFullscreen(): void;
    };

    export type VueUiThermometerSvgSlotProps = {
        svg: {
            width: number;
            left: number;
            right: number;
            top: number;
            bottom: number;
            height: number;
            thermoHeight: number;
            thermoWidth: number;
            isPrintingImg: boolean;
            isPrintingSvg: boolean;
        };
    };

    export type VueUiThermometerProps = {
        config?: VueUiThermometerConfig;
        dataset: VueUiThermometerDataset;
    };

    export type VueUiThermometerEmitCopyAlt = {
        config: VueUiThermometerConfig;
        dataset: VueUiThermometerDataset;
    };

    export type VueUiThermometerEmits = {
        copyAlt: (payload: VueUiThermometerEmitCopyAlt) => void;
    };

    const VueUiThermometerBase: DefineComponent<
        VueUiThermometerProps,
        {},
        {},
        {},
        {},
        {},
        {},
        VueUiThermometerEmits
    >;

    export const VueUiThermometer: typeof VueUiThermometerBase & {
        new (): VueUiThermometerExpose & {
            $slots: CommonAnnotatorSlots & {
                ['custom-menu-before']?: () => VNodeChild;
                ['custom-menu-after']?: () => VNodeChild;
                menuIcon?: (props: VueUiMenuIconSlotProps) => VNodeChild;
                optionPdf?: () => VNodeChild;
                optionImg?: () => VNodeChild;
                optionSvg?: () => VNodeChild;
                optionFullscreen?: (
                    props: VueUiOptionFullscreenSlotProps,
                ) => VNodeChild;
                optionAltCopy?: () => VNodeChild;
                optionAnnotator?: (
                    props: VueUiOptionAnnotatorSlotProps,
                ) => VNodeChild;
                ['chart-background']?: () => VNodeChild;
                svg?: (props: VueUiThermometerSvgSlotProps) => VNodeChild;
                'svg-underlayer'?: (
                    props: VueUiThermometerSvgSlotProps,
                ) => VNodeChild;
                watermark?: (props: VueUiWatermarkSlotProps) => VNodeChild;
                source?: () => VNodeChild;
                skeleton?: () => VNodeChild;
            };
        };
    };

    export type VueUiRelationCircleConfig = {
        devHints?: DevHints;
        skeletonDataset?: VueUiBuiltInSkeletonDataset<
            VueUiRelationCircleDatasetItem[]
        > | null;
        skeletonConfig?: VueUiBuiltInSkeletonConfig<VueUiRelationCircleConfig> | null;
        debug?: boolean; // v3
        loading?: boolean; // v3
        responsive?: boolean;
        a11y?: A11YConfig;
        events?: {
            // v3
            datapointEnter?: VueUiRelationCircleEvent; // v3
            datapointLeave?: VueUiRelationCircleEvent; // v3
            datapointClick?: VueUiRelationCircleEvent; // v3
        };
        responsiveProportionalSizing?: boolean;
        theme?: Theme;
        customPalette?: string[];
        style?: {
            color?: string;
            backgroundColor?: string;
            fontFamily?: string;
            size?: number;
            limit?: number;
            animation?: {
                show?: boolean;
                speedMs?: number;
            };
            labels?: {
                color?: string;
                fontSize?: number;
                minFontSize?: number; // v3
            };
            weightLabels?: {
                size?: number;
                show?: boolean;
                formatter?: Formatter;
                prefix?: string;
                suffix?: string;
                rounding?: number;
            };
            links?: {
                curved?: boolean;
                maxWidth?: number;
            };
            circle?: {
                radiusProportion?: number;
                stroke?: string;
                strokeWidth?: number;
                offsetY?: number;
            };
            plot?: {
                radius?: number;
                useSerieColor?: boolean;
                color?: string;
            };
            title?: ChartTitle;
        };
        userOptions?: ChartUserOptions<
            VueUiRelationCircleDatasetItem[],
            VueUiRelationCircleConfig
        >;
    };

    export type VueUiRelationCircleDatasetItem = {
        id: string | number;
        label: string;
        relations: Array<string | number>;
        weights?: number[];
        color?: string;
    };

    export type VueUiRelationCircleDatapoint = {
        color: string;
        id: string;
        label: string;
        regAngle: number;
        relations: string[];
        totalWeight: number;
        weights: number[];
        x: number;
        y: number;
    };

    export type VueUiRelationCircleExpose = {
        getImage(options?: { scale?: number }): GetImagePromise;
        generatePdf(): void;
        generateImage(): void;
        generateSvg(): void;
        toggleAnnotator(): void;
        toggleFullscreen(): void;
    };

    export type VueUiRelationCircleDataLabelSlotProps = {
        color: string;
        fontSize: number;
        key: number;
        weight: number;
        x: number;
        y: number;
    };

    export type VueUiRelationCircleSvgSlotProps = {
        svg: {
            height: number;
            isPrintingImg: boolean;
            isPrintingSvg: boolean;
            width: number;
        };
    };

    export type VueUiRelationCircleProps = {
        config?: VueUiRelationCircleConfig;
        dataset: VueUiRelationCircleDatasetItem[];
    };

    export type VueUiRelationCircleEmitCopyAlt = {
        config: VueUiRelationCircleConfig;
        dataset: Array<
            Omit<
                VueUiRelationCircleDatapoint,
                'regAngle' | 'totalWeight' | 'x' | 'y'
            >
        >;
    };

    export type VueUiRelationCircleEmits = {
        copyAlt: (payload: VueUiRelationCircleEmitCopyAlt) => void;
    };

    const VueUiRelationCircleBase: DefineComponent<
        VueUiRelationCircleProps,
        {},
        {},
        {},
        {},
        {},
        {},
        VueUiRelationCircleEmits
    >;

    export const VueUiRelationCircle: typeof VueUiRelationCircleBase & {
        new (): VueUiRelationCircleExpose & {
            $slots: CommonAnnotatorSlots & {
                ['custom-menu-before']?: () => VNodeChild;
                ['custom-menu-after']?: () => VNodeChild;
                menuIcon?: (props: VueUiMenuIconSlotProps) => VNodeChild;
                optionPdf?: () => VNodeChild;
                optionImg?: () => VNodeChild;
                optionSvg?: () => VNodeChild;
                optionFullscreen?: (
                    props: VueUiOptionFullscreenSlotProps,
                ) => VNodeChild;
                optionAltCopy?: () => VNodeChild;
                optionAnnotator?: (
                    props: VueUiOptionAnnotatorSlotProps,
                ) => VNodeChild;
                ['chart-background']?: () => VNodeChild;
                dataLabel?: (
                    props: VueUiRelationCircleDataLabelSlotProps,
                ) => VNodeChild;
                svg?: (props: VueUiRelationCircleSvgSlotProps) => VNodeChild;
                'svg-underlayer'?: (
                    props: VueUiRelationCircleSvgSlotProps,
                ) => VNodeChild;
                hint?: (
                    props: VueUiKeyboardNavigationHintSlotProps,
                ) => VNodeChild;
                watermark?: (props: VueUiWatermarkSlotProps) => VNodeChild;
                source?: () => VNodeChild;
                skeleton?: () => VNodeChild;
            };
        };
    };

    export type VueUiAnnotatorConfig = {
        devHints?: DevHints;
        alwaysVisible?: boolean;
        useCursorPointer?: boolean;
        style?: {
            backgroundColor?: string;
            color?: string;
            fontFamily?: string;
            showPrint?: boolean;
            showSave?: boolean;
            showTooltips?: boolean;
            showImage?: boolean;
            paletteColor?: string;
            palette?: string[];
            buttons?: {
                borderRadius?: number;
                controls?: {
                    backgroundColor?: string;
                    color?: string;
                    border?: string;
                    selected?: {
                        backgroundColor?: string;
                        color?: string;
                        border?: string;
                    };
                };
                shapes?: {
                    backgroundColor?: string;
                    color?: string;
                    border?: string;
                    selected?: {
                        backgroundColor?: string;
                        color?: string;
                        border?: string;
                    };
                };
            };
            tooltips?: {
                backgroundColor?: string;
                color?: string;
                border?: string;
                borderRadius?: number;
                boxShadow?: string;
            };
        };
        translations?: {
            colorAlpha?: string;
            dashedLines?: string;
            filled?: string;
            fontSize?: string;
            thickness?: string;
            title?: string;
            tooltipGroup?: string;
            tooltipDelete?: string;
            tooltipMove?: string;
            tooltipResize?: string;
            tooltipBringToFront?: string;
            tooltipBringToBack?: string;
            tooltipDuplicate?: string;
            tooltipUndo?: string;
            tooltipRedo?: string;
            tooltipPdf?: string;
            tooltipSave?: string;
            tooltipShapeCircle?: string;
            tooltipShapeRect?: string;
            tooltipShapeArrow?: string;
            tooltipShapeFreehand?: string;
            tooltipShapeText?: string;
            tooltipShapeTextLeft?: string;
            tooltipShapeTextCenter?: string;
            tooltipShapeTextRight?: string;
            tooltipShapeTextBullet?: string;
            tooltipShapeTextBold?: string;
            tooltipShapeTextItalic?: string;
            tooltipShapeTextUnderline?: string;
            tooltipShapeColor?: string;
            tooltipImage?: string;
        };
    };

    export type VueUiAnnotatorDataset = VueUiUnknownObj;

    export type VueUiAnnotatorProps = {
        config?: VueUiAnnotatorConfig;
        dataset?: VueUiAnnotatorDataset;
    };

    export type VueUiAnnotatorEmitToggleOpenState = {
        isOpen: boolean;
    };

    export type VueUiAnnotatorShape = {
        [key: string]: any;
        id: string;
        type: 'arrow' | 'text' | 'rect' | 'line' | 'circle';
        x: number;
        y: number;
    };

    export type VueUiAnnotatorEmitSaveAnnotations = {
        shapes: VueUiAnnotatorShape[];
        lastSelectedShape: VueUiAnnotatorShape;
    };

    export type VueUiAnnotatorEmits = {
        toggleOpenState: (payload: VueUiAnnotatorEmitToggleOpenState) => void;
        saveAnnotations: (payload: VueUiAnnotatorEmitSaveAnnotations) => void;
    };

    const VueUiAnnotatorBase: DefineComponent<
        VueUiAnnotatorProps,
        {},
        {},
        {},
        {},
        {},
        {},
        VueUiAnnotatorEmits
    >;

    export type VueUiAnnotatorToggleSlotProps = {
        toggle: () => void;
        isOpen: boolean;
    };

    export type VueUiAnnotatorButtonSlotProps = {
        active: boolean;
    };

    export type VueUiAnnotatorButtonShapeSlotProps = {
        filled: boolean;
    };

    export const VueUiAnnotator: typeof VueUiAnnotatorBase & {
        new (): {
            $slots: {
                toggle?: (props: VueUiAnnotatorToggleSlotProps) => VNodeChild;
                ['icon-move']?: (
                    props: VueUiAnnotatorButtonSlotProps,
                ) => VNodeChild;
                ['icon-resize']?: (
                    props: VueUiAnnotatorButtonSlotProps,
                ) => VNodeChild;
                ['icon-delete']?: (
                    props: VueUiAnnotatorButtonSlotProps,
                ) => VNodeChild;
                ['icon-select-group']?: (
                    props: VueUiAnnotatorButtonSlotProps,
                ) => VNodeChild;
                ['icon-bring-to-front']?: () => VNodeChild;
                ['icon-bring-to-back']?: () => VNodeChild;
                ['icon-copy']?: () => VNodeChild;
                ['icon-undo']?: () => VNodeChild;
                ['icon-redo']?: () => VNodeChild;
                ['icon-print']?: () => VNodeChild;
                ['icon-export-image']?: () => VNodeChild;
                ['icon-save']?: () => VNodeChild;
                ['icon-circle']?: (
                    props: VueUiAnnotatorButtonShapeSlotProps,
                ) => VNodeChild;
                ['icon-rect']?: (
                    props: VueUiAnnotatorButtonShapeSlotProps,
                ) => VNodeChild;
                ['icon-arrow']?: () => VNodeChild;
                ['icon-freehand']?: () => VNodeChild;
                ['icon-text']?: (
                    props: VueUiAnnotatorButtonSlotProps,
                ) => VNodeChild;
                ['icon-text-align-left']?: () => VNodeChild;
                ['icon-text-align-center']?: () => VNodeChild;
                ['icon-text-align-right']?: () => VNodeChild;
                ['icon-text-bullet-points']?: () => VNodeChild;
                ['icon-text-bold']?: () => VNodeChild;
                ['icon-text-italic']?: () => VNodeChild;
                ['icon-text-underline']?: () => VNodeChild;
                ['icon-color']?: (props: {
                    color: string;
                    backgroundColor: string;
                }) => VNodeChild;
            };
        };
    };

    export type VueUiDashboardConfig = {
        devHints?: DevHints;
        locked?: boolean;
        style?: {
            board?: {
                backgroundColor?: string;
                color?: string;
                aspectRatio?: string;
                border?: string;
            };
            item?: {
                backgroundColor?: string;
                borderColor?: string;
            };
            resizeHandles?: {
                backgroundColor?: string;
            };
        };
        userOptions?: {
            annotator?: ChartUserOptions['annotator'];
            show?: boolean;
            showOnChartHover?: boolean;
            keepStateOnChartLeave?: boolean;
            position?: 'right' | 'left';
            useCursorPointer?: boolean;
            buttons?: {
                pdf?: boolean;
                img?: boolean;
                annotator?: boolean;
                altCopy?: boolean;
            };
            callbacks?: {
                pdf?:
                    | null
                    | (({
                          domElement,
                          imageUri,
                          base64,
                      }: {
                          domElement?: string;
                          imageUri?: string;
                          base64?: string;
                      }) => void);
                img?:
                    | null
                    | (({
                          domElement,
                          imageUri,
                          base64,
                      }: {
                          domElement?: string;
                          imageUri?: string;
                          base64?: string;
                      }) => void);
                annotator?: null | (() => void);
                altCopy?:
                    | null
                    | ((
                          args: AltCopyArgs<
                              VueUiDashboardPlacedElement[],
                              VueUiDashboardConfig
                          >,
                      ) => void);
            };
            buttonTitles?: {
                pdf?: string;
                img?: string;
                annotator?: string;
                altCopy?: string;
            };
            print?: {
                scale?: number;
                filename?: string;
            };
            annotatorPalette?: string[];
        };
        allowPrint?: boolean;
    };

    export type VueUiDashboardPlacedElement = {
        component: string | Component;
        height: number;
        id: string;
        index: number;
        left: number;
        resolvedComponent?: Component;
        top: number;
        width: number;
    };

    export type VueUiDashboardElement = {
        id: number | string;
        width: number;
        height: number;
        left: number;
        top: number;
        component: string | Component;
        props?: {
            config?: VueDataUiAnyConfig;
            dataset: VueDataUiAnyDataset;
        };
    };

    export type VueUiDashboardTopSlotProps = {
        index: number;
        item: VueUiDashboardElement & {
            resolvedComponent: Component;
            index: number;
        };
    };

    export type VueUiDashboardBottomSlotProps = VueUiDashboardTopSlotProps;

    export type VueUiDashboardContentSlotProps = {
        height: number;
        index: number;
        item: VueUiDashboardElement & {
            resolvedComponent: Component;
            index: number;
        };
        key: number;
        left: number;
        top: number;
        width: number;
    };

    export type VueUiDashboardProps = {
        config?: VueUiDashboardConfig;
        dataset: VueUiDashboardElement[];
    };

    export type VueUiDashboardEmitChange = VueUiDashboardPlacedElement[];
    export type VueUiDashboardEmitCopyAlt = {
        config: VueUiDashboardConfig;
        dataset: VueUiDashboardPlacedElement[];
    };

    export type VueUiDashboardEmits = {
        change: (payload: VueUiDashboardEmitChange) => void;
        copyAlt: (payload: VueUiDashboardEmitCopyAlt) => void;
    };

    const VueUiDashboardBase: DefineComponent<
        VueUiDashboardProps,
        {},
        {},
        {},
        {},
        {},
        {},
        VueUiDashboardEmits
    >;

    export const VueUiDashboard: typeof VueUiDashboardBase & {
        new (): {
            $slots: CommonAnnotatorSlots & {
                ['custom-menu-before']?: () => VNodeChild;
                ['custom-menu-after']?: () => VNodeChild;
                top?: (props: VueUiDashboardTopSlotProps) => VNodeChild;
                content?: (props: VueUiDashboardContentSlotProps) => VNodeChild;
                bottom?: (props: VueUiDashboardBottomSlotProps) => VNodeChild;
                optionPdf?: () => VNodeChild;
                optionImg?: () => VNodeChild;
                optionAltCopy?: () => VNodeChild;
            };
        };
    };

    export type VueUiSparkbarDatasetItem = {
        name: string;
        value: number | null;
        suffix?: string;
        prefix?: string;
        rounding?: number;
        color?: string;
        target?: number;
        formatter?: Formatter;
    };

    export type VueUiSparkbarConfig = {
        devHints?: DevHints;
        skeletonDataset?: VueUiBuiltInSkeletonDataset<
            VueUiSparkbarDatasetItem[]
        > | null;
        skeletonConfig?: VueUiBuiltInSkeletonConfig<VueUiSparkbarConfig> | null;
        debug?: boolean; // v3
        loading?: boolean; // v3
        theme?: Theme;
        events?: {
            // v3
            datapointEnter?: VueUiSparkbarEvent; // v3
            datapointLeave?: VueUiSparkbarEvent; // v3
            datapointClick?: VueUiSparkbarEvent; // v3
        };
        customPalette?: string[];
        style?: {
            backgroundColor?: string;
            fontFamily?: string;
            animation?: {
                show?: boolean;
                animationFrames?: number;
            };
            layout?: {
                independant?: boolean;
                percentage?: boolean;
                target?: number;
                showTargetValue?: boolean;
                targetValueText?: string;
            };
            gutter?: {
                backgroundColor?: string;
                opacity?: number;
            };
            bar?: {
                borderRadius?: number | null;
                gradient?: {
                    show?: boolean;
                    intensity?: number;
                    underlayerColor?: string;
                };
            };
            labels?: {
                fontSize?: number;
                name?: {
                    position?:
                        | 'left'
                        | 'top'
                        | 'top-left'
                        | 'top-center'
                        | 'top-right'
                        | 'right'; // "top" legacy converts to "top-left"
                    width?: string;
                    color?: string;
                    bold?: boolean;
                };
                value?: {
                    show?: boolean;
                    bold?: boolean;
                };
            };
            title?: {
                backgroundColor?: string;
                bold?: boolean;
                color?: string;
                fontSize?: number;
                margin?: string;
                text?: string;
                textAlign?: TextAlign;
                subtitle?: {
                    bold?: boolean;
                    color?: string;
                    fontSize?: number;
                    text?: string;
                };
            };
            gap?: number;
        };
    };

    export type VueUiSparkbarTitleSlotProps = {
        title: {
            title: string;
            subtitle: string;
        };
    };

    export type VueUiSparkbarDataLabelSlotProps = {
        bar: {
            color: string;
            formatter: Formatter;
            name: string;
            rounding: number;
            suffix: string;
            target: number;
            targetLabel: string;
            value: number;
            valueLabel: string;
        };
    };

    export type VueUiSparkbarProps = {
        config?: VueUiSparkbarConfig;
        dataset: VueUiSparkbarDatasetItem[];
    };

    export type VueUiSparkbarEmitSelectDatapoint = {
        datapoint: VueUiSparkbarDatasetItem;
        index: number;
    };

    export type VueUiSparkbarEmits = {
        selectDatapoint: (payload: VueUiSparkbarEmitSelectDatapoint) => void;
    };

    const VueUiSparkbarBase: DefineComponent<
        VueUiSparkbarProps,
        {},
        {},
        {},
        {},
        {},
        {},
        VueUiSparkbarEmits
    >;

    export const VueUiSparkbar: typeof VueUiSparkbarBase & {
        new (): {
            $slots: {
                title?: (props: VueUiSparkbarTitleSlotProps) => VNodeChild;
                ['data-label']?: (
                    props: VueUiSparkbarDataLabelSlotProps,
                ) => VNodeChild;
                source?: () => VNodeChild;
            };
        };
    };

    export type VueUiAgePyramidDatasetRow = [
        year: string,
        rank: number,
        v1: number | null,
        v2: number | null,
    ];

    export type VueUiAgePyramidDataset = VueUiAgePyramidDatasetRow[];

    export type VueUiAgePyramidConfig = {
        devHints?: DevHints;
        skeletonDataset?: VueUiBuiltInSkeletonDataset<VueUiAgePyramidDataset> | null;
        skeletonConfig?: VueUiBuiltInSkeletonConfig<VueUiAgePyramidConfig> | null;
        debug?: boolean; // v3
        loading?: boolean; // v3
        responsive?: boolean;
        a11y?: A11YConfig;
        events?: {
            // v3
            datapointEnter?: VueUiAgePyramidEvent; // v3
            datapointLeave?: VueUiAgePyramidEvent; // v3
            datapointClick?: VueUiAgePyramidEvent; // v3
        };
        theme?: Theme;
        style?: {
            backgroundColor?: string;
            color?: string;
            fontFamily?: string;
            height?: number;
            width?: number;
            layout?: {
                padding?: ChartPadding;
                grid?: {
                    show?: boolean;
                    stroke?: string;
                    strokeWidth?: number;
                };
                dataLabels?: {
                    sideTitles?: {
                        show?: boolean;
                        fontSize?: number;
                        color?: string;
                        useSideColor?: boolean;
                        bold?: boolean;
                        offsetY?: number;
                    };
                    xAxis?: {
                        show?: boolean;
                        fontSize?: number;
                        color?: string;
                        bold?: boolean;
                        scale?: number;
                        translation?: string;
                        formatter?: Formatter;
                        rotation?: number;
                        autoRotate?: {
                            // v3
                            enable?: boolean; // v3
                            angle?: number; // v3
                        };
                    };
                    yAxis?: {
                        show?: boolean;
                        display?: string;
                        fontSize?: number;
                        color?: string;
                        bold?: boolean;
                        showEvery?: number;
                        formatter?: Formatter;
                    };
                };
                centerSlit?: {
                    width?: number;
                };
                bars?: {
                    gap?: number;
                    borderRadius?: number;
                    left?: {
                        color?: string;
                    };
                    right?: {
                        color?: string;
                    };
                    gradient?: {
                        show?: boolean;
                        underlayer?: string;
                        intensity?: number;
                        shiftHue?: number;
                    };
                    labels?: {
                        show?: boolean;
                        showOnHover?: boolean;
                        fontSize?: number;
                        color?: string;
                        bold?: boolean;
                        offsetX?: number;
                        formatter?: Formatter;
                    };
                };
            };
            highlighter?: {
                color?: string;
                opacity?: number;
            };
            title?: ChartTitle;
            tooltip?: ChartTooltip & {
                roundingValue?: number;
                customFormat?:
                    | null
                    | ((
                          params: VueUiTooltipParams<
                              VueUiAgePyramidDatapoint,
                              VueUiAgePyramidSeries[],
                              VueUiAgePyramidConfig
                          >,
                      ) => string);
            };
        };
        translations?: {
            age?: string;
            male?: string;
            female?: string;
            total?: string;
            year?: string;
        };
        userOptions?: ChartUserOptions;
        table?: {
            show?: boolean;
            useDialog?: boolean;
            responsiveBreakpoint?: number;
            th?: ChartTableCell;
            td?: ChartTableCell;
        };
    };

    export type VueUiAgePyramidDatapoint = {
        index: number;
        left: number;
        right: number;
        segment: string;
    };

    export type VueUiAgePyramidSideData = {
        color: string;
        height: number;
        proportionToMax: number;
        value: number;
        width: number;
        y: number;
        x: number;
    };

    export type VueUiAgePyramidSeries = {
        age: number;
        left: VueUiAgePyramidSideData;
        right: VueUiAgePyramidSideData;
        segment: string;
    };

    export type VueUiAgePyramidExpose = {
        getImage(options?: { scale?: number }): GetImagePromise;
        generateCsv(): void;
        generateImage(): void;
        generatePdf(): void;
        generateSvg(): void;
        toggleTable(): void;
        toggleAnnotator(): void;
        toggleTooltip(): void;
        toggleFullscreen(): void;
    };

    export type VueUiAgePyramidSvgSlotProps = {
        svg: {
            isPrintingImg: boolean;
            isPrintingSvg: boolean;
            height: number;
            width: number;
            drawingArea: {
                top: number;
                left: number;
                right: number;
                bottom: number;
                width: number;
                height: number;
                centerX: number;
                leftChart: {
                    width: number;
                    right: number;
                };
                rightChart: {
                    width: number;
                    left: number;
                };
            };
        };
    };

    export type VueUiAgePyramidLegendSlotProps = {
        legend: VueUiAgePyramidSeries[];
    };
    export type VueUiAgePyramidTooltipSlotProps = {
        datapoint: VueUiAgePyramidDatasetRow;
        series: VueUiAgePyramidSeries[];
        config: VueUiAgePyramidConfig;
        seriesIndex: number;
    };

    export type VueUiAgePyramidProps = {
        config?: VueUiAgePyramidConfig;
        dataset: VueUiAgePyramidDataset;
    };

    export type VueUiAgePyramidEmitCopyAlt = {
        config: VueUiAgePyramidConfig;
        dataset: Array<{
            age: number;
            left: VueUiAgePyramidSideData;
            right: VueUiAgePyramidSideData;
            segment: string;
        }>;
    };

    export type VueUiAgePyramidEmits = {
        copyAlt: (payload: VueUiAgePyramidEmitCopyAlt) => void;
    };

    const VueUiAgePyramidBase: DefineComponent<
        VueUiAgePyramidProps,
        {},
        {},
        {},
        {},
        {},
        {},
        VueUiAgePyramidEmits
    >;

    export const VueUiAgePyramid: typeof VueUiAgePyramidBase & {
        new (): VueUiAgePyramidExpose & {
            $slots: CommonAnnotatorSlots & {
                ['custom-menu-before']?: () => VNodeChild;
                ['custom-menu-after']?: () => VNodeChild;
                menuIcon?: (props: VueUiMenuIconSlotProps) => VNodeChild;
                optionTooltip?: () => VNodeChild;
                optionPdf?: () => VNodeChild;
                optionCsv?: () => VNodeChild;
                optionImg?: () => VNodeChild;
                optionSvg?: () => VNodeChild;
                optionTable?: () => VNodeChild;
                optionFullscreen?: (
                    props: VueUiOptionFullscreenSlotProps,
                ) => VNodeChild;
                optionAnnotator?: (
                    props: VueUiOptionAnnotatorSlotProps,
                ) => VNodeChild;
                optionAltCopy?: () => VNodeChild;
                ['chart-background']?: () => VNodeChild;
                svg?: (props: VueUiAgePyramidSvgSlotProps) => VNodeChild;
                'svg-underlayer'?: (
                    props: VueUiAgePyramidSvgSlotProps,
                ) => VNodeChild;
                hint?: (
                    props: VueUiKeyboardNavigationHintSlotProps,
                ) => VNodeChild;
                watermark?: (props: VueUiWatermarkSlotProps) => VNodeChild;
                legend?: (props: VueUiAgePyramidLegendSlotProps) => VNodeChild;
                source?: () => VNodeChild;
                ['tooltip-before']?: (
                    props: VueUiAgePyramidTooltipSlotProps,
                ) => VNodeChild;
                tooltip?: (
                    props: VueUiAgePyramidTooltipSlotProps,
                ) => VNodeChild;
                ['tooltip-after']?: (
                    props: VueUiAgePyramidTooltipSlotProps,
                ) => VNodeChild;
                skeleton?: () => VNodeChild;
            };
        };
    };

    export type OHLC = [
        timestamp: string | number,
        open: number,
        high: number,
        low: number,
        close: number,
        volume: number,
    ];

    export type VueUiCandlestickConfig = {
        devHints?: DevHints;
        skeletonDataset?: VueUiBuiltInSkeletonDataset<OHLC[]> | null;
        skeletonConfig?: VueUiBuiltInSkeletonConfig<VueUiCandlestickConfig> | null;
        type?: 'ohlc' | 'candlestick';
        debug?: boolean;
        loading?: boolean;
        responsive?: boolean;
        a11y?: A11YConfig;
        transitions?: ChartTransitions;
        events?: {
            // v3
            datapointEnter?: VueUiCandlestickEvent; // v3
            datapointLeave?: VueUiCandlestickEvent; // v3
            datapointClick?: VueUiCandlestickEvent; // v3
        };
        responsiveProportionalSizing?: boolean;
        theme?: Theme;
        useCssAnimation?: boolean;
        style?: {
            backgroundColor?: string;
            color?: string;
            fontFamily?: string;
            height?: number;
            width?: number;
            layout?: {
                padding?: ChartPadding;
                selector?: {
                    color?: string;
                    opacity?: number;
                };
                grid?: {
                    show?: boolean;
                    stroke?: string;
                    strokeWidth?: number;
                    verticalLines?: {
                        show?: boolean;
                        strokeDasharray?: number;
                        strokeWidth?: number;
                        stroke?: string;
                    };
                    horizontalLines?: {
                        show?: boolean;
                        strokeDasharray?: number;
                        strokeWidth?: number;
                        stroke?: string;
                    };
                    xAxis?: {
                        ticks?: {
                            show?: boolean;
                        };
                        dataLabels?: {
                            show?: boolean;
                            fontSize?: number;
                            color?: string;
                            offsetY?: number;
                            bold?: boolean;
                            rotation?: number;
                            autoRotate?: {
                                // v3
                                enable?: boolean; // v3
                                angle?: number; // v3
                            };
                            datetimeFormatter?: AxisDateFormatter;
                            showOnlyFirstAndLast?: boolean;
                            showFirstAndLast?: boolean;
                            /**
                             * Evenly space time labels so they never overlap.
                             * Modulo is then used as the preferred density.
                             */
                            avoidOverlap?: {
                                enable?: boolean;
                                /** Minimum free space between two labels. Default: 8 */
                                minGap?: number;
                            };
                            showOnlyAtModulo?: boolean;
                            modulo?: number;
                        };
                    };
                    yAxis?: {
                        position?: 'left' | 'right';
                        scale?: {
                            min?: number | null;
                            max?: number | null;
                        };
                        dataLabels?: {
                            show?: boolean;
                            fontSize?: number;
                            color?: string;
                            roundingValue?: number;
                            offsetX?: number;
                            bold?: boolean;
                            steps?: number;
                            prefix?: string;
                            suffix?: string;
                        };
                    };
                };
                wick?: {
                    stroke?: string;
                    strokeWidth?: number;
                    extremity?: {
                        shape?: string;
                        size?: string | number;
                        color?: string;
                    };
                };
                candle?: {
                    borderRadius?: number;
                    stroke?: string;
                    strokeWidth?: number;
                    colors?: {
                        bearish?: string;
                        bullish?: string;
                    };
                    gradient?: {
                        show?: boolean;
                        underlayer?: string;
                    };
                    widthRatio?: number;
                };
                volume?: {
                    show?: boolean;
                    heightRatio?: number;
                    gap?: number;
                    widthRatio?: number | null;
                    borderRadius?: number;
                    useCandleColors?: boolean;
                    color?: string;
                    opacity?: number;
                    dataLabels?: {
                        show?: boolean;
                        fontSize?: number;
                        color?: string;
                        bold?: boolean;
                        offsetX?: number;
                        roundingValue?: number;
                        prefix?: string;
                        suffix?: string;
                        formatter?: Formatter | null;
                    };
                };
            };
            zoom?: ChartZoom & {
                preview?: {
                    enable?: boolean;
                    fill?: string;
                    stroke?: string;
                    strokeWidth?: number;
                    strokeDasharray?: number;
                };
                useDefaultFormat?: boolean;
                timeFormat?: string;
                customFormat?:
                    | null
                    | ((params: MinimalCustomFormatParams<OHLC[]>) => string);
            };
            title?: ChartTitle;
            tooltip?: ChartTooltip & {
                roundingValue?: number;
                prefix?: string;
                suffix?: string;
                customFormat?:
                    | null
                    | ((
                          params: VueUiTooltipParams<
                              VueUiCandlestickDatapoint,
                              VueUiCandlestickDatapoint[],
                              VueUiCandlestickConfig
                          >,
                      ) => string);
                useDefaultTimeFormat?: boolean;
                timeFormat?: string;
                showChart?: boolean;
            };
        };
        translations?: {
            period?: string;
            open?: string;
            high?: string;
            low?: string;
            last?: string;
            volume?: string;
        };
        userOptions?: ChartUserOptions<
            VueUiCandlestickDatapoint[],
            VueUiCandlestickConfig
        >;
        table?: {
            show?: boolean;
            useDialog?: boolean;
            responsiveBreakpoint?: number;
            th?: ChartTableCell;
            td?: ChartTableCell & {
                roundingValue?: number;
                prefix?: string;
                suffix?: string;
            };
        };
    };

    export type VueUiCandlestickDatapointSegment = {
        isMax: boolean;
        isMin: boolean;
        value: number;
        x: number;
        y: number;
    };

    export type VueUiCandlestickDatapoint = {
        [key: string]: unknown;
        high: VueUiCandlestickDatapointSegment;
        isBullish: boolean;
        isMaxVolume: boolean;
        isMinVolume: boolean;
        close: VueUiCandlestickDatapointSegment;
        low: VueUiCandlestickDatapointSegment;
        open: VueUiCandlestickDatapointSegment;
        period: string | undefined;
        volume: number;
    };

    export type VueUiCandlestickExpose = {
        getImage(options?: { scale?: number }): GetImagePromise;
        generateCsv(): void;
        generateImage(): void;
        generatePdf(): void;
        generateSvg(): void;
        toggleTable(): void;
        toggleAnnotator(): void;
        toggleTooltip(): void;
        toggleFullscreen(): void;
        setZoomState(state: VueUiZoomState): void;
        resetZoom(): void;
    };

    export type VueUiCandlestickSvgSlotProps = {
        svg: {
            data: VueUiCandlestickDatapoint[];
            drawingArea: {
                bottom: number;
                height: number;
                left: number;
                right: number;
                top: number;
                width: number;
            };
            height: number;
            isPrintingImg: boolean;
            isPrintingSvg: boolean;
            width: number;
            xAxisFontSize: number;
            yAxisFontSize: number;
        };
    };

    export type VueUiCandlestickLegendSlotProps = {
        legend: VueUiCandlestickDatapoint[];
    };

    export type VueUiCandlestickTooltipSlotProps = {
        datapoint: VueUiCandlestickDatapoint;
        config: VueUiCandlestickConfig;
        series: VueUiCandlestickDatapoint[];
        seriesIndex: number;
    };

    export type VueUiCandlestickProps = {
        config?: VueUiCandlestickConfig;
        dataset: OHLC[];
        selectedXIndex?: number | null;
        zoomState?: VueUiZoomState; // synced
    };

    export type VueUiCandlestickEmitSelectX = {
        dataset: VueUiCandlestickDatapoint[];
        config: VueUiCandlestickConfig;
    };

    export type VueUiCandlestickEmitCopyAlt = {
        dataset: VueUiCandlestickDatapoint[];
        config: VueUiCandlestickConfig;
    };

    export type VueUiCandlestickEmits = {
        selectX: (payload: VueUiCandlestickEmitSelectX) => void;
        copyAlt: (payload: VueUiCandlestickEmitCopyAlt) => void;
        zoomStart: (payload: VueUiEmitZoom) => void;
        zoomEnd: (payload: VueUiEmitZoom) => void;
        zoomReset: () => void;
        'update:zoomState': (state: VueUiZoomState) => void;
    };

    const VueUiCandlestickBase: DefineComponent<
        VueUiCandlestickProps,
        {},
        {},
        {},
        {},
        {},
        {},
        VueUiCandlestickEmits
    >;

    export const VueUiCandlestick: typeof VueUiCandlestickBase & {
        new (): VueUiCandlestickExpose & {
            $slots: CommonAnnotatorSlots & {
                ['custom-menu-before']?: () => VNodeChild;
                ['custom-menu-after']?: () => VNodeChild;
                menuIcon?: (props: VueUiMenuIconSlotProps) => VNodeChild;
                optionTooltip?: () => VNodeChild;
                optionPdf?: () => VNodeChild;
                optionCsv?: () => VNodeChild;
                optionImg?: () => VNodeChild;
                optionSvg?: () => VNodeChild;
                optionTable?: () => VNodeChild;
                optionFullscreen?: (
                    props: VueUiOptionFullscreenSlotProps,
                ) => VNodeChild;
                optionAnnotator?: (
                    props: VueUiOptionAnnotatorSlotProps,
                ) => VNodeChild;
                optionAltCopy?: () => VNodeChild;
                ['chart-background']?: () => VNodeChild;
                svg?: (props: VueUiCandlestickSvgSlotProps) => VNodeChild;
                'svg-underlayer'?: (
                    props: VueUiCandlestickSvgSlotProps,
                ) => VNodeChild;
                hint?: (
                    props: VueUiKeyboardNavigationHintSlotProps,
                ) => VNodeChild;
                watermark?: (props: VueUiWatermarkSlotProps) => VNodeChild;
                ['reset-action']?: (
                    props: VueUiResetActionSlotProps,
                ) => VNodeChild;
                legend?: (props: VueUiCandlestickLegendSlotProps) => VNodeChild;
                ['tooltip-before']?: (
                    props: VueUiCandlestickTooltipSlotProps,
                ) => VNodeChild;
                tooltip?: (
                    props: VueUiCandlestickTooltipSlotProps,
                ) => VNodeChild;
                ['tooltip-after']?: (
                    props: VueUiCandlestickTooltipSlotProps,
                ) => VNodeChild;
                source?: () => VNodeChild;
                skeleton?: () => VNodeChild;
            };
        };
    };

    export type VueUiScatterDatasetValueItem = {
        [key: string]: any;
        name: string;
        x: number;
        y: number;
        shape?: Shape;
        weight?: number;
    };

    export type VueUiScatterDatasetItem = {
        [key: string]: any;
        name: string;
        values: VueUiScatterDatasetValueItem[];
        color?: string;
        shape?: Shape;
    };

    export type VueUiScatterConfig = {
        [key: string]: unknown;
        devHints?: DevHints;
        skeletonConfig?: VueUiBuiltInSkeletonConfig<VueUiScatterConfig> | null;
        skeletonDataset?: VueUiBuiltInSkeletonDataset<
            VueUiScatterDatasetItem[]
        > | null;
        debug?: boolean; // v3
        loading?: boolean; // v3
        responsive?: boolean;
        a11y?: A11YConfig;
        transitions?: ChartTransitions;
        events?: {
            datapointEnter?: VueUiScatterEvent; // v3
            datapointLeave?: VueUiScatterEvent; // v3
            datapointClick?: VueUiScatterEvent; // v3
        };
        theme?: Theme;
        customPalette?: string[];
        usePerformanceMode?: boolean;
        useCssAnimation?: boolean;
        downsample?: {
            threshold?: number;
        };
        style?: {
            backgroundColor?: string;
            color?: string;
            fontFamily?: string;
            layout?: {
                height?: number;
                width?: number;
                padding?: ChartPadding;
                axis?: {
                    show?: boolean;
                    stroke?: string;
                    strokeWidth?: number;
                    xMin?: number | null;
                    xMax?: number | null;
                    yMin?: number | null;
                    yMax?: number | null;
                };
                plots?: {
                    radius?: number;
                    hoverRadiusRatio?: number;
                    stroke?: string;
                    strokeWidth?: number;
                    opacity?: number;
                    opacityNotSelected?: number;
                    name?: {
                        show?: boolean;
                        fontSize?: number;
                        offsetY?: number;
                        color?: string;
                    };
                    significance?: {
                        show?: boolean;
                        useDistanceOpacity?: boolean;
                        deviationThreshold?: number;
                        opacity?: number;
                    };
                    deviation?: {
                        translation?: string;
                        roundingValue?: number;
                    };
                    giftWrap?: {
                        show?: boolean;
                        strokeWidth?: number;
                        strokeDasharray?: number;
                        fillOpacity?: number;
                    };
                    selectors?: {
                        show?: boolean;
                        stroke?: string;
                        strokeWidth?: number;
                        strokeDasharray?: number;
                        labels?: {
                            fontSize?: number;
                            color?: string;
                            rounding?: number;
                            bold?: boolean;
                            showName?: boolean;
                            prefix?: string;
                            suffix?: string;
                            x?: {
                                formatter?: Formatter;
                            };
                            y?: {
                                formatter?: Formatter;
                            };
                        };
                        markers?: {
                            radius?: number;
                            stroke?: string;
                            strokeWidth?: number;
                            fill?: string;
                        };
                    };
                };
                marginalBars?: {
                    show?: boolean;
                    size?: number;
                    tranches?: number;
                    opacity?: number;
                    fill?: string;
                    strokeWidth?: number;
                    offset?: number;
                    borderRadius?: number;
                    useGradient?: boolean;
                    showLines?: boolean;
                    linesStrokeWidth?: number;
                    highlighter?: {
                        show?: boolean;
                        opacity?: number;
                        color?: string;
                        stroke?: string;
                        strokeWidth?: number;
                        strokeDasharray?: number;
                        highlightBothAxes?: boolean;
                    };
                };
                correlation?: {
                    show?: boolean;
                    strokeDasharray?: number;
                    strokeWidth?: number;
                    label?: {
                        show?: boolean;
                        fontSize?: number;
                        color?: string;
                        bold?: boolean;
                        roundingValue?: number;
                        useSerieColor?: boolean;
                    };
                };
                dataLabels?: {
                    reverseAxisLabels?: boolean;
                    xAxis?: {
                        name?: string;
                        show?: boolean;
                        fontSize?: number;
                        color?: string;
                        bold?: boolean;
                        offsetX?: number;
                        offsetY?: number;
                        roundingValue?: number;
                        showValue?: boolean;
                        scales?: {
                            show?: boolean;
                            steps?: number;
                            useNiceScale?: boolean;
                            labels?: {
                                formatter?: Formatter;
                                color?: string;
                                fontSize?: number;
                                offsetY?: number;
                            };
                            verticalLines?: {
                                show?: boolean;
                                stroke?: string;
                                strokeWidth?: number;
                            };
                        };
                    };
                    yAxis?: {
                        name?: string;
                        show?: boolean;
                        fontSize?: number;
                        color?: string;
                        bold?: boolean;
                        offsetY?: number;
                        offsetX?: number;
                        roundingValue?: number;
                        showValue?: boolean;
                        scales?: {
                            show?: boolean;
                            steps?: number;
                            useNiceScale?: boolean;
                            labels?: {
                                formatter?: Formatter;
                                color?: string;
                                fontSize?: number;
                                offsetX?: number;
                            };
                            horizontalLines?: {
                                show?: boolean;
                                stroke?: string;
                                strokeWidth?: number;
                            };
                        };
                    };
                };
            };
            title?: ChartTitle;
            legend?: ChartBaseLegend & {
                backgroundColor?: string;
                roundingValue?: number;
                position?: 'bottom' | 'top';
            };
            tooltip?: ChartTooltip & {
                roundingValue?: number;
                showShape?: boolean;
                prefix?: string;
                suffix?: string;
                customFormat?:
                    | null
                    | ((
                          params: VueUiTooltipParams<
                              VueUiScatterDatapoint,
                              VueUiScatterSeries[],
                              VueUiScatterConfig
                          >,
                      ) => string);
            };
        };
        userOptions?: ChartUserOptions<
            Array<VueUiScatterSeries>,
            VueUiScatterConfig
        >;
        table?: {
            show?: boolean;
            useDialog?: boolean;
            responsiveBreakpoint?: number;
            th?: ChartTableCell;
            td?: ChartTableCell & {
                roundingValue?: number;
                roundingAverage?: number;
            };
            translations?: {
                correlationCoefficient?: string;
                nbrPlots?: string;
                average?: string;
                series?: string;
            };
        };
    };

    export type VueUiScatterDatapoint = {
        [key: string]: any;
        clusterId: string;
        clusterName: string | undefined;
        color: string;
        deviation: number;
        id: string;
        shape: Shape | null;
        v: {
            [key: string]: any;
            x: number;
            y: number;
            name: string;
            weight?: number;
        };
        weight: number;
        x: number;
        y: number;
    };

    export type VueUiScatterSeries = {
        [key: string]: unknown;
        color: string;
        correlation: {
            x1: number;
            x2: number;
            y1: number;
            y2: number;
            coefficient: number;
        };
        id: string;
        isSegregated: boolean;
        name: string;
        opacity: number;
        plots: VueUiScatterDatapoint[];
        segregate: () => void;
        onEnter: () => void;
        onLeave: () => void;
        hasGroupSelection: boolean;
        isGroupSelected: boolean;
        label: { x: number; y: number };
        shape: Shape | null;
        values: Array<{ x: number; y: number; name: string }>;
    };

    export type VueUiScatterExpose = {
        getData(): Promise<Array<VueUiScatterSeries>>;
        getImage(options?: { scale?: number }): GetImagePromise;
        generatePdf(): void;
        generateCsv(): void;
        generateImage(): void;
        generateSvg(): void;
        toggleTable(): void;
        toggleTooltip(): void;
        toggleAnnotator(): void;
        toggleFullscreen(): void;
        showSeries(name: string): void;
        hideSeries(name: string): void;
    };

    export type VueUiScatterSvgSlotProps = {
        svg: {
            data: VueUiScatterSeries[];
            drawingArea: {
                bottom: number;
                height: number;
                left: number;
                right: number;
                top: number;
                width: number;
                zero: { x: number; y: number };
            };
            height: number;
            isPrintingImg: boolean;
            isPrintingSvg: boolean;
            width: number;
        };
    };

    export type VueUiLegendSlotProps = {
        legend: VueUiScatterSeries[];
    };

    export type VueUiScatterTooltipSlotProps = {
        config: VueUiScatterConfig;
        datapoint: VueUiScatterDatapoint;
        series: VueUiScatterSeries[];
        seriesIndex: number;
    };

    export type VueUiScatterProps = {
        config?: VueUiScatterConfig;
        dataset: VueUiScatterDatasetItem[];
    };

    export type VueUiScatterEmitSelectLegend = VueUiScatterSeries[];

    export type VueUiScatterEmitCopyAlt = {
        config: VueUiScatterConfig;
        dataset: VueUiScatterSeries[];
    };

    export type VueUiScatterEmits = {
        selectLegend: (payload: VueUiScatterEmitSelectLegend) => void;
        copyAlt: (payload: VueUiScatterEmitCopyAlt) => void;
    };

    const VueUiScatterBase: DefineComponent<
        VueUiScatterProps,
        {},
        {},
        {},
        {},
        {},
        {},
        VueUiScatterEmits
    >;

    export const VueUiScatter: typeof VueUiScatterBase & {
        new (): VueUiScatterExpose & {
            $slots: CommonAnnotatorSlots & {
                ['custom-menu-before']?: () => VNodeChild;
                ['custom-menu-after']?: () => VNodeChild;
                menuIcon?: (props: VueUiMenuIconSlotProps) => VNodeChild;
                optionTooltip?: () => VNodeChild;
                optionPdf?: () => VNodeChild;
                optionCsv?: () => VNodeChild;
                optionImg?: () => VNodeChild;
                optionSvg?: () => VNodeChild;
                optionTable?: () => VNodeChild;
                optionFullscreen?: (
                    props: VueUiOptionFullscreenSlotProps,
                ) => VNodeChild;
                optionAltCopy?: () => VNodeChild;
                optionAnnotator?: (
                    props: VueUiOptionAnnotatorSlotProps,
                ) => VNodeChild;
                svg?: (props: VueUiScatterSvgSlotProps) => VNodeChild;
                'svg-underlayer'?: (
                    props: VueUiScatterSvgSlotProps,
                ) => VNodeChild;
                hint?: (
                    props: VueUiKeyboardNavigationHintSlotProps,
                ) => VNodeChild;
                watermark?: (props: VueUiWatermarkSlotProps) => VNodeChild;
                source?: () => VNodeChild;
                skeleton?: () => VNodeChild;
                legend?: (props: VueUiLegendSlotProps) => VNodeChild;
                ['tooltip-before']?: (
                    props: VueUiScatterTooltipSlotProps,
                ) => VNodeChild;
                tooltip?: (props: VueUiScatterTooltipSlotProps) => VNodeChild;
                ['tooltip-after']?: (
                    props: VueUiScatterTooltipSlotProps,
                ) => VNodeChild;
            };
        };
    };

    export type VueUiHeatmapConfig = {
        devHints?: DevHints;
        skeletonDataset?: VueUiBuiltInSkeletonDataset<
            VueUiHeatmapDatasetItem[]
        > | null;
        skeletonConfig?: VueUiBuiltInSkeletonConfig<VueUiHeatmapConfig> | null;
        debug?: boolean; // v3
        loading?: boolean; // v3
        responsive?: boolean; // v3
        theme?: Theme;
        a11y?: A11YConfig;
        events?: {
            datapointEnter?: VueUiHeatmapEvent;
            datapointLeave?: VueUiHeatmapEvent;
            datapointClick?: VueUiHeatmapEvent;
        };
        style?: {
            backgroundColor?: string;
            color?: string;
            fontFamily?: string;
            layout?: {
                height?: number;
                width?: number;
                padding?: ChartPadding;
                crosshairs?: {
                    show?: boolean;
                    stroke?: string;
                    strokeWidth?: number;
                    strokeDasharray?: number;
                };
                cells?: {
                    // height?: number; // v3 deprecated
                    scaleMax?: number | null;
                    scaleMin?: number | null;
                    columnTotal?: {
                        value?: {
                            show?: boolean;
                            rotation?: number;
                            autoRotate?: {
                                // v3
                                enable?: boolean; // v3
                                angle?: number; // v3
                            };
                            offsetX?: number;
                            offsetY?: number;
                        };
                        color?: {
                            show?: boolean;
                        };
                    };
                    rowTotal?: {
                        value?: {
                            show?: boolean;
                        };
                        color?: {
                            show?: boolean;
                        };
                    };
                    value?: {
                        show?: boolean;
                        fontSize?: number;
                        bold?: boolean;
                        roundingValue?: number;
                        color?: string;
                        formatter?: Formatter;
                    };
                    colors?: {
                        hot?: string;
                        cold?: string;
                        underlayer?: string;
                    };
                    spacing?: number;
                    selected?: {
                        border?: number;
                        color?: string;
                    };
                };
                dataLabels?: {
                    prefix?: string;
                    suffix?: string;
                    xAxis?: {
                        show?: boolean;
                        values?: Array<string | number>;
                        datetimeFormatter?: AxisDateFormatter; // v3
                        showOnlyAtModulo?: number | null;
                        rotation?: number;
                        autoRotate?: {
                            // v3
                            enable?: boolean; // v3
                            angle?: number; // v3
                        };
                        fontSize?: number;
                        color?: string;
                        bold?: boolean;
                        offsetX?: number;
                        offsetY?: number;
                    };
                    yAxis?: {
                        show?: boolean;
                        values?: Array<string | number>;
                        datetimeFormatter?: AxisDateFormatter; // v3
                        fontSize?: number;
                        color?: string;
                        bold?: boolean;
                        offsetY?: number;
                        offsetX?: number;
                    };
                };
            };
            title?: ChartTitle;
            legend?: ChartBaseLegend & {
                backgroundColor?: string;
                roundingValue?: number;
                width?: number;
                // position?: "right" | "bottom"; // v3 deprecated
                // scaleBorderRadius?: number; // v3 deprecated
            };
            tooltip?: ChartTooltip & {
                roundingValue?: number;
                customFormat?:
                    | null
                    | ((
                          params: VueUiTooltipParams<
                              VueUiHeatmapDatapoint,
                              VueUiHeatmapRow[],
                              VueUiHeatmapConfig
                          >,
                      ) => string);
            };
        };
        userOptions?: ChartUserOptions<VueUiHeatmapRow[], VueUiHeatmapConfig>;
        table?: {
            show?: boolean;
            useDialog?: boolean;
            responsiveBreakpoint?: number;
            colNames?: {
                xAxis?: string;
            };
            th?: ChartTableCell;
            td?: ChartTableCell & {
                roundingValue?: number;
            };
        };
    };

    export type VueUiHeatmapDatapoint = {
        color: string;
        id: string;
        ratio: number;
        side: 'up' | 'down';
        value: number | null;
        xAxisName: string | undefined;
        yAxisName: string | undefined;
        x: number;
        y: number;
        width: number;
        height: number;
    };

    export type VueUiHeatmapRow = {
        name: string;
        temperatures: VueUiHeatmapDatapoint[];
        values: Array<number | null>;
    };

    export type VueUiHeatmapDatasetItem = {
        name: string | number;
        values: Array<number | null>;
    };

    export type VueUiHeatmapExpose = {
        getData(): Promise<
            Array<{
                name: string;
                temperatures: VueUiHeatmapDatapoint[];
                values: Array<string | number>;
            }>
        >;
        getImage(options?: { scale?: number }): GetImagePromise;
        generatePdf(): void;
        generateCsv(): void;
        generateImage(): void;
        generateSvg(): void;
        toggleTable(): void;
        toggleTooltip(): void;
        toggleAnnotator(): void;
        toggleFullscreen(): void;
    };

    export type VueUiHeatmapCell = {
        datapoint: VueUiHeatmapDatapoint;
        rowIndex: number;
        columnIndex: number;
        x: number;
        y: number;
        width: number;
        height: number;
        labelX: number;
        labelY: number;
        selectionX: number;
        selectionY: number;
    };

    export type VueUiHeatmapSvgSlotProps = {
        svg: {
            drawingArea: {
                bottom: number;
                cellSize: { height: number; width: number };
                height: number;
                left: number;
                right: number;
                sumCellXHeight: number;
                top: number;
                topLabelsHeight: number;
                width: number;
            };
            height: number;
            isPrintingImg: boolean;
            isPrintingSvg: boolean;
            width: number;
            cells: VueUiHeatmapCell[];
        };
    };

    export type VueUiHeatmapTooltipSlotProps = {
        config: VueUiHeatmapConfig;
        datapoint: VueUiHeatmapDatapoint;
        series: VueUiHeatmapRow[];
        seriesIndex: number;
    };

    export type VueUiHeatmapProps = {
        config?: VueUiHeatmapConfig;
        dataset: VueUiHeatmapDatasetItem[];
    };

    export type VueUiHeatmapEmitSelectDatapoint = VueUiHeatmapDatapoint;

    export type VueUiHeatmapEmitCopyAlt = {
        config: VueUiHeatmapConfig;
        dataset: VueUiHeatmapRow[];
    };

    export type VueUiHeatmapEmits = {
        selectDatapoint: (payload: VueUiHeatmapEmitSelectDatapoint) => void;
        copyAlt: (payload: VueUiHeatmapEmitCopyAlt) => void;
    };

    const VueUiHeatmapBase: DefineComponent<
        VueUiHeatmapProps,
        {},
        {},
        {},
        {},
        {},
        {},
        VueUiHeatmapEmits
    >;

    export const VueUiHeatmap: typeof VueUiHeatmapBase & {
        new (): VueUiHeatmapExpose & {
            $slots: CommonAnnotatorSlots & {
                ['custom-menu-before']?: () => VNodeChild;
                ['custom-menu-after']?: () => VNodeChild;
                menuIcon?: (props: VueUiMenuIconSlotProps) => VNodeChild;
                optionTooltip?: () => VNodeChild;
                optionPdf?: () => VNodeChild;
                optionCsv?: () => VNodeChild;
                optionImg?: () => VNodeChild;
                optionSvg?: () => VNodeChild;
                optionTable?: () => VNodeChild;
                optionFullscreen?: (
                    props: VueUiOptionFullscreenSlotProps,
                ) => VNodeChild;
                optionAnnotator?: (
                    props: VueUiOptionAnnotatorSlotProps,
                ) => VNodeChild;
                optionAltCopy?: () => VNodeChild;
                ['chart-background']?: () => VNodeChild;
                svg?: (props: VueUiHeatmapSvgSlotProps) => VNodeChild;
                'svg-underlayer'?: (
                    props: VueUiHeatmapSvgSlotProps,
                ) => VNodeChild;
                hint?: (
                    props: VueUiKeyboardNavigationHintSlotProps,
                ) => VNodeChild;
                watermark?: (props: VueUiWatermarkSlotProps) => VNodeChild;
                source?: () => VNodeChild;
                ['tooltip-before']?: (
                    props: VueUiHeatmapTooltipSlotProps,
                ) => VNodeChild;
                tooltip?: (props: VueUiHeatmapTooltipSlotProps) => VNodeChild;
                ['tooltip-after']?: (
                    props: VueUiHeatmapTooltipSlotProps,
                ) => VNodeChild;
                skeleton?: () => VNodeChild;
            };
        };
    };

    export type VueUiXyHighlightArea = {
        show?: boolean;
        from?: number;
        to?: number;
        color?: string;
        opacity?: number;
        caption?: {
            text?: string;
            fontSize?: number;
            color?: string;
            bold?: boolean;
            offsetY?: number;
            width?: 'auto' | number;
            padding?: number;
            textAlign?: TextAlign;
        };
    };

    export type VueUiXyAnnotation = {
        show?: boolean;
        yAxis?: {
            yTop?: number | null;
            yBottom?: number | null;
            label?: {
                text?: string;
                textAnchor?: 'start' | 'end';
                position?: 'start' | 'end';
                offsetX?: number;
                offsetY?: number;
                padding?: ChartPadding;
                border?: {
                    stroke?: string;
                    strokeWidth?: number;
                    rx?: number;
                    ry?: number;
                };
                fontSize?: number;
                color?: string;
                backgroundColor?: string;
            };
            line?: {
                stroke?: string;
                strokeWidth?: number;
                strokeDasharray?: number;
            };
            area?: {
                fill?: string;
                opacity?: number; // 0 - 100
            };
        };
    };

    export type FormattedDate = { text: string; absoluteIndex: number };

    export type VueUiXyConfigAugmented = VueUiXyConfig & {
        formattedDates: FormattedDate[];
    } & Record<string, any>;

    export type VueUiXyConfig = {
        analysis?: VueUiXyAnalysisConfig;
        devHints?: DevHints;
        skeletonDataset?: VueUiBuiltInSkeletonDataset<
            VueUiXyDatasetItem[]
        > | null;
        skeletonConfig?: VueUiBuiltInSkeletonConfig<VueUiXyConfig> | null;
        debug?: boolean; // v3
        responsive?: boolean; // v3
        loading?: boolean; // v3
        a11y?: A11YConfig;
        transitions?: ChartTransitions;
        events?: {
            // v3
            datapointEnter?: VueUiXyEvent; // v3
            datapointLeave?: VueUiXyEvent; // v3
            datapointClick?: VueUiXyEvent; // v3
        };
        responsiveProportionalSizing?: boolean;
        theme?: Theme;
        customPalette?: string[];
        useCssAnimation?: boolean;
        downsample?: {
            threshold?: number;
        };
        chart?: {
            fontFamily?: string;
            backgroundColor?: string;
            color?: string;
            height?: number;
            width?: number;
            zoom?: ChartZoom & {
                keepState?: boolean;
                preview?: {
                    enable?: boolean;
                    fill?: string;
                    stroke?: string;
                    strokeWidth?: number;
                    strokeDasharray?: number;
                };
                useDefaultFormat?: boolean;
                timeFormat?: string;
                customFormat?:
                    | null
                    | ((
                          params: MinimalCustomFormatParams<
                              VueUiXyDatapointItem[]
                          >,
                      ) => string);
            };
            padding?: ChartPadding;
            annotations?: VueUiXyAnnotation[];
            highlighter?: {
                color?: string;
                opacity?: number;
                useLine?: boolean;
                lineDasharray?: number;
                lineWidth?: number;
                crosshairs?: {
                    show?: boolean;
                    stroke?: string;
                    strokeWidth?: number;
                    strokeDasharray?: number;
                    stopOnPoint?: boolean;
                    dot?: {
                        radius?: number;
                        fill?: string;
                        stroke?: string;
                        strokeWidth?: number;
                    };
                };
            };
            timeTag?: {
                show?: boolean;
                backgroundColor?: string;
                color?: string;
                fontSize?: number;
                circleMarker?: {
                    radius?: number;
                    color?: string;
                };
                useDefaultFormat?: boolean;
                timeFormat?: string;
                customFormat?:
                    | null
                    | ((
                          params: MinimalCustomFormatParams<
                              VueUiXyDatapointItem[]
                          >,
                      ) => string);
            };
            highlightArea?: VueUiXyHighlightArea | VueUiXyHighlightArea[];
            grid?: {
                stroke?: string;
                showHorizontalLines?: boolean;
                showVerticalLines?: boolean;
                position?: 'middle' | 'start';
                frame?: ChartFrame;
                labels?: {
                    color?: string;
                    show?: boolean;
                    fontSize?: number;
                    axis?: {
                        yLabel?: string;
                        yLabelOffsetX?: number;
                        xLabel?: string;
                        xLabelOffsetY?: number;
                        fontSize?: number;
                    };
                    zeroLine?: {
                        show?: boolean;
                    };
                    yAxis?: {
                        /** Log mode plots positive values only and keeps original data values. */
                        scale?: 'linear' | 'log' | 'symlog';
                        /** Positive transition constant for symlog; defaults to 1. */
                        symlogConstant?: number;
                        position?: 'left' | 'right';
                        commonScaleSteps?: number;
                        useIndividualScale?: boolean;
                        useNiceScale?: boolean;
                        stacked?: boolean;
                        gap?: number;
                        labelWidth?: number;
                        showBaseline?: boolean;
                        showCrosshairs?: boolean;
                        crosshairSize?: number;
                        formatter?: Formatter;
                        scaleMin?: number | null;
                        scaleMax?: number | null;
                        groupColor?: string | null;
                        scaleLabelOffsetX?: number;
                        scaleValueOffsetX?: number;
                        rounding?: number;
                        serieNameFormatter?: Formatter;
                        reverse?: boolean;
                    };
                    xAxis?: {
                        showBaseline?: boolean;
                        showCrosshairs?: boolean;
                        crosshairSize?: number;
                        crosshairsAlwaysAtZero?: boolean;

                        // continuous mode:
                        commonScaleSteps?: number;
                        useNiceScale?: boolean;
                        scaleMin?: number | null;
                        scaleMax?: number | null;
                        rounding?: number;
                        formatter?: Formatter;
                        reverse?: boolean;
                    };
                    xAxisLabels?: {
                        color?: string;
                        show?: boolean;
                        values?: Array<number | string>;
                        fontSize?: number;
                        showOnlyFirstAndLast?: boolean;
                        showFirstAndLast?: boolean;
                        /**
                         * Evenly space time labels so they never overlap.
                         * Modulo is then used as the preferred density.
                         */
                        avoidOverlap?: {
                            enable?: boolean;
                            /** Minimum free space between two labels. Default: 8 */
                            minGap?: number;
                        };
                        yOffset?: number;
                        rotation?: number;
                        showOnlyAtModulo?: boolean;
                        modulo?: number;
                        datetimeFormatter?: AxisDateFormatter;
                        autoRotate?: {
                            // v3
                            enable?: boolean; // v3
                            angle?: number; // v3
                        };
                    };
                };
            };
            comments?: ChartComments;
            labels?: {
                fontSize?: number;
                prefix?: string;
                suffix?: string;
            };
            legend?: {
                color?: string;
                show?: boolean;
                fontSize?: number;
                position?: 'bottom' | 'top';
                selectAllToggle?: ChartLegendToggle;
            };
            title?: {
                show?: boolean;
                color?: string;
                text?: string;
                fontSize?: number;
                bold?: boolean;
                paddingLeft?: number;
                paddingRight?: number;
                textAlign?: TextAlign;
                subtitle?: {
                    fontSize?: number;
                    color?: string;
                    text?: string;
                    bold?: boolean;
                };
            };
            tooltip?: ChartTooltip & {
                showValue?: boolean;
                showPercentage?: boolean;
                roundingValue?: number;
                roundingPercentage?: number;
                customFormat?:
                    | null
                    | ((
                          params: VueUiTooltipParams<
                              VueUiXyDatapointItem[],
                              VueUiXySeries,
                              VueUiXyConfig,
                              VueUiXyDatasetBarItem[],
                              VueUiXyDatasetLineItem[],
                              VueUiXyDatasetPlotItem[]
                          > & {
                              absoluteIndex?: number;
                              dateLabel?: {
                                  text: string;
                                  absoluteIndex: number;
                              };
                          },
                      ) => string);
                showTimeLabel?: boolean;
                useDefaultTimeFormat?: boolean;
                timeFormat?: string;
            };
            userOptions?: ChartUserOptions<
                {
                    lines: VueUiXyDatasetLineItem[];
                    bars: VueUiXyDatasetBarItem[];
                    plots: VueUiXyDatasetPlotItem[];
                } | null,
                VueUiXyConfigAugmented
            >;
        };
        bar?: {
            showTransition?: boolean;
            transitionDurationMs?: number;
            borderRadius?: number;
            useGradient?: boolean;
            periodGap?: number;
            innerGap?: number;
            border?: {
                useSerieColor?: boolean;
                strokeWidth?: number;
                stroke?: string;
            };
            labels?: {
                show?: boolean;
                offsetY?: number;
                offsetX?: number;
                rotation?: number;
                textAnchor?: null | 'start' | 'middle' | 'end';
                alwaysOnTop?: boolean;
                rounding?: number;
                color?: string;
                formatter?: Formatter;
            };
            serieName?: {
                abbreviationSize?: number;
                bold?: boolean;
                color?: string;
                offsetY?: number;
                show?: boolean;
                useAbbreviation?: boolean;
                useSerieColor?: boolean;
            };
        };
        line?: {
            showTransition?: boolean;
            transitionDurationMs?: number;
            radius?: number;
            useGradient?: boolean;
            strokeWidth?: number;
            cutNullValues?: boolean;
            nullDashes?: {
                show?: boolean;
            };
            interLine?: {
                pairs?: [string, string][];
                colors?: [string | undefined, string | undefined][];
                fillOpacity?: number;
            };
            dot?: {
                hideAboveMaxSerieLength?: number;
                useSerieColor?: boolean;
                fill?: string;
                strokeWidth?: number;
                selectedRadius?: number;
            };
            labels?: {
                show?: boolean;
                offsetY?: number;
                offsetX?: number;
                rotation?: number;
                textAnchor?: null | 'start' | 'middle' | 'end';
                alwaysOnTop?: boolean;
                rounding?: number;
                color?: string;
                formatter?: Formatter;
            };
            area?: {
                useGradient?: boolean;
                opacity?: number;
            };
            tag?: {
                followValue?: boolean;
                formatter?: Formatter;
                fontSize?: number;
            };
        };
        plot?: {
            showTransition?: boolean;
            transitionDurationMs?: number;
            radius?: number;
            useGradient?: boolean;
            dot?: {
                useSerieColor?: boolean;
                fill?: string;
                strokeWidth?: number;
            };
            labels?: {
                show?: boolean;
                offsetY?: number;
                offsetX?: number;
                rotation?: number;
                textAnchor?: null | 'start' | 'middle' | 'end';
                alwaysOnTop?: boolean;
                rounding?: number;
                color?: string;
                formatter?: Formatter;
            };
            tag?: {
                followValue?: boolean;
                formatter?: Formatter;
                fontSize?: number;
            };
        };
        table?: {
            useDialog?: boolean;
            rounding?: number;
            responsiveBreakpoint?: number;
            sparkline?: boolean;
            showSum?: boolean;
            columnNames?: {
                period?: string;
                total?: string;
            };
            th?: ChartTableCell;
            td?: ChartTableCell;
            useDefaultTimeFormat?: boolean;
            timeFormat?: string;
        };
        showTable?: boolean;
    };

    export type VueUiXyDatasetItem = {
        [key: string]: any; // which can be recovered through the #svg slot
        name: string;
        series:
            | Array<number | null>
            | Array<{ x: number | null; y: number | null }>; // series with coordinates: for line and plot types only
        type: 'bar' | 'line' | 'plot';
        color?: string;
        dashed?: boolean;
        useTag?: 'start' | 'end' | 'none';
        showSerieName?: 'start' | 'end';
        useArea?: boolean;
        useStepper?: boolean;
        dataLabels?: boolean;
        useProgression?: boolean;
        scaleSteps?: number;
        scaleLabel?: string;
        scaleMax?: number;
        scaleMin?: number;
        autoScaling?: boolean;
        stackRatio?: number;
        comments?: string[];
        shape?: Shape;
        smooth?: boolean;
        prefix?: string;
        suffix?: string;
        temperatureColors?: string[]; // for line series only
        dashIndices?: number[]; // for line series only
    };

    export type VueUiXyDatasetBarItem = {
        [key: string]: unknown;
        absoluteValues: Array<number | null>;
        color: string;
        id: string;
        name: string;
        plots?: Array<{ x: number; y: number; value: number }>;
        series: Array<number | null>;
        type: 'bar';
        isSegregated: boolean;
        segregate: () => void;
    };

    export type VueUiXyDatasetLineItem = {
        [key: string]: unknown;
        absoluteValues: Array<number | null>;
        area: string;
        color: string;
        curve: string;
        dataLabels?: boolean;
        id: string;
        name: string;
        plots?: Array<{ x: number; y: number; value: number }>;
        series: Array<number | null>;
        shape?: Shape | null;
        type: 'line';
        useArea?: boolean;
        useProgression?: boolean;
        smooth?: boolean;
        useTag?: boolean;
        dashIndices?: number[];
        isSegregated: boolean;
        segregate: () => void;
    };

    export type VueUiXyDatasetPlotItem = {
        [key: string]: unknown;
        absoluteValues: Array<number | null>;
        color: string;
        id: string;
        name: string;
        plots?: Array<{ x: number; y: number; value: number }>;
        series: Array<number | null>;
        shape: Shape | null;
        type: 'plot';
        useTag?: boolean;
        useProgression?: boolean;
        isSegregated: boolean;
        segregate: () => void;
    };

    export type VueUiXySeries = Array<
        VueUiXyDatasetBarItem | VueUiXyDatasetLineItem | VueUiXyDatasetPlotItem
    >;

    export type VueUiXyDatapointItem = {
        color: string;
        name: string;
        shape: Shape | null;
        type: 'bar' | 'line' | 'plot';
        value: number | null;
    };

    export type VueUiXyExpose = {
        getData(): Promise<
            Array<{
                values: Array<number | null>;
                color: string;
                name: string;
                type: string;
            }>
        >;
        getImage(options?: { scale?: number }): GetImagePromise;
        generateCsv(): void;
        generateImage(): void;
        generatePdf(): void;
        generateSvg(): void;
        toggleAnnotator(): void;
        toggleFullscreen(): void;
        toggleLabels(): void;
        toggleStack(): void;
        toggleTable(): void;
        toggleTooltip(): void;
        showSeries(name: string): void;
        hideSeries(name: string): void;
        resetZoom(): void;
        setZoomState(state: VueUiZoomState): void;
    };

    export type VueUiXyProps = {
        config?: VueUiXyConfig;
        dataset: VueUiXyDatasetItem[];
        selectedXIndex?: number | null;
        zoomState?: VueUiZoomState; // synced
    };

    const VueUiXyBase: DefineComponent<
        VueUiXyProps,
        {},
        {},
        {},
        {},
        {},
        {},
        VueUiXyEmits
    >;

    export type VueUiXyLegendSlotProps = {
        legend: VueUiXySeries;
    };
    export type VueUiResetActionSlotProps = {
        reset: () => void;
    };
    export type VueUiXyTooltipSlotProps = {
        [key: string]: unknown;
        bars: VueUiXyDatasetBarItem[];
        lines: VueUiXyDatasetLineItem[];
        plots: VueUiXyDatasetPlotItem[];
        config: VueUiXyConfig;
        datapoint: Array<{
            [key: string]: unknown;
            color: string;
            comments: string[];
            name: string;
            prefix: string;
            shape: Shape;
            slotAbsoluteIndex: number;
            suffix: string;
            type: 'line' | 'bar' | 'plot';
            value: number | null;
        }>;
        series: Array<VueUiXySeries>;
        seriesIndex: number;
        timeLabel: {
            absoluteIndex: number;
            text: string;
        };
        absoluteIndex: number;
    };
    export type VueUiXyAnalysisActionColorSlotProps = { color: string };

    export type VueUiAnnotatorActionColorSlotProps = { color: string };
    export type VueUiAnnotatorActionDrawSlotProps = {
        mode: 'arrow' | 'text' | 'line' | 'draw';
    };
    export type VueUiAnnotatorActionUndoSlotProps = { disabled: boolean };
    export type VueUiAnnotatorActionRedoSlotProps = { disabled: boolean };
    export type VueUiAnnotatorActionDeleteSlotProps = { disabled: boolean };
    export type VueUiAnnotatorActionSelectMultipleSlotProps = {
        isSelecting: boolean;
    };
    export type VueUiAnnotatorActionGroupSlotProps = { disabled: boolean };
    export type VueUiAnnotatorActionUngroupSlotProps = { disabled: boolean };
    export type VueUiMenuIconSlotProps = { isOpen: boolean; color: string };
    export type VueUiOptionStackSlotProps = { isStack: boolean };
    export type VueUiOptionFullscreenSlotProps = {
        toggleFullscreen: () => void;
        isFullscreen: boolean;
    };
    export type VueUiOptionAnnotatorSlotProps = {
        toggleAnnotator: () => void;
        isAnnotator: boolean;
    };
    export type VueUiXyBarGradientSlotProps = {
        series: VueUiXyDatasetBarItem;
        positiveId: string;
        negativeId: string;
    };
    export type VueUiXyAreaGradientSlotProps = {
        series: VueUiXyDatasetLineItem;
        id: string;
    };
    export type VueUiXyPlot = {
        comment: string;
        individualHeight: number | null;
        individualMax: number | null;
        value: number | null;
        x: number;
        y: number;
        yOffset: number;
        zeroPosition: number;
    };
    export type VueUiXyPlotCommentSlotProps = {
        plot: VueUiXyPlot;
        color: string;
        seriesIndex: number;
        datapointIndex: number;
    };
    export type VueUiPatternSlotProps = {
        [key: string]: unknown;
        seriesIndex: number;
        patternId: string;
    };
    export type VueUiXyTimeLabelSlotProps = {
        x: number;
        y: number;
        fontSize: number;
        fill: string;
        transform: string;
        absoluteIndex: number;
        content: string;
        textAnchor: 'start' | 'end' | 'middle';
        show: boolean;
    };
    export type VueUiXySvgSlotProps = {
        svg: {
            isPrintingImg?: boolean;
            isPrintingSvg?: boolean;
            data: Array<
                | VueUiXyDatasetLineItem
                | VueUiXyDatasetBarItem
                | VueUiXyDatasetPlotItem
            >;
            drawingArea: {
                top: number;
                right: number;
                bottom: number;
                left: number;
                height: number;
                width: number;
                scaleLabelX: number;
                individualOffsetX: number;
            };
            height: number;
            width: number;
            slicer: {
                start: number;
                end: number;
            };
        };
    };
    export type VueUiKeyboardNavigationHintSlotProps = {
        hint: string;
        isVisible: boolean;
    };
    export type VueUiWatermarkSlotProps = {
        isPrinting: boolean;
    };

    export type VueUiXyEmitSelectTimeLabel = {
        datapoint: Array<{
            shape: Shape;
            name: string;
            color: string;
            type: 'line' | 'bar' | 'plot';
            value: number | null;
            comments: string[];
            prefix: string;
            suffix: string;
        }>;
        absoluteIndex: number;
        label: string;
    };

    export type VueUiXyEmitSelectX = {
        datapoint: VueUiXyDatasetItem[];
        index: number;
        indexLabel: string;
    };

    export type VueUiXyEmitSelectLegend = Array<{
        name: string;
        values: Array<number | null>;
        color: string;
        type: 'line' | 'bar' | 'plot';
    }>;

    export type VueUiXyEmitZoom = VueUiEmitZoom;

    export type VueUiXyEmitCopyAlt = {
        config: VueUiXyConfig & {
            formattedDates: Array<{
                text: string;
                absoluteIndex: number;
            }>;
        };
        dataset: {
            bars: VueUiXyDatasetBarItem[];
            lines: VueUiXyDatasetLineItem[];
            plots: VueUiXyDatasetPlotItem[];
        };
    };

    export type VueUiXyEmits = {
        selectTimeLabel: (payload: VueUiXyEmitSelectTimeLabel) => void;
        selectX: (payload: VueUiXyEmitSelectX) => void;
        selectLegend: (payload: VueUiXyEmitSelectLegend) => void;
        zoomStart: (payload: VueUiXyEmitZoom) => void;
        zoomEnd: (payload: VueUiXyEmitZoom) => void;
        zoomReset: () => void;
        copyAlt: (payload: VueUiXyEmitCopyAlt) => void;
        'update:zoomState': (state: VueUiZoomState) => void;
    };

    export const VueUiXy: typeof VueUiXyBase & {
        new (): VueUiXyExpose & {
            $slots: CommonAnnotatorSlots & {
                ['analysis-action-color']?: (
                    props: VueUiXyAnalysisActionColorSlotProps,
                ) => VNodeChild;
                ['custom-menu-before']?: () => VNodeChild;
                ['custom-menu-after']?: () => VNodeChild;
                legend?: (props: VueUiXyLegendSlotProps) => VNodeChild;
                ['reset-action']?: (
                    props: VueUiResetActionSlotProps,
                ) => VNodeChild;
                ['tooltip-before']?: (
                    props: VueUiXyTooltipSlotProps,
                ) => VNodeChild;
                tooltip?: (props: VueUiXyTooltipSlotProps) => VNodeChild;
                ['tooltip-after']?: (
                    props: VueUiXyTooltipSlotProps,
                ) => VNodeChild;
                menuIcon?: (props: VueUiMenuIconSlotProps) => VNodeChild;
                optionTooltip?: () => VNodeChild;
                optionPdf?: () => VNodeChild;
                optionCsv?: () => VNodeChild;
                optionImg?: () => VNodeChild;
                optionSvg?: () => VNodeChild;
                optionTable?: () => VNodeChild;
                optionLabels?: () => VNodeChild;
                optionStack?: (props: VueUiOptionStackSlotProps) => VNodeChild;
                optionFullscreen?: (
                    props: VueUiOptionFullscreenSlotProps,
                ) => VNodeChild;
                optionAnnotator?: (
                    props: VueUiOptionAnnotatorSlotProps,
                ) => VNodeChild;
                optionAnalyze?: () => VNodeChild;
                optionAltCopy?: () => VNodeChild;
                ['chart-background']?: () => VNodeChild;
                ['bar-gradient']?: (
                    props: VueUiXyBarGradientSlotProps,
                ) => VNodeChild;
                ['area-gradient']?: (
                    props: VueUiXyAreaGradientSlotProps,
                ) => VNodeChild;
                ['plot-comment']?: (
                    props: VueUiXyPlotCommentSlotProps,
                ) => VNodeChild;
                pattern?: (props: VueUiPatternSlotProps) => VNodeChild;
                ['time-label']?: (
                    props: VueUiXyTimeLabelSlotProps,
                ) => VNodeChild;
                svg?: (props: VueUiXySvgSlotProps) => VNodeChild;
                'svg-underlayer'?: (props: VueUiXySvgSlotProps) => VNodeChild;
                hint?: (
                    props: VueUiKeyboardNavigationHintSlotProps,
                ) => VNodeChild;
                watermark?: (props: VueUiWatermarkSlotProps) => VNodeChild;
                source?: () => VNodeChild;
                skeleton?: () => VNodeChild;
            };
        };
    };

    export type VueUiDonutConfig = {
        sorted?: boolean;
        devHints?: DevHints;
        skeletonDataset?: VueUiBuiltInSkeletonDataset<
            VueUiDonutDatasetItem[]
        > | null;
        skeletonConfig?: VueUiBuiltInSkeletonConfig<VueUiDonutConfig> | null;
        debug?: boolean;
        type?: 'classic' | 'polar';
        loading?: boolean;
        pie?: boolean;
        autoSize?: boolean;
        responsive?: boolean;
        theme?: Theme;
        customPalette?: string[];
        useBlurOnHover?: boolean;
        useCssAnimation?: boolean;
        a11y?: A11YConfig;
        events?: {
            datapointEnter?: VueUiDonutEvent;
            datapointLeave?: VueUiDonutEvent;
            datapointClick?: VueUiDonutEvent;
        };
        serieToggleAnimation?: {
            show?: boolean;
            durationMs?: number;
        };
        startAnimation?: {
            show?: boolean;
            durationMs?: number;
            staggerMs?: number;
        };
        style?: {
            fontFamily?: string;
            chart?: {
                useGradient?: boolean;
                gradientIntensity?: number;
                backgroundColor?: string;
                color?: string;
                padding?: ChartPadding;
                width?: number;
                height?: number;
                layout?: {
                    curvedMarkers?: boolean;
                    labels?: {
                        dataLabels?: {
                            show?: boolean;
                            oneLine?: boolean;
                            useLabelSlots?: boolean;
                            hideUnderValue?: number;
                            smallArcClusterThreshold?: number;
                            smallArcClusterFontSize?: number;
                            prefix?: string;
                            suffix?: string;
                            showValueFirst?: boolean;
                            usePercentageParens?: boolean;
                            useValueParens?: boolean;
                        };
                        value?: {
                            rounding?: number;
                            show?: boolean;
                            formatter?: Formatter;
                        };
                        percentage?: {
                            show?: boolean;
                            color?: string;
                            bold?: boolean;
                            fontSize?: number;
                            minFontSize?: number;
                            rounding?: number;
                            formatter?: Formatter;
                        };
                        name?: {
                            show?: boolean;
                            color?: string;
                            bold?: boolean;
                            fontSize?: number;
                            minFontSize?: number;
                        };
                        hollow?: {
                            show?: boolean;
                            total?: {
                                show?: boolean;
                                bold?: boolean;
                                fontSize?: number;
                                color?: string;
                                text?: string;
                                offsetY?: number;
                                value?: {
                                    color?: string;
                                    fontSize?: number;
                                    bold?: boolean;
                                    suffix?: string;
                                    prefix?: string;
                                    offsetY?: number;
                                    rounding?: number;
                                    formatter?: Formatter;
                                };
                            };
                            average?: {
                                show?: boolean;
                                bold?: boolean;
                                fontSize?: number;
                                color?: string;
                                text?: string;
                                offsetY?: number;
                                value?: {
                                    color?: string;
                                    fontSize?: number;
                                    bold?: boolean;
                                    suffix?: string;
                                    prefix?: string;
                                    offsetY?: number;
                                    rounding?: number;
                                    formatter?: Formatter;
                                };
                            };
                        };
                    };
                    donut?: {
                        radiusRatio?: number;
                        borderWidth?: number;
                        strokeWidth?: number;
                        useShadow?: boolean;
                        shadowColor?: string;
                        emptyFill?: string;
                        selectedColor?: string;
                        borderColorAuto?: boolean;
                        borderColor?: string;
                    };
                };
                comments?: ChartComments;
                legend?: ChartBaseLegend & {
                    backgroundColor?: string;
                    roundingValue?: number;
                    roundingPercentage?: number;
                    showPercentage?: boolean;
                    showValue?: boolean;
                    position?: 'bottom' | 'top';
                    showValueFirst?: boolean;
                    usePercentageParens?: boolean;
                    useValueParens?: boolean;
                };
                title?: ChartTitle;
                tooltip?: ChartTooltip & {
                    showValue?: boolean;
                    showPercentage?: boolean;
                    roundingValue?: number;
                    roundingPercentage?: number;
                    showValueFirst?: boolean;
                    usePercentageParens?: boolean;
                    useValueParens?: boolean;
                    customFormat?:
                        | null
                        | ((
                              params: VueUiTooltipParams<
                                  VueUiDonutDatapoint,
                                  VueUiDonutSeriesItem[],
                                  VueUiDonutConfig
                              >,
                          ) => string);
                };
            };
        };
        userOptions?: ChartUserOptions<
            VueUiDonutDatasetItem[] | null,
            VueUiDonutConfig
        >;
        translations?: {
            total?: string;
            average?: string;
        };
        table?: {
            show?: boolean;
            useDialog?: boolean;
            responsiveBreakpoint?: number;
            columnNames?: {
                series?: string;
                value?: string;
                percentage?: string;
            };
            th?: ChartTableCell;
            td?: ChartTableCell & {
                roundingValue?: number;
                roundingPercentage?: number;
            };
        };
    };

    export type VueUiDonutDatasetItem = {
        [key: string]: unknown;
        name: string;
        color?: string;
        values: number[];
        comment?: string;
    };

    export type VueUiDonutDatapoint = {
        [key: string]: unknown;
        absoluteValues: number[];
        arcSlice: string;
        comment?: string;
        center: {
            startX: number;
            startY: number;
            endX: number;
            endY: number;
            path: string;
        };
        color: string;
        cx: number;
        cy: number;
        endX: number;
        endY: number;
        name: string;
        path: string;
        proportion: number;
        ratio: number;
        seriesIndex: number;
        startX: number;
        startY: number;
        value: number;
        patternIndex: number;
        separator: {
            x: number;
            y: number;
        };
        firstSeparator: {
            x: number;
            y: number;
        };
    };

    export type VueUiDonutSeriesItem = VueUiDonutDatasetItem & {
        absoluteValues: number[];
    };

    export type VueUiDonutExpose = {
        getData(): Promise<
            Array<{ name: string; color: string; value: number | null }>
        >;
        getImage(options?: { scale?: number }): GetImagePromise;
        generateCsv(): void;
        generateImage(): void;
        generatePdf(): void;
        generateSvg(): void;
        toggleAnnotator(): void;
        toggleFullscreen(): void;
        toggleLabels(): void;
        toggleTable(): void;
        toggleTooltip(): void;
        autoSize(): void;
        showSeries(name: string): void;
        hideSeries(name: string): void;
    };

    export type VueUiDonutProps = {
        config?: VueUiDonutConfig;
        dataset: VueUiDonutDatasetItem[];
    };

    export type VueUiDonutLegendItem = {
        [key: string]: unknown;
        color: string;
        display: string;
        isSegregated: boolean;
        name: string;
        oapcity: number;
        patternIndex: number;
        proportion: number;
        segregate: () => void;
        shape: Shape;
        value: number;
    };

    export type VueUiDonutLegendSlotProps = {
        legend: VueUiDonutLegendItem[];
    };
    export type VueUiDonutTooltipSlotProps = {
        datapoint: VueUiDonutDatapoint;
        seriesIndex: number;
    };
    export type VueUiDonutDataLabelSlotProps = {
        datapoint: VueUiDonutDatapoint;
        flexAlign: string;
        isBlur: boolean;
        isSafari: boolean;
        isVisible: boolean;
        percentage: string;
        ref_for: boolean;
        textAlign: 'left' | 'center' | 'right';
    };
    export type VueUiDonutPlotCommentSlotProps = {
        plot: VueUiDonutDatapoint;
    };
    export type VueUiDonutSvgSlotProps = {
        svg: {
            height: number;
            width: number;
            datapoints: VueUiDonutDatapoint[];
            isPrintingImg: boolean;
            isPrintingSvg: boolean;
        };
    };
    export type VueUiDonutFormattedDatasetItem = Omit<
        VueUiDonutDatasetItem,
        'values'
    > & {
        color: string;
        value: number | null;
        absoluteValues: Array<number | null>;
        comment: string;
        patternIndex: number;
        seriesIndex: number;
        pattern: string;
    };
    export type VueUiDonutHollowSlotProps = {
        total: number;
        average: number;
        width: number;
        height: number;
        dataset: VueUiDonutFormattedDatasetItem[];
    };

    export type VueUiDonutEmitSelectLegend = Array<{
        color: string;
        name: string;
        value: number;
    }>;
    export type VueUiDonutEmitSelectDatapoint = {
        index: number;
        datapoint: VueUiDonutDatapoint;
    };
    export type VueUiDonutEmitCopyAlt = {
        config: VueUiDonutConfig;
        dataset: VueUiDonutFormattedDatasetItem[];
    };

    export type VueUiDonutEmits = {
        selectLegend: (payload: VueUiDonutEmitSelectLegend) => void;
        selectDatapoint: (payload: VueUiDonutEmitSelectDatapoint) => void;
        copyAlt: (payload: VueUiDonutEmitCopyAlt) => void;
    };

    const VueUiDonutBase: DefineComponent<
        VueUiDonutProps,
        {},
        {},
        {},
        {},
        {},
        {},
        VueUiDonutEmits
    >;

    export const VueUiDonut: typeof VueUiDonutBase & {
        new (): VueUiDonutExpose & {
            $slots: CommonAnnotatorSlots & {
                ['custom-menu-before']?: () => VNodeChild;
                ['custom-menu-after']?: () => VNodeChild;
                legend?: (props: VueUiDonutLegendSlotProps) => VNodeChild;
                ['tooltip-before']?: (
                    props: VueUiDonutTooltipSlotProps,
                ) => VNodeChild;
                tooltip?: (props: VueUiDonutTooltipSlotProps) => VNodeChild;
                ['tooltip-after']?: (
                    props: VueUiDonutTooltipSlotProps,
                ) => VNodeChild;
                dataLabel?: (props: VueUiDonutDataLabelSlotProps) => VNodeChild;
                ['plot-comment']?: (
                    props: VueUiDonutPlotCommentSlotProps,
                ) => VNodeChild;
                ['chart-background']?: () => VNodeChild;
                svg?: (props: VueUiDonutSvgSlotProps) => VNodeChild;
                ['svg-underlayer']?: (
                    props: VueUiDonutSvgSlotProps,
                ) => VNodeChild;
                hint?: (
                    props: VueUiKeyboardNavigationHintSlotProps,
                ) => VNodeChild;
                watermark?: (props: VueUiWatermarkSlotProps) => VNodeChild;
                source?: () => VNodeChild;
                skeleton?: () => VNodeChild;
                pattern?: (props: VueUiPatternSlotProps) => VNodeChild;
                hollow?: (props: VueUiDonutHollowSlotProps) => VNodeChild;
                menuIcon?: (props: VueUiMenuIconSlotProps) => VNodeChild;
                optionTooltip?: () => VNodeChild;
                optionPdf?: () => VNodeChild;
                optionCsv?: () => VNodeChild;
                optionImg?: () => VNodeChild;
                optionSvg?: () => VNodeChild;
                optionTable?: () => VNodeChild;
                optionLabels?: () => VNodeChild;
                optionFullscreen?: (
                    props: VueUiOptionFullscreenSlotProps,
                ) => VNodeChild;
                optionAltCopy?: () => VNodeChild;
                optionAnnotator?: (
                    props: VueUiOptionAnnotatorSlotProps,
                ) => VNodeChild;
            };
        };
    };

    export type VueUiNestedDonutsDatasetItem = {
        name: string;
        series: VueUiDonutDatasetItem[];
    };

    export type VueUiNestedDonutsConfig = {
        devHints?: DevHints;
        skeletonConfig?: VueUiBuiltInSkeletonConfig<VueUiNestedDonutsConfig> | null;
        skeletonDataset?: VueUiBuiltInSkeletonDataset<
            VueUiNestedDonutsDatasetItem[]
        > | null;
        debug?: boolean; // v3
        loading?: boolean; // v3
        responsive?: boolean;
        theme?: Theme;
        customPalette?: string[];
        useCssAnimation?: boolean;
        a11y?: A11YConfig;
        events?: {
            datapointEnter?: VueUiDonutEvent;
            datapointLeave?: VueUiDonutEvent;
            datapointClick?: VueUiDonutEvent;
        };
        serieToggleAnimation?: {
            show?: boolean;
            durationMs?: number;
        };
        startAnimation?: {
            show?: boolean;
            durationMs?: number;
            staggerMs?: number;
        };
        useBlurOnHover?: boolean;
        userOptions?: ChartUserOptions<
            VueUiNestedDonutsSeriesItem[],
            VueUiNestedDonutsConfig
        >;
        style?: {
            fontFamily?: string;
            chart?: {
                useGradient?: boolean;
                gradientIntensity?: number;
                backgroundColor?: string;
                color?: string;
                padding?: ChartPadding;
                width?: number;
                height?: number;
                layout?: {
                    labels?: {
                        dataLabels?: {
                            showValueFirst?: boolean;
                            usePercentageParens?: boolean;
                            useValueParens?: boolean;
                            boldPercentage?: boolean;
                            boldValue?: boolean;
                            color?: string;
                            fontSize?: number;
                            hideUnderValue?: number;
                            offsetX?: number;
                            offsetY?: number;
                            prefix?: string;
                            roundingPercentage?: number;
                            roundingValue?: number;
                            show?: boolean;
                            showPercentage?: boolean;
                            showValue?: boolean;
                            suffix?: string;
                            useSerieColor?: boolean;
                            showDonutName?: boolean;
                            boldDonutName?: boolean;
                            curvedDonutName?: boolean;
                            donutNameAbbreviation?: boolean;
                            donutNameOffsetY?: number;
                            donutNameMaxAbbreviationSize?: number;
                            formatter?: Formatter;
                        };
                    };
                    donut?: {
                        radiusRatio?: number;
                        strokeWidth?: number;
                        borderWidth?: number;
                        spacingRatio?: number;
                        useShadow?: boolean;
                        shadowColor?: string;
                        emptyFill?: string;
                        selectedColor?: string;
                        borderColorAuto?: boolean;
                        borderColor?: string;
                    };
                };
                legend?: ChartBaseLegend & {
                    backgroundColor?: string;
                    roundingValue?: number;
                    roundingPercentage?: number;
                    showValue?: boolean;
                    showPercentage?: boolean;
                    position?: 'bottom' | 'bottom';
                    showValueFirst?: boolean;
                    usePercentageParens?: boolean;
                    useValueParens?: boolean;
                };
                title?: ChartTitle;
                tooltip?: ChartTooltip & {
                    showAllItemsAtIndex?: boolean;
                    showValue?: boolean;
                    showPercentage?: boolean;
                    roundingValue?: number;
                    roundingPercentage?: number;
                    showValueFirst?: boolean;
                    usePercentageParens?: boolean;
                    useValueParens?: boolean;
                    customFormat?:
                        | null
                        | ((
                              params: VueUiTooltipParams<
                                  VueUiNestedDonutsDatapoint,
                                  VueUiNestedDonutsSeriesItem[],
                                  VueUiNestedDonutsConfig
                              >,
                          ) => string);
                };
            };
        };
        table?: {
            show?: boolean;
            useDialog?: boolean;
            responsiveBreakpoint?: number;
            columnNames?: {
                series?: string;
                value?: string;
                percentage?: string;
            };
            th?: ChartTableCell;
            td?: ChartTableCell & {
                roundingValue?: number;
                roundingPercentage?: number;
            };
        };
    };

    export type VueUiNestedDonutsSeriesItem = {
        datasetIndex: number;
        id: string;
        name: string;
        total: number;
        donut?: VueUiNestedDonutsDatapoint[];
        series: Array<{
            absoluteValues: number[];
            arcOf: string;
            arcOfId: string;
            color: string;
            datasetIndex: number;
            id: string;
            name: string;
            proportion: number;
            seriesIndex: number;
            value: number;
        }>;
    };

    export type VueUiNestedDonutsDatapoint = {
        [key: string]: unknown;
        absoluteValues: number[];
        arcOf: string;
        arcOfId: string;
        arcSlice: string;
        center: {
            startX: number;
            startY: number;
            path: string;
            endX: number;
            endY: number;
        };
        color: string;
        cx: number;
        cy: number;
        datasetIndex: number;
        endX: number;
        endY: number;
        id: string;
        name: string;
        path: string;
        proportion: number;
        ratio: number;
        seriesIndex: number;
        startX: number;
        startY: number;
        value: number;
    };

    export type VueUiNestedDonutsFormattedSeries = {
        datasetIndex: number;
        id: string;
        name: string;
        series: Array<{
            absoluteValues: number[];
            arcOf: string;
            arcOfId: string;
            color: string;
            datasetIndex: number;
            id: string;
            name: string;
            seriesIndex: number;
            value: 0;
        }>;
        total: number;
    };

    export type VueUiNestedDonutsExpose = {
        getData(): Promise<VueUiNestedDonutsFormattedSeries[]>;
        getImage(options?: { scale?: number }): GetImagePromise;
        generateCsv(): void;
        generateImage(): void;
        generatePdf(): void;
        generateSvg(): void;
        toggleAnnotator(): void;
        toggleFullscreen(): void;
        toggleLabels(): void;
        toggleTable(): void;
        toggleTooltip(): void;
        autoSize(): void;
        showSeries(name: string): void;
        hideSeries(name: string): void;
    };

    export type VueUiNestedDonutsSvgSlotProps = {
        svg: {
            height: number;
            isPrintingImg: boolean;
            isPrintingSvg: boolean;
            width: number;
        };
    };

    export type VueUiNestedDonutsTooltipSlotProps = {
        config: VueUiNestedDonutsConfig;
        datapoint: VueUiNestedDonutsDatapoint;
        series: VueUiNestedDonutsSeriesItem[];
        seriesIndex: number;
    };

    export type VueUiNestedDonutsLegendItem = {
        [key: string]: unknown;
        arcOf: string;
        color: string;
        datasetIndex: number;
        display: string;
        id: string;
        isSegregated: boolean;
        name: string;
        opacity: number;
        segregate: () => void;
        seriesIndex: number;
        shape: Shape;
        svgDisplay: string;
        total: number;
        value: number;
    };

    export type VueUiNestedDonutsLegendSlotProps = {
        legend: VueUiNestedDonutsLegendItem[][];
    };

    export type VueUiNestedDonutsProps = {
        config?: VueUiNestedDonutsConfig;
        dataset: VueUiNestedDonutsDatasetItem[];
    };

    export type VueUiNestedDonutsEmitSelectLegend =
        VueUiNestedDonutsFormattedSeries[];

    export type VueUiNestedDonutsEmitSelectDatapoint = {
        datapoint: VueUiNestedDonutsDatapoint;
        index: number;
    };

    export type VueUiNestedDonutsEmitCopyAlt =
        VueUiNestedDonutsFormattedSeries[];

    export type VueUiNestedDonutsEmits = {
        selectLegend: (payload: VueUiNestedDonutsEmitSelectLegend) => void;
        selectDatapoint: (
            payload: VueUiNestedDonutsEmitSelectDatapoint,
        ) => void;
        copyAlt: (payload: VueUiNestedDonutsEmitCopyAlt) => void;
    };

    const VueUiNestedDonutsBase: DefineComponent<
        VueUiNestedDonutsProps,
        {},
        {},
        {},
        {},
        {},
        {},
        VueUiNestedDonutsEmits
    >;

    export const VueUiNestedDonuts: typeof VueUiNestedDonutsBase & {
        new (): VueUiNestedDonutsExpose & {
            $slots: CommonAnnotatorSlots & {
                ['custom-menu-before']?: () => VNodeChild;
                ['custom-menu-after']?: () => VNodeChild;
                menuIcon?: (props: VueUiMenuIconSlotProps) => VNodeChild;
                optionTooltip?: () => VNodeChild;
                optionPdf?: () => VNodeChild;
                optionCsv?: () => VNodeChild;
                optionImg?: () => VNodeChild;
                optionSvg?: () => VNodeChild;
                optionTable?: () => VNodeChild;
                optionLabels?: () => VNodeChild;
                optionFullscreen?: (
                    props: VueUiOptionFullscreenSlotProps,
                ) => VNodeChild;
                optionAltCopy?: () => VNodeChild;
                optionAnnotator?: (
                    props: VueUiOptionAnnotatorSlotProps,
                ) => VNodeChild;
                ['chart-background']?: () => VNodeChild;
                svg?: (props: VueUiNestedDonutsSvgSlotProps) => VNodeChild;
                'svg-underlayer'?: (
                    props: VueUiNestedDonutsSvgSlotProps,
                ) => VNodeChild;
                hint?: (
                    props: VueUiKeyboardNavigationHintSlotProps,
                ) => VNodeChild;
                watermark?: (props: VueUiWatermarkSlotProps) => VNodeChild;
                ['tooltip-before']?: (
                    props: VueUiNestedDonutsTooltipSlotProps,
                ) => VNodeChild;
                tooltip?: (
                    props: VueUiNestedDonutsTooltipSlotProps,
                ) => VNodeChild;
                ['tooltip-after']?: (
                    props: VueUiNestedDonutsTooltipSlotProps,
                ) => VNodeChild;
                legend?: (
                    props: VueUiNestedDonutsLegendSlotProps,
                ) => VNodeChild;
                source?: () => VNodeChild;
                skeleton?: () => VNodeChild;
            };
        };
    };

    export type VueUiWaffleConfig = {
        devHints?: DevHints;
        skeletonConfig?: VueUiBuiltInSkeletonConfig<VueUiWaffleConfig> | null;
        skeletonDataset?: VueUiBuiltInSkeletonDataset<
            VueUiWaffleDatasetItem[]
        > | null;
        debug?: boolean;
        loading?: boolean;
        responsive?: boolean;
        a11y?: A11YConfig;
        events?: {
            // v3
            datapointEnter?: VueUiWaffleEvent; // v3
            datapointLeave?: VueUiWaffleEvent; // v3
            datapointClick?: VueUiWaffleEvent; // v3
        };
        theme?: Theme;
        customPalette?: string[];
        useBlurOnHover?: boolean;
        useCustomCells?: boolean;
        useAnimation?: boolean;
        transitions?: ChartTransitions;
        style?: {
            fontFamily?: string;
            chart?: {
                backgroundColor?: string;
                color?: string;
                layout?: {
                    labels?: {
                        dataLabels?: {
                            prefix?: string;
                            suffix?: string;
                            formatter?: Formatter;
                            showValueFirst?: boolean;
                            usePercentageParens?: boolean;
                            useValueParens?: boolean;
                        };
                        captions?: {
                            show?: boolean;
                            showSerieName?: boolean;
                            serieNameAbbreviation?: boolean;
                            serieNameMaxAbbreviationSize?: number;
                            fontSize?: number;
                            showValue?: boolean;
                            showPercentage?: boolean;
                            roundingValue?: number;
                            roundingPercentage?: number;
                            offsetX?: number;
                            offsetY?: number;
                        };
                    };
                    grid?: {
                        size?: number;
                        spaceBetween?: number;
                        vertical?: boolean;
                    };
                    rect?: {
                        rounded?: boolean;
                        rounding?: number;
                        stroke?: string;
                        strokeWidth?: number;
                        useGradient?: boolean;
                        gradientIntensity?: number;
                        merged?: boolean;
                        selection?: {
                            unselectedOpacity?: number;
                            wrap?: {
                                show?: boolean;
                                stroke?: string;
                                strokeWidth?: number;
                                strokeLinejoin?: 'bevel' | 'miter' | 'round';
                            };
                        };
                    };
                };
                title?: ChartTitle;
                tooltip?: ChartTooltip & {
                    showValue?: boolean;
                    showPercentage?: boolean;
                    roundingValue?: number;
                    roundingPercentage?: number;
                    showValueFirst?: boolean;
                    usePercentageParens?: boolean;
                    useValueParens?: boolean;
                    customFormat?:
                        | null
                        | ((
                              params: VueUiTooltipParams<
                                  VueUiWaffleDatapoint,
                                  VueUiWaffleSerieItem[],
                                  VueUiWaffleConfig
                              >,
                          ) => string);
                };
                legend?: ChartBaseLegend & {
                    backgroundColor?: string;
                    roundingValue?: number;
                    roundingPercentage?: number;
                    showValue?: boolean;
                    showPercentage?: boolean;
                    position?: 'bottom' | 'top';
                    showValueFirst?: boolean;
                    usePercentageParens?: boolean;
                    useValueParens?: boolean;
                };
            };
        };
        userOptions?: ChartUserOptions<
            VueUiWaffleDatapoint[],
            VueUiWaffleConfig
        >;
        table?: {
            show?: boolean;
            useDialog?: boolean;
            responsiveBreakpoint?: number;
            columnNames?: {
                series?: string;
                value?: string;
                percentage?: string;
            };
            th?: ChartTableCell;
            td?: ChartTableCell & {
                roundingValue?: number;
                roundingPercentage?: number;
            };
        };
    };

    export type VueUiWaffleDatapoint = {
        absoluteIndex: number;
        absoluteValues: number[];
        color: string;
        name: string;
        proportion: number;
        rects: number[];
        serieIndex: number;
        start: number;
        uid: string;
        value: number;
    };

    export type VueUiWaffleSerieItem = {
        absoluteIndex: number;
        color: string;
        name: string;
        shape: Shape | null;
        uid: string;
        values: number[];
    };

    export type VueUiWaffleDatasetItem = {
        name: string;
        color?: string;
        values: number[];
    };

    export type VueUiWaffleExpose = {
        getData(): Promise<
            Array<{
                name: string;
                color: string;
                value: number;
                proportion: number;
            }>
        >;
        getImage(options?: { scale?: number }): GetImagePromise;
        generatePdf(): void;
        generateCsv(): void;
        generateImage(): void;
        generateSvg(): void;
        toggleAnnotator(): void;
        toggleFullscreen(): void;
        toggleTable(): void;
        toggleTooltip(): void;
        showSeries(name: string): void;
        hideSeries(name: string): void;
    };

    export type VueUiWaffleCellSlotProps = {
        cell: {
            absoluteIndex: number;
            absoluteStartIndex: number;
            absoluteValues: number[];
            color: string;
            height: number;
            isAbsoluteFirst: boolean;
            isFirst: boolean;
            isLongEnough: boolean;
            isStartOfLine: boolean;
            name: string;
            position: number;
            proportion: number;
            rects: number[];
            serieId: string;
            serieIndex: number;
            start: number;
            uid: string;
            value: number;
            width: number;
            x: number;
            y: number;
        };
        isSelected: boolean;
    };

    export type VueUiWaffleSvgSlotProps = {
        svg: {
            height: number;
            isPrintingImg: boolean;
            isPrintingSvg: boolean;
            width: number;
        };
    };

    export type VueUiWaffleLegendItem = {
        color: string;
        display: string;
        isSegregated: boolean;
        name: string;
        opacity: number;
        proportion: number;
        segregate: () => void;
        shape: Shape;
        uid: string;
        value: number;
    };

    export type VueUiWaffleLegendSlotProps = {
        legend: VueUiWaffleLegendItem[];
    };

    export type VueUiWaffleTooltipSlotProps = {
        config: VueUiWaffleConfig;
        datapoint: VueUiWaffleCellSlotProps['cell'];
        series: VueUiWaffleSerieItem[];
        seriesIndex: number;
    };

    export type VueUiWaffleProps = {
        config?: VueUiWaffleConfig;
        dataset: VueUiWaffleDatasetItem[];
    };

    export type VueUiWaffleEmitSelectLegend = Array<{
        color: string;
        name: string;
        proportion: number;
        value: number;
    }>;

    export type VueUiWaffleEmitCopyAlt = {
        config: VueUiWaffleConfig;
        dataset: VueUiWaffleDatapoint[];
    };

    export type VueUiWaffleEmits = {
        selectLegend: (payload: VueUiWaffleEmitSelectLegend) => void;
        copyAlt: (payload: VueUiWaffleEmitCopyAlt) => void;
    };

    const VueUiWaffleBase: DefineComponent<
        VueUiWaffleProps,
        {},
        {},
        {},
        {},
        {},
        {},
        VueUiWaffleEmits
    >;

    export const VueUiWaffle: typeof VueUiWaffleBase & {
        new (): VueUiWaffleExpose & {
            $slots: CommonAnnotatorSlots & {
                ['custom-menu-before']?: () => VNodeChild;
                ['custom-menu-after']?: () => VNodeChild;
                menuIcon?: (props: VueUiMenuIconSlotProps) => VNodeChild;
                optionTooltip?: () => VNodeChild;
                optionPdf?: () => VNodeChild;
                optionCsv?: () => VNodeChild;
                optionImg?: () => VNodeChild;
                optionSvg?: () => VNodeChild;
                optionTable?: () => VNodeChild;
                optionFullscreen?: (
                    props: VueUiOptionFullscreenSlotProps,
                ) => VNodeChild;
                optionAltCopy?: () => VNodeChild;
                optionAnnotator?: (
                    props: VueUiOptionAnnotatorSlotProps,
                ) => VNodeChild;
                cell?: (props: VueUiWaffleCellSlotProps) => VNodeChild;
                cellSvg?: (props: VueUiWaffleCellSlotProps) => VNodeChild;
                svg?: (props: VueUiWaffleSvgSlotProps) => VNodeChild;
                'svg-underlayer'?: (
                    props: VueUiWaffleSvgSlotProps,
                ) => VNodeChild;
                hint?: (
                    props: VueUiKeyboardNavigationHintSlotProps,
                ) => VNodeChild;
                watermark?: (props: VueUiWatermarkSlotProps) => VNodeChild;
                source?: () => VNodeChild;
                skeleton?: () => VNodeChild;
                legend?: (props: VueUiWaffleLegendSlotProps) => VNodeChild;
                ['tooltip-before']?: (
                    props: VueUiWaffleTooltipSlotProps,
                ) => VNodeChild;
                tooltip?: (props: VueUiWaffleTooltipSlotProps) => VNodeChild;
                ['tooltip-after']?: (
                    props: VueUiWaffleTooltipSlotProps,
                ) => VNodeChild;
            };
        };
    };

    export type VueUiRadarConfig = {
        devHints?: DevHints;
        skeletonConfig?: VueUiBuiltInSkeletonConfig<VueUiRadarConfig> | null;
        skeletonDataset?: VueUiBuiltInSkeletonDataset<VueUiRadarDataset> | null;
        debug?: boolean; // v3
        loading?: boolean; // v3
        responsive?: boolean;
        a11y?: A11YConfig;
        events?: {
            datapointEnter?: VueUiRadarEvent; // v3
            datapointLeave?: VueUiRadarEvent; // v3
            datapointClick?: VueUiRadarEvent; // v3
        };
        theme?: Theme;
        customPalette?: string[];
        useCssAnimation?: boolean;
        style?: {
            fontFamily?: string;
            chart?: {
                backgroundColor?: string;
                color?: string;
                layout?: {
                    scaleToAxisMax?: boolean;
                    targetReference?: {
                        show?: boolean;
                        stroke?: string;
                        strokeWidth?: number;
                        strokeDasharray?: number;
                        showInLegend?: boolean;
                        legendLabel?: string;
                    };
                    plots?: {
                        show?: boolean;
                        radius?: number;
                    };
                    outerPolygon?: {
                        stroke?: string;
                        strokeWidth?: number;
                    };
                    dataPolygon?: {
                        strokeWidth?: number;
                        transparent?: boolean;
                        opacity?: number;
                        useGradient?: boolean;
                    };
                    grid?: {
                        show?: boolean;
                        rotation?: number;
                        stroke?: string;
                        strokeWidth?: number;
                        graduations?: number;
                    };
                    labels?: {
                        dataLabels?: {
                            show?: boolean;
                            fontSize?: number;
                            color?: string;
                            offset?: number;
                        };
                    };
                };
                title?: ChartTitle;
                tooltip?: ChartTooltip & {
                    showValue?: boolean;
                    showPercentage?: boolean;
                    roundingValue?: number;
                    roundingPercentage?: number;
                    animation?: {
                        show?: boolean;
                        animationFrames?: number;
                    };
                    customFormat?:
                        | null
                        | ((
                              params: VueUiTooltipParams<
                                  VueUiRadarDatapoint,
                                  VueUiRadarSeries,
                                  VueUiRadarConfig
                              >,
                          ) => string);
                };
                legend?: ChartBaseLegend & {
                    backgroundColor?: string;
                    roundingPercentage?: number;
                    position?: 'bottom' | 'top';
                };
            };
        };
        table?: {
            show?: boolean;
            useDialog?: boolean;
            responsiveBreakpoint?: number;
            th?: ChartTableCell;
            td?: ChartTableCell & {
                roundingValue?: number;
                roundingPercentage?: number;
            };
        };
        userOptions?: ChartUserOptions<VueUiRadarDatapoint[], VueUiRadarConfig>;
        translations?: {
            target?: string;
            value?: string;
            datapoint?: string;
        };
    };

    export type VueUiRadarDatapoint = {
        [key: string]: unknown;
        absoluteIndex: number;
        color: string;
        formatter: Formatter;
        labelAnchor: 'start' | 'middle' | 'end';
        labelX: number;
        labelY: number;
        name: string;
        plots: Array<{ x: number; y: number }>;
        serieId: string;
        target: number;
        values: number[];
        x: number;
        y: number;
    };

    export type VueUiRadarCategory = {
        categoryId: string;
        color: string;
        name: string;
        prefix?: string;
        suffix?: string;
    };

    export type VueUiRadarDatapointItem = {
        color: string;
        name: string;
        serieId: string;
        target?: number;
        values: number[];
    };

    export type VueUiRadarSeries = {
        categories: VueUiRadarCategory[];
        datapoints: VueUiRadarDatapointItem[];
        radar: VueUiRadarDatapoint[];
    };

    export type VueUiRadarDatasetCategoryItem = {
        name: string;
        color?: string;
        prefix?: string;
        suffix?: string;
    };

    export type VueUiRadarDatasetSerieItem = {
        name: string;
        values: number[];
        color?: string;
        target?: number;
        formatter?: Formatter;
    };

    export type VueUiRadarDataset = {
        categories: VueUiRadarDatasetCategoryItem[];
        series: VueUiRadarDatasetSerieItem[];
    };

    export type VueUiRadarExpose = {
        getData(): Promise<{
            name: string;
            color: string;
            proportion: number;
        }>;
        getImage(options?: { scale?: number }): GetImagePromise;
        generatePdf(): void;
        generateCsv(): void;
        generateImage(): void;
        toggleTable(): void;
        generateSvg(): void;
        toggleAnnotator(): void;
        toggleTooltip(): void;
        toggleFullscreen(): void;
        showSeries(name: string): void;
        hideSeries(name: string): void;
    };

    export type VueUiRadarSvgSlotProps = {
        svg: {
            height: number;
            isPrintingImg: boolean;
            isPrintingSvg: boolean;
            outerPolygon: {
                coordinates: Array<{ x: number; y: number }>;
                path: string;
            };
            width: number;
        };
    };

    export type VueUiRadarLegendItem = {
        absoluteIndex: number;
        categoryId: string;
        color: string;
        display: string;
        isSegregated: boolean;
        name: string;
        opacity: number;
        prefix: string;
        segregate: () => void;
        shape: Shape;
        suffix: string;
        totalProportion: number;
    };

    export type VueUiRadarLegendSlotProps = {
        legend: VueUiRadarLegendItem[];
    };

    export type VueUiRadarTooltipSlotProps = {
        config: VueUiRadarConfig;
        datapoint: VueUiRadarDatapoint;
        series: VueUiRadarSeries;
        seriesIndex: number;
    };

    export type VueUiRadarProps = {
        config?: VueUiRadarConfig;
        dataset: VueUiRadarDataset;
    };

    export type VueUiRadarEmitSelectLegend = Array<{
        color: string;
        name: string;
        proportion: number;
    }>;

    export type VueUiRadarEmitCopyAlt = {
        config: VueUiRadarConfig;
        dataset: VueUiRadarDatapoint[];
    };

    export type VueUiRadarEmits = {
        selectLegend: (payload: VueUiRadarEmitSelectLegend) => void;
        copyAlt: (payload: VueUiRadarEmitCopyAlt) => void;
    };

    const VueUiRadarBase: DefineComponent<
        VueUiRadarProps,
        {},
        {},
        {},
        {},
        {},
        {},
        VueUiRadarEmits
    >;

    export const VueUiRadar: typeof VueUiRadarBase & {
        new (): VueUiRadarExpose & {
            $slots: CommonAnnotatorSlots & {
                ['custom-menu-before']?: () => VNodeChild;
                ['custom-menu-after']?: () => VNodeChild;
                menuIcon?: (props: VueUiMenuIconSlotProps) => VNodeChild;
                optionTooltip?: () => VNodeChild;
                optionPdf?: () => VNodeChild;
                optionCsv?: () => VNodeChild;
                optionImg?: () => VNodeChild;
                optionSvg?: () => VNodeChild;
                optionTable?: () => VNodeChild;
                optionFullscreen?: (
                    props: VueUiOptionFullscreenSlotProps,
                ) => VNodeChild;
                optionAltCopy?: () => VNodeChild;
                optionAnnotator?: (
                    props: VueUiOptionAnnotatorSlotProps,
                ) => VNodeChild;
                ['chart-background']?: () => VNodeChild;
                svg?: (props: VueUiRadarSvgSlotProps) => VNodeChild;
                'svg-underlayer'?: (
                    props: VueUiRadarSvgSlotProps,
                ) => VNodeChild;
                hint?: (
                    props: VueUiKeyboardNavigationHintSlotProps,
                ) => VNodeChild;
                watermark?: (props: VueUiWatermarkSlotProps) => VNodeChild;
                source?: () => VNodeChild;
                skeleton?: () => VNodeChild;
                legend?: (props: VueUiRadarLegendSlotProps) => VNodeChild;
                ['tooltip-before']?: (
                    props: VueUiRadarTooltipSlotProps,
                ) => VNodeChild;
                tooltip?: (props: VueUiRadarTooltipSlotProps) => VNodeChild;
                ['tooltip-after']?: (
                    props: VueUiRadarTooltipSlotProps,
                ) => VNodeChild;
            };
        };
    };

    export type VueUiQuadrantDatasetSerieItem = {
        name: string;
        x: number;
        y: number;
    };

    export type VueUiQuadrantSide = {
        items: Array<{
            category: string;
            itemName: string;
            x: number;
            y: number;
        }>;
        quadrantSide: string;
        sideName: string;
    };

    export type VueUiQuadrantDatasetItem = {
        [key: string]: any;
        name: string;
        shape?: Shape;
        color?: string;
        series: VueUiQuadrantDatasetSerieItem[];
    };

    export type VueUiQuadrantPlot = {
        category: string;
        itemName: string;
        quadrantSide: string;
        shape: Shape;
        sideName: string;
        x: number;
        y: number;
    };

    export type VueUiQuadrantSideConfig = {
        text?: string;
        color?: string;
        fontSize?: number;
        bold?: boolean;
    };

    export type VueUiQuadrantConfig = {
        devHints?: DevHints;
        skeletonDataset?: VueUiBuiltInSkeletonDataset<
            VueUiQuadrantDatasetItem[]
        > | null;
        skeletonConfig?: VueUiBuiltInSkeletonConfig<VueUiQuadrantConfig> | null;
        debug?: boolean; // v3
        loading?: boolean; // v3
        responsive?: boolean;
        a11y?: A11YConfig;
        events?: {
            // v3
            datapointEnter?: VueUiQuadrantEvent; // v3
            datapointLeave?: VueUiQuadrantEvent; // v3
            datapointClick?: VueUiQuadrantEvent; // v3
        };
        theme?: Theme;
        useCssAnimation?: boolean;
        zoomAnimationFrames?: number;
        zoomEnabled?: boolean;
        customPalette?: string[];
        downsample?: {
            threshold?: number;
        };
        style?: {
            fontFamily?: string;
            chart?: {
                height?: number;
                width?: number;
                backgroundColor?: string;
                color?: string;
                layout?: {
                    labels?: {
                        quadrantLabels?: {
                            show?: boolean;
                            tl?: VueUiQuadrantSideConfig;
                            tr?: VueUiQuadrantSideConfig;
                            br?: VueUiQuadrantSideConfig;
                            bl?: VueUiQuadrantSideConfig;
                        };
                        plotLabels?: {
                            showAsTag?: boolean;
                            show?: boolean;
                            fontSize?: number;
                            color?: string;
                            offsetY?: number;
                            rounding?: number;
                            x?: {
                                formatter?: Formatter;
                            };
                            y?: {
                                formatter?: Formatter;
                            };
                        };
                        axisLabels?: {
                            show?: boolean;
                            fontSize?: number;
                            color?: {
                                positive?: string;
                                negative?: string;
                            };
                        };
                    };
                    grid?: {
                        stroke?: string;
                        strokeWidth?: number;
                        showArrows?: boolean;
                        graduations?: {
                            stroke?: string;
                            strokeWidth?: number;
                            show?: boolean;
                            steps?: number;
                            fill?: boolean;
                            color?: string;
                            roundingForce?: number;
                        };
                        xAxis?: {
                            min?: number;
                            max?: number;
                            auto?: boolean;
                            name?: string;
                            show?: boolean;
                        };
                        yAxis?: {
                            min?: number;
                            max?: number;
                            auto?: boolean;
                            name?: string;
                            show?: boolean;
                        };
                    };
                    plots?: {
                        radius?: number;
                        outline?: boolean;
                        outlineColor?: string;
                        outlineWidth?: number;
                    };
                    areas?: {
                        show?: boolean;
                        opacity?: number;
                        useGradient?: boolean;
                    };
                };
                title?: ChartTitle;
                tooltip?: ChartTooltip & {
                    roundingValue?: number;
                    customFormat?:
                        | null
                        | ((
                              params: VueUiTooltipParams<
                                  VueUiQuadrantDatapoint,
                                  VueUiQuadrantSerie[],
                                  VueUiQuadrantConfig
                              >,
                          ) => string);
                    showShape?: boolean;
                };
                legend?: ChartBaseLegend & {
                    backgroundColor?: string;
                    position?: 'bottom' | 'top';
                };
            };
        };
        table?: {
            show?: boolean;
            useDialog?: boolean;
            responsiveBreakpoint?: number;
            th?: ChartTableCell;
            td?: ChartTableCell & {
                roundingValue?: number;
            };
        };
        userOptions?: ChartUserOptions<
            Array<VueUiQuadrantDatasetItem & { id: string }>,
            VueUiQuadrantConfig
        >;
        translations?: {
            category?: string;
            item?: string;
            side?: string;
        };
    };

    export type VueUiQuadrantDatapoint = {
        [key: string]: any;
        categoryName: string;
        color: string;
        name: string;
        quadrantSide: string;
        shape: Shape;
        uid: string;
        x: number;
        xValue: number;
        y: number;
        yValue: number;
        category: VueUiQuadrantDatasetItem;
    };

    export type VueUiQuadrantSerie = {
        color: string;
        id: string;
        name: string;
        series: VueUiQuadrantDatapoint[];
        shape: Shape;
    };

    export type VueUiQuadrantFormattedSeries = {
        color: string;
        name: string;
        shape: string;
        series: Array<{
            name: string;
            x: number;
            y: number;
            quadrantSide: string;
            sideName: string;
        }>;
    };

    export type VueUiQuadrantExpose = {
        getData(): Promise<Array<VueUiQuadrantFormattedSeries>>;
        getImage(options?: { scale?: number }): GetImagePromise;
        generatePdf(): void;
        generateCsv(): void;
        generateImage(): void;
        generateSvg(): void;
        toggleTable(): void;
        toggleLabels(): void;
        toggleTooltip(): void;
        toggleAnnotator(): void;
        toggleFullscreen(): void;
        showSeries(name: string): void;
        hideSeries(name: string): void;
    };

    export type VueUiQuadrantDatapointSlotProps = {
        datapoint: VueUiQuadrantDatapoint & {
            onEnter: () => void;
            onLeave: () => void;
            onClick: () => void;
            isSelected: boolean;
        };
    };

    export type VueUiQuadrantSvgSlotProps = {
        svg: {
            height: number;
            usableHeight: number;
            width: number;
            usableWidth: number;
            top: number;
            left: number;
            right: number;
            bottom: number;
            centerX: number;
            centerY: number;
            padding: number;
            isPrintingImg: boolean;
            isPrintingSvg: boolean;
        };
    };

    export type VueUiQuadrantLegendItem = {
        color: string;
        id: string;
        isSegregated: boolean;
        name: string;
        opacity: number;
        segregate: () => void;
        shape: Shape;
    };

    export type VueUiQuadrantLegendSlotProps = {
        legend: VueUiQuadrantLegendItem[];
    };

    export type VueUiQuadrantTooltipSlotProps = {
        config: VueUiQuadrantConfig;
        datapoint: VueUiQuadrantDatapoint;
        series: VueUiQuadrantSerie[];
        seriesIndex: number;
    };

    export type VueUiQuadrantProps = {
        dataset: VueUiQuadrantDatasetItem[];
        config?: VueUiQuadrantConfig;
    };

    export type VueUiQuadrantEmitSelectPlot = VueUiQuadrantPlot;

    export type VueUiQuadrantEmitSelectSide = VueUiQuadrantSide;

    export type VueUiQuadrantEmitSelectLegend = VueUiQuadrantFormattedSeries[];

    export type VueUiQuadrantEmitCopyAlt = {
        config: VueUiQuadrantConfig;
        dataset: VueUiQuadrantFormattedSeries[];
    };

    export type VueUiQuadrantEmits = {
        selectPlot: (payload: VueUiQuadrantEmitSelectPlot) => void;
        selectSide: (payload: VueUiQuadrantEmitSelectSide) => void;
        selectLegend: (payload: VueUiQuadrantEmitSelectLegend) => void;
        copyAlt: (payload: VueUiQuadrantEmitCopyAlt) => void;
    };

    const VueUiQuadrantBase: DefineComponent<
        VueUiQuadrantProps,
        {},
        {},
        {},
        {},
        {},
        {},
        VueUiQuadrantEmits
    >;

    export const VueUiQuadrant: typeof VueUiQuadrantBase & {
        new (): VueUiQuadrantExpose & {
            $slots: CommonAnnotatorSlots & {
                ['custom-menu-before']?: () => VNodeChild;
                ['custom-menu-after']?: () => VNodeChild;
                menuIcon?: (props: VueUiMenuIconSlotProps) => VNodeChild;
                optionTooltip?: () => VNodeChild;
                optionPdf?: () => VNodeChild;
                optionCsv?: () => VNodeChild;
                optionImg?: () => VNodeChild;
                optionSvg?: () => VNodeChild;
                optionTable?: () => VNodeChild;
                optionLabels?: () => VNodeChild;
                optionFullscreen?: (
                    props: VueUiOptionFullscreenSlotProps,
                ) => VNodeChild;
                optionAltCopy?: () => VNodeChild;
                optionAnnotator?: (
                    props: VueUiOptionAnnotatorSlotProps,
                ) => VNodeChild;
                ['chart-background']?: () => VNodeChild;
                datapoint?: (
                    props: VueUiQuadrantDatapointSlotProps,
                ) => VNodeChild;
                datapointSvg?: (
                    props: VueUiQuadrantDatapointSlotProps,
                ) => VNodeChild;
                svg?: (props: VueUiQuadrantSvgSlotProps) => VNodeChild;
                'svg-underlayer'?: (
                    props: VueUiQuadrantSvgSlotProps,
                ) => VNodeChild;
                hint?: (
                    props: VueUiKeyboardNavigationHintSlotProps,
                ) => VNodeChild;
                watermark?: (props: VueUiWatermarkSlotProps) => VNodeChild;
                source?: () => VNodeChild;
                skeleton?: () => VNodeChild;
                legend?: (props: VueUiQuadrantLegendSlotProps) => VNodeChild;
                ['tooltip-before']?: (
                    props: VueUiQuadrantTooltipSlotProps,
                ) => VNodeChild;
                tooltip?: (props: VueUiQuadrantTooltipSlotProps) => VNodeChild;
                ['tooltip-after']?: (
                    props: VueUiQuadrantTooltipSlotProps,
                ) => VNodeChild;
            };
        };
    };

    export type VueUiGaugeDatasetSerieItem = {
        [key: string]: unknown;
        from: number;
        to: number;
        color?: string;
        name?: string;
        nameOffsetRatio?: number;
    };

    export type VueUiGaugeDataset = {
        base?: number;
        value: number;
        series: VueUiGaugeDatasetSerieItem[];
        id?: string | number;
    };

    export type VueUiGaugeConfig = {
        devHints?: DevHints;
        skeletonDataset?: VueUiBuiltInSkeletonDataset<VueUiGaugeDataset> | null;
        skeletonConfig?: VueUiBuiltInSkeletonConfig<VueUiGaugeConfig> | null;
        debug?: boolean; // v3
        loading?: boolean; // v3
        responsive?: boolean;
        theme?: Theme;
        customPalette?: string[];
        style?: {
            fontFamily?: string;
            chart?: {
                backgroundColor?: string;
                color?: string;
                animation?: {
                    use?: boolean;
                    speed?: number;
                    acceleration?: number;
                };
                layout?: {
                    radiusRatio?: number;
                    track?: {
                        size?: number;
                        useGradient?: boolean;
                        gradientIntensity?: number;
                    };
                    markers?: {
                        show?: boolean;
                        color?: string;
                        bold?: boolean;
                        fontSizeRatio?: number;
                        offsetY?: number;
                        roundingValue?: number;
                        formatter?: Formatter;
                        prefix?: string;
                        suffix?: string;
                    };
                    segmentSeparators?: {
                        show?: boolean;
                        offsetOut?: number;
                        offsetIn?: number;
                        stroke?: string;
                        strokeWidth?: number;
                    };
                    segmentNames?: {
                        show?: boolean;
                        curved?: boolean;
                        offsetRatio?: number;
                        fontSize?: number;
                        minFontSize?: number; // v3
                        useSerieColor?: boolean;
                        color?: string;
                        bold?: boolean;
                    };
                    indicatorArc?: {
                        fill?: string;
                        radius?: number;
                        show?: boolean;
                    };
                    pointer?: {
                        show?: boolean;
                        type?: 'rounded' | 'pointy';
                        size?: number;
                        stroke?: string;
                        strokeWidth?: number;
                        useRatingColor?: boolean;
                        color?: string;
                        circle?: {
                            radius?: number;
                            stroke?: string;
                            strokeWidth?: number;
                            color?: string;
                        };
                    };
                };
                legend?: {
                    show?: boolean;
                    fontSize?: number;
                    prefix?: string;
                    suffix?: string;
                    roundingValue?: number;
                    showPlusSymbol?: boolean;
                    useRatingColor?: boolean;
                    color?: string;
                    formatter?: Formatter;
                };
                title?: ChartTitle;
            };
        };
        userOptions?: ChartUserOptions<VueUiGaugeDataset, VueUiGaugeConfig>;
        translations?: {
            base?: string;
        };
    };

    export type VueUiGaugeExpose = {
        getImage(options?: { scale?: number }): GetImagePromise;
        generateImage(): void;
        generatePdf(): void;
        generateSvg(): void;
        toggleAnnotator(): void;
        toggleFullscreen(): void;
    };

    export type VueUiGaugeSvgSlotProps = {
        svg: {
            height: number;
            width: number;
            top: number;
            bottom: number;
            centerX: number;
            centerY: number;
            labelFontSize: number;
            legendFontSize: number;
            pointerRadius: number;
            trackSize: number;
            pointerSize: number;
            pointerStrokeWidth: number;
            markerOffset: number;
            segmentFontSize: number;
            isPrintingImg: boolean;
            isPrintingSvg: boolean;
        };
    };

    export type VueUiGaugeLegendSlotProps = {
        legend: VueUiGaugeDataset;
    };

    export type VueUiGaugeProps = {
        config?: VueUiGaugeConfig;
        dataset: VueUiGaugeDataset;
    };

    export type VueUiGaugeEmitCopyAlt = {
        config: VueUiGaugeConfig;
        dataset: VueUiGaugeDataset;
    };

    export type VueUiGaugeEmits = {
        copyAlt: (payload: VueUiGaugeEmitCopyAlt) => void;
    };

    const VueUiGaugeBase: DefineComponent<
        VueUiGaugeProps,
        {},
        {},
        {},
        {},
        {},
        {},
        VueUiGaugeEmits
    >;

    export const VueUiGauge: typeof VueUiGaugeBase & {
        new (): VueUiGaugeExpose & {
            $slots: CommonAnnotatorSlots & {
                ['custom-menu-before']?: () => VNodeChild;
                ['custom-menu-after']?: () => VNodeChild;
                menuIcon?: (props: VueUiMenuIconSlotProps) => VNodeChild;
                optionPdf?: () => VNodeChild;
                optionImg?: () => VNodeChild;
                optionSvg?: () => VNodeChild;
                optionFullscreen?: (
                    props: VueUiOptionFullscreenSlotProps,
                ) => VNodeChild;
                optionAnnotator?: (
                    props: VueUiOptionAnnotatorSlotProps,
                ) => VNodeChild;
                optionAltCopy?: () => VNodeChild;
                ['chart-background']?: () => VNodeChild;
                pattern?: (props: VueUiPatternSlotProps) => VNodeChild;
                svg?: (props: VueUiGaugeSvgSlotProps) => VNodeChild;
                'svg-underlayer'?: (
                    props: VueUiGaugeSvgSlotProps,
                ) => VNodeChild;
                watermark?: (props: VueUiWatermarkSlotProps) => VNodeChild;
                legend?: (props: VueUiGaugeLegendSlotProps) => VNodeChild;
                source?: () => VNodeChild;
                skeleton?: () => VNodeChild;
            };
        };
    };

    export type VueUiChestnutDatasetBranchBreakdown = {
        name: string;
        value: number;
        color?: string;
    };

    export type VueUiChestnutDatasetBranch = {
        name: string;
        value: number;
        breakdown?: VueUiChestnutDatasetBranchBreakdown[];
    };

    export type VueUiChestnutDatasetRoot = {
        name: string;
        color?: string;
        branches: VueUiChestnutDatasetBranch[];
    };

    export type VueUiChestnutDatapointNut = {
        branchName: string;
        branchTotal: number;
        color: string;
        id: string;
        name: string;
        proportionToBranch: number;
        proportionToRoot: number;
        proportionToTree: number;
        rootIndex: number;
        rootName: string;
        table: {
            branchName: string;
            branchToRoot: number;
            branchToTotal: number;
            branchValue: number;
            nutName: string;
            nutToBranch: number;
            nutToRoot: number;
            nutToTotal: number;
            nutValue: number;
            rootName: string;
            rootToTotal: number;
            rootValue: number;
        };
        type: 'root' | 'branch' | 'nut';
        value: number;
    };

    export type VueUiChestnutDatapointBranch = {
        breakdown: VueUiChestnutDatapointNut[];
        color: string;
        id: string;
        name: string;
        proportionToRoot: number;
        rootIndex: number;
        rootName: string;
        type: 'root' | 'branch' | 'nut';
        value: number;
    };

    export type VueUiChestnutDatapointRoot = {
        branches: VueUiChestnutDatapointBranch[];
        name: string;
        color: string;
        id: string;
        rootIndex: number;
        total: number;
        type: 'root' | 'branch' | 'nut';
    };

    export type VueUiChestnutConfig = {
        devHints?: DevHints;
        skeletonDataset?: VueUiBuiltInSkeletonDataset<
            VueUiChestnutDatasetRoot[]
        > | null;
        skeletonConfig?: VueUiBuiltInSkeletonConfig<VueUiChestnutConfig> | null;
        debug?: boolean;
        loading?: boolean;
        theme?: Theme;
        customPalette?: string[];
        a11y?: A11YConfig;
        style?: {
            fontFamily?: string;
            chart?: {
                backgroundColor?: string;
                color?: string;
                layout?: {
                    grandTotal?: {
                        show?: boolean;
                        fontSize?: number;
                        bold?: boolean;
                        suffix?: string;
                        prefix?: string;
                        roundingValue?: number;
                        color?: string;
                        text?: string;
                        offsetY?: number;
                        formatter?: Formatter;
                    };
                    roots?: {
                        stroke?: string;
                        strokeWidth?: number;
                        useGradient?: boolean;
                        gradientIntensity?: number;
                        underlayerColor?: string;
                        labels?: {
                            show?: boolean;
                            fontSize?: number;
                            adaptColorToBackground?: boolean;
                            color?: string;
                            bold?: boolean;
                            roundingValue?: number;
                            prefix?: string;
                            suffix?: string;
                            formatter?: Formatter;
                            name?: {
                                color?: string;
                                fontSize?: number;
                                bold?: boolean;
                            };
                        };
                    };
                    verticalSeparator?: {
                        stroke?: string;
                        strokeWidth?: number;
                    };
                    links?: {
                        opacity?: number;
                    };
                    branches?: {
                        stroke?: string;
                        strokeWidth?: number;
                        borderRadius?: number;
                        useGradient?: boolean;
                        gradientIntensity?: number;
                        underlayerColor?: string;
                        widthRatio?: number;
                        labels?: {
                            show?: boolean;
                            fontSize?: number;
                            color?: string;
                            bold?: boolean;
                            dataLabels?: {
                                show?: boolean;
                                hideUnderValue?: number;
                                fontSize?: number;
                                roundingValue?: number;
                                roundingPercentage?: number;
                                prefix?: string;
                                suffix?: string;
                                formatter?: Formatter;
                            };
                        };
                    };
                    nuts?: {
                        offsetX?: number;
                        useGradient?: boolean;
                        gradientIntensity?: number;
                        selected?: {
                            useMotion?: boolean;
                            useGradient?: boolean;
                            gradientIntensity?: number;
                            roundingValue?: number;
                            roundingPercentage?: number;
                            labels?: {
                                dataLabels?: {
                                    hideUnderValue?: number;
                                    color?: string;
                                    fontSize?: number;
                                    bold?: boolean;
                                    prefix?: string;
                                    suffix?: string;
                                    formatter?: Formatter;
                                };
                                core?: {
                                    total?: {
                                        color?: string;
                                        fontSize?: number;
                                        bold?: boolean;
                                    };
                                    value?: {
                                        color?: string;
                                        fontSize?: number;
                                        bold?: boolean;
                                        prefix?: string;
                                        suffix?: string;
                                    };
                                };
                            };
                        };
                    };
                    legend?: {
                        fontSize?: number;
                        color?: string;
                        roundingValue?: number;
                        roundingPercentage?: number;
                        prefix?: string;
                        suffix?: string;
                    };
                    title?: {
                        color?: string;
                        fontSize?: number;
                        text?: string;
                        bold?: boolean;
                        offsetY?: number;
                        textAlign?: TextAlign;
                        paddingLeft?: number;
                        paddingRight?: number;
                        subtitle?: {
                            text?: string;
                            color?: string;
                            bold?: boolean;
                            fontSize?: number;
                            offsetY?: number;
                        };
                    };
                };
            };
        };
        table?: {
            show?: boolean;
            useDialog?: boolean;
            responsiveBreakpoint?: number;
            th?: ChartTableCell & {
                translations?: {
                    rootName?: string;
                    rootValue?: string;
                    rootToTotal?: string;
                    branchName?: string;
                    branchValue?: string;
                    branchToRoot?: string;
                    branchToTotal?: string;
                    nutName?: string;
                    nutValue?: string;
                    nutToBranch?: string;
                    nutToRoot?: string;
                    nutToTotal?: string;
                };
            };
            td?: ChartTableCell & {
                roundingValue?: number;
                roundingPercentage?: number;
            };
        };
        userOptions?: ChartUserOptions<
            VueUiChestnutDatapointRoot[],
            VueUiChestnutConfig
        >;
        translations?: {
            total?: string;
            proportionToTree?: string;
            of?: string;
        };
    };

    export type VueUiChestnutExpose = {
        getData(): Promise<
            Array<{
                branches: Array<
                    VueUiChestnutDatasetBranch & Record<string, any>
                >;
                color: string;
                id: string;
                name: string;
                rootIndex: number;
                total: number;
                type: string;
            }>
        >;
        getImage(options?: { scale?: number }): GetImagePromise;
        generateCsv(): void;
        generateImage(): void;
        generateSvg(): void;
        generatePdf(): void;
        toggleTable(): void;
        toggleAnnotator(): void;
        toggleFullscreen(): void;
    };

    export type VueUiChestnutSvgSlotProps = {
        svg: {
            branchSize: number;
            branchStart: number;
            gap: number;
            height: number;
            isPrintingImg: boolean;
            isPrintingSvg: boolean;
            padding: {
                bottom: number;
                left: number;
                right: number;
                top: number;
            };
            width: number;
        };
    };

    export type VueUiChestnutLegendSlotProps = {
        legend: VueUiChestnutDatapointRoot[];
    };

    export type VueUiChestnutProps = {
        config?: VueUiChestnutConfig;
        dataset: VueUiChestnutDatasetRoot[];
    };

    export type VueUiChestnutEmitSelectRoot = VueUiChestnutDatapointRoot;
    export type VueUiChestnutEmitSelectBranch = VueUiChestnutDatapointBranch;
    export type VueUiChestnutEmitSelectNut = VueUiChestnutDatapointNut[];
    export type VueUiChestnutEmitCopyAlt = {
        config: VueUiChestnutConfig;
        dataset: VueUiChestnutDatapointRoot[];
    };

    export type VueUiChestnutEmits = {
        selectRoot: (event: VueUiChestnutEmitSelectRoot) => void;
        selectBranch: (event: VueUiChestnutEmitSelectBranch) => void;
        selectNut: (event: VueUiChestnutEmitSelectNut) => void;
        copyAlt: (event: VueUiChestnutEmitCopyAlt) => void;
    };

    const VueUiChestnutBase: DefineComponent<
        VueUiChestnutProps,
        {},
        {},
        {},
        {},
        {},
        {},
        VueUiChestnutEmits
    >;

    export const VueUiChestnut: typeof VueUiChestnutBase & {
        new (): VueUiChestnutExpose & {
            $slots: CommonAnnotatorSlots & {
                ['custom-menu-before']?: () => VNodeChild;
                ['custom-menu-after']?: () => VNodeChild;
                menuIcon?: (props: VueUiMenuIconSlotProps) => VNodeChild;
                optionPdf?: () => VNodeChild;
                optionCsv?: () => VNodeChild;
                optionImg?: () => VNodeChild;
                optionSvg?: () => VNodeChild;
                optionTable?: () => VNodeChild;
                optionFullscreen?: (
                    props: VueUiOptionFullscreenSlotProps,
                ) => VNodeChild;
                optionAnnotator?: (
                    props: VueUiOptionAnnotatorSlotProps,
                ) => VNodeChild;
                optionAltCopy?: () => VNodeChild;
                ['chart-background']?: () => VNodeChild;
                svg?: (props: VueUiChestnutSvgSlotProps) => VNodeChild;
                'svg-underlayer'?: (
                    props: VueUiChestnutSvgSlotProps,
                ) => VNodeChild;
                watermark?: (props: VueUiWatermarkSlotProps) => VNodeChild;
                legend?: (props: VueUiChestnutLegendSlotProps) => VNodeChild;
                source?: () => VNodeChild;
            };
        };
    };

    export type VueUiOnionDatasetItem = {
        name: string;
        percentage: number;
        value?: number;
        color?: string;
        prefix?: string;
        suffix?: string;
    };

    export type VueUiOnionConfig = {
        devHints?: DevHints;
        skeletonConfig?: VueUiBuiltInSkeletonConfig<VueUiOnionConfig> | null;
        skeletonDataset?: VueUiBuiltInSkeletonDataset<
            VueUiOnionDatasetItem[]
        > | null;
        debug?: boolean; // v3
        loading?: boolean; // v3
        responsive?: boolean;
        a11y?: A11YConfig;
        transitions?: ChartTransitions;
        events?: {
            datapointEnter?: VueUiOnionEvent; // v3
            datapointLeave?: VueUiOnionEvent; // v3
            datapointClick?: VueUiOnionEvent; // v3
        };
        theme?: Theme;
        customPalette?: string[];
        useCssAnimation?: boolean;
        useStartAnimation?: boolean;
        useBlurOnHover?: boolean;
        style?: {
            fontFamily?: string;
            chart?: {
                backgroundColor?: string;
                color?: string;
                useGradient?: boolean;
                gradientIntensity?: number;
                layout?: {
                    maxThickness?: number;
                    gutter?: {
                        color?: string;
                        width?: number;
                    };
                    track?: {
                        width?: number;
                    };
                    labels?: {
                        showValueFirst?: boolean;
                        usePercentageParens?: boolean;
                        useValueParens?: boolean;
                        show?: boolean;
                        fontSize?: number;
                        minFontSize?: number; // v3
                        color?: string;
                        roundingValue?: number;
                        roundingPercentage?: number;
                        bold?: boolean;
                        offsetY?: number;
                        offsetX?: number;
                        value?: {
                            show?: boolean;
                            formatter?: Formatter;
                        };
                        percentage?: {
                            show?: boolean;
                        };
                    };
                };
                title?: ChartTitle;
                legend?: ChartBaseLegend & {
                    backgroundColor?: string;
                    roundingValue?: number;
                    roundingPercentage?: number;
                    position?: 'bottom' | 'top';
                    showValue?: boolean;
                    showPercentage?: boolean;
                    showValueFirst?: boolean;
                    usePercentageParens?: boolean;
                    useValueParens?: boolean;
                };
                tooltip?: ChartTooltip & {
                    showValue?: boolean;
                    showPercentage?: boolean;
                    roundingValue?: number;
                    roundingPercentage?: number;
                    showValueFirst?: boolean;
                    usePercentageParens?: boolean;
                    useValueParens?: boolean;
                    customFormat?:
                        | null
                        | ((
                              params: VueUiTooltipParams<
                                  VueUiOnionDatapoint,
                                  VueUiOnionSeriesItem[],
                                  VueUiOnionConfig
                              >,
                          ) => string);
                };
            };
        };
        userOptions?: ChartUserOptions<VueUiOnionDatapoint[], VueUiOnionConfig>;
        table?: {
            show?: boolean;
            useDialog?: boolean;
            responsiveBreakpoint?: number;
            th?: ChartTableCell;
            td?: ChartTableCell & {
                roundingValue?: number;
                roundingPercentage?: number;
            };
            translations?: {
                value?: string;
                percentage?: string;
                serie?: string;
            };
        };
    };

    export type VueUiOnionDatapoint = {
        absoluteIndex: number;
        color: string;
        id: string;
        isSegregated: boolean;
        labelY: number;
        name: string;
        opacity: number;
        path: {
            active: string;
            bgDashArray: string;
            bgDashOffset: number;
            dashArray: string;
            dashOffset: number;
            fullOffset: number;
        };
        percentage: number;
        radius: number;
        segregate: () => void;
        targetPercentage: number;
        prefix: string;
        shape: Shape;
        suffix: string;
        value: number;
    };

    export type VueUiOnionSeriesItem = {
        absoluteIndex: number;
        color: string;
        id: string;
        name: string;
        opacity: number;
        percentage: number;
        prefix: string;
        shape?: Shape;
        suffix: string;
        value: number;
    };

    export type VueUiOnionExpose = {
        getData(): Promise<
            Array<
                {
                    absoluteIndex: number;
                    color: string;
                    id: string;
                    percentage: number;
                    radius: number;
                    targetPercentage: number;
                    value: number;
                } & Record<string, any>
            >
        >;
        getImage(options?: { scale?: number }): GetImagePromise;
        generateCsv(): void;
        generateImage(): void;
        generatePdf(): void;
        generateSvg(): void;
        toggleAnnotator(): void;
        toggleTooltip(): void;
        toggleTable(): void;
        toggleFullscreen(): void;
        showSeries(name: string): void;
        hideSeries(name: string): void;
    };

    export type VueUiOnionSvgSlotProps = {
        svg: {
            height: number;
            width: number;
            padding: {
                top: number;
                left: number;
                right: number;
                bottom: number;
            };
            minRadius: number;
            drawingArea: {
                top: number;
                left: number;
                right: number;
                bottom: number;
                centerX: number;
                centerY: number;
                width: number;
                height: number;
                minRadius: number;
                maxRadius: number;
            };
            isPrintingImg: boolean;
            isPrintingSvg: boolean;
        };
    };

    export type VueUiOnionLegendSlotProps = {
        legend: VueUiOnionDatapoint[];
    };

    export type VueUiOnionTooltipSlotProps = {
        config: VueUiOnionConfig;
        datapoint: VueUiOnionDatapoint;
        series: VueUiOnionDatapoint[];
        seriesIndex: number;
    };

    export type VueUiOnionProps = {
        config?: VueUiOnionConfig;
        dataset: VueUiOnionDatasetItem[];
    };

    export type VueUiOnionEmitSelectLegend = VueUiOnionDatapoint[];

    export type VueUiOnionEmitCopyAlt = {
        config: VueUiOnionConfig;
        dataset: VueUiOnionDatapoint[];
    };

    export type VueUiOnionEmits = {
        selectLegend: (payload: VueUiOnionEmitSelectLegend) => void;
        copyAlt: (payload: VueUiOnionEmitCopyAlt) => void;
    };

    const VueUiOnionBase: DefineComponent<
        VueUiOnionProps,
        {},
        {},
        {},
        {},
        {},
        {},
        VueUiOnionEmits
    >;

    export const VueUiOnion: typeof VueUiOnionBase & {
        new (): VueUiOnionExpose & {
            $slots: CommonAnnotatorSlots & {
                ['custom-menu-before']?: () => VNodeChild;
                ['custom-menu-after']?: () => VNodeChild;
                menuIcon?: (props: VueUiMenuIconSlotProps) => VNodeChild;
                optionTooltip?: () => VNodeChild;
                optionPdf?: () => VNodeChild;
                optionCsv?: () => VNodeChild;
                optionImg?: () => VNodeChild;
                optionSvg?: () => VNodeChild;
                optionTable?: () => VNodeChild;
                optionFullscreen?: (
                    props: VueUiOptionFullscreenSlotProps,
                ) => VNodeChild;
                optionAltCopy?: () => VNodeChild;
                optionAnnotator?: (
                    props: VueUiOptionAnnotatorSlotProps,
                ) => VNodeChild;
                ['chart-background']?: () => VNodeChild;
                svg?: (props: VueUiOnionSvgSlotProps) => VNodeChild;
                'svg-underlayer'?: (
                    props: VueUiOnionSvgSlotProps,
                ) => VNodeChild;
                hint?: (
                    props: VueUiKeyboardNavigationHintSlotProps,
                ) => VNodeChild;
                watermark?: (props: VueUiWatermarkSlotProps) => VNodeChild;
                source?: () => VNodeChild;
                skeleton?: () => VNodeChild;
                legend?: (props: VueUiOnionLegendSlotProps) => VNodeChild;
                ['tooltip-before']?: (
                    props: VueUiOnionTooltipSlotProps,
                ) => VNodeChild;
                tooltip?: (props: VueUiOnionTooltipSlotProps) => VNodeChild;
                ['tooltip-after']?: (
                    props: VueUiOnionTooltipSlotProps,
                ) => VNodeChild;
            };
        };
    };

    export type VueUiVerticalBarDatasetChild = {
        name: string;
        value: number | null;
    };

    export type VueUiHorizontalBarDatasetChild = VueUiVerticalBarDatasetChild; // v3 renaming

    export type VueUiVerticalBarDatasetItem = {
        [key: string]: any;
        name: string;
        value: number | null;
        color?: string;
        children?:
            | VueUiVerticalBarDatasetChild[]
            | VueUiHorizontalBarDatasetChild[];
    };

    export type VueUiHorizontalBarDatasetItem = VueUiVerticalBarDatasetItem; // v3 renaming

    export type VueUiVerticalBarEvent =
        | null
        | (({
              datapoint,
              seriesIndex,
          }: {
              datapoint:
                  | VueUiVerticalBarDatapoint
                  | VueUiHorizontalBarDatapoint;
              seriesIndex: number;
          }) => void);

    export type VueUiHorizontalBarEvent = VueUiVerticalBarEvent; // v3 renaming

    export type VueUiVerticalBarConfig = {
        [key: string]: unknown;
        devHints?: DevHints;
        skeletonDataset?: VueUiBuiltInSkeletonDataset<
            VueUiVerticalBarDatasetItem[] | VueUiHorizontalBarDatasetItem[]
        > | null;
        skeletonConfig?: VueUiBuiltInSkeletonConfig<
            VueUiVerticalBarConfig | VueUiHorizontalBarConfig
        > | null;
        debug?: boolean;
        loading?: boolean;
        autoSize?: boolean; // Legacy - unused
        responsive?: boolean;
        theme?: Theme;
        customPalette?: string[];
        useCssAnimation?: boolean;
        a11y?: A11YConfig;
        transitions?: ChartTransitions;
        events?: {
            datapointEnter?: VueUiVerticalBarEvent | VueUiHorizontalBarEvent;
            datapointLeave?: VueUiVerticalBarEvent | VueUiHorizontalBarEvent;
            datapointClick?: VueUiVerticalBarEvent | VueUiHorizontalBarEvent;
        };
        style?: {
            fontFamily?: string;
            chart?: {
                backgroundColor?: string;
                color?: string;
                width?: number;
                height?: number;
                layout?: {
                    bars?: {
                        rowColor?: string | null;
                        rowRadius?: number;
                        sort?: 'desc' | 'asc' | 'none';
                        useStroke?: boolean;
                        strokeWidth?: number;
                        height?: number; // Legacy - unused
                        gap?: number;
                        borderRadius?: number;
                        offsetX?: number;
                        paddingRight?: number;
                        useGradient?: boolean;
                        gradientIntensity?: number;
                        fillOpacity?: number;
                        underlayerColor?: string;
                        dataLabels?: {
                            color?: string;
                            bold?: boolean;
                            fontSize?: number;
                            value?: {
                                show?: boolean;
                                roundingValue?: number;
                                prefix?: string;
                                suffix?: string;
                                formatter?: Formatter;
                            };
                            percentage?: {
                                show?: boolean;
                                roundingPercentage?: number;
                            };
                            offsetX?: number;
                        };
                        nameLabels?: {
                            show?: boolean;
                            color?: string;
                            bold?: boolean;
                            fontSize?: number;
                            offsetX?: number;
                        };
                        parentLabels?: {
                            show?: boolean;
                            color?: string;
                            bold?: boolean;
                            fontSize?: number;
                            offsetX?: number;
                            paddingBottom?: number;
                        };
                    };
                    highlighter?: {
                        color?: string;
                        opacity?: number;
                    };
                    separators?: {
                        show?: boolean;
                        color?: string;
                        strokeWidth?: number;
                        fullWidth?: boolean;
                    };
                };
                title?: ChartTitle;
                legend?: ChartBaseLegend & {
                    position?: 'top' | 'bottom';
                    backgroundColor?: string;
                    roundingValue?: number;
                    roundingPercentage?: number;
                    prefix?: string;
                    suffix?: string;
                    showValue?: boolean;
                };
                tooltip?: ChartTooltip & {
                    showValue?: boolean;
                    showPercentage?: boolean;
                    roundingValue?: number;
                    roundingPercentage?: number;
                    prefix?: string;
                    suffix?: string;
                    customFormat?:
                        | null
                        | ((
                              params: VueUiTooltipParams<
                                  | VueUiVerticalBarDatapoint
                                  | VueUiHorizontalBarDatapoint,
                                  | VueUiVerticalBarSerie[]
                                  | VueUiHorizontalBarSerie[],
                                  | VueUiVerticalBarConfig
                                  | VueUiHorizontalBarConfig
                              >,
                          ) => string);
                };
            };
        };
        userOptions?: ChartUserOptions<
            VueUiHorizontalBarDatapoint[],
            VueUiHorizontalBarConfig
        >;
        table?: {
            show?: boolean;
            useDialog?: boolean;
            responsiveBreakpoint?: number;
            th?: ChartTableCell;
            td?: ChartTableCell & {
                roundingValue?: number;
                roundingPercentage?: number;
                prefix?: string;
                suffix?: string;
            };
        };
        translations?: {
            parentName?: string;
            childName?: string;
            value?: string;
            percentageToTotal?: string;
            percentageToSerie?: string;
        };
    };

    export type VueUiHorizontalBarConfig = VueUiVerticalBarConfig; // v3 renaming;

    export type VueUiVerticalBarDatapoint = {
        [key: string]: unknown;
        children?: Array<any>;
        childIndex?: number;
        hasChildren?: boolean;
        color: string;
        id: string;
        isChild: boolean;
        isFirstChild: boolean;
        isLastChild: boolean;
        name: string;
        parentId?: string;
        parentName?: string;
        parentValue?: number;
        value: number;
    };

    export type VueUiHorizontalBarDatapoint = VueUiVerticalBarDatapoint & {
        [key: string]: unknown;
    }; // v3 renaming

    export type VueUiVerticalBarSerie = {
        absoluteIndex: number;
        children: VueUiVerticalBarDatapoint[] | VueUiHorizontalBarDatapoint[];
        color: string;
        hasChildren: boolean | undefined;
        id: string;
        isChild: boolean;
        isSegregated: boolean;
        name: string;
        opacity: number;
        segregate: () => void;
        shape?: Shape;
        sign: 0 | 1;
        value: number;
    };

    export type VueUiHorizontalBarSerie = VueUiVerticalBarSerie; // v3 renaming

    export type VueUiVerticalBarExpose = {
        getData():
            | Promise<Array<VueUiVerticalBarDatasetItem & Record<string, any>>>
            | Promise<
                  Array<VueUiHorizontalBarDatasetItem & Record<string, any>>
              >;
        getImage(options?: { scale?: number }): GetImagePromise;
        recalculateHeight(): void;
        generateCsv(): void;
        generateImage(): void;
        generateSvg(): void;
        generatePdf(): void;
        toggleTable(): void;
        toggleSort(): void;
        toggleAnnotator(): void;
        toggleTooltip(): void;
        toggleFullscreen(): void;
        showSeries(name: string): void;
        hideSeries(name: string): void;
        autoSize(): void; // Legacy - unused, just logs a warning
    };

    export type VueUiHorizontalBarExpose = VueUiVerticalBarExpose; // v3 renaming

    export const VueUiVerticalBar: DefineComponent<
        {
            config?: VueUiVerticalBarConfig;
            dataset: VueUiVerticalBarDatasetItem[];
        },
        VueUiVerticalBarExpose
    >;

    export type VueUiHorizontalBarSvgSlotProps = {
        svg: {
            drawingArea: {
                bottom: number;
                fullHeight: number;
                left: number;
                right: number;
                top: number;
                width: number;
            };
            height: number;
            isPrintingImg: boolean;
            isPrintingSvg: boolean;
            padding: {
                top: number;
                left: number;
                right: number;
                bottom: number;
            };
            width: number;
        };
    };

    export type VueUiHorizontalBarLegendSlotProps = {
        legend: VueUiHorizontalBarSerie[];
    };

    export type VueUiVerticalBarTooltipDatapoint = {
        absoluteIndex: number;
        childIndex: number;
        color: string;
        id: string;
        isChild: boolean;
        isFirstChild: boolean;
        isLastChild: boolean;
        name: string;
        parentId: string;
        parentName: string;
        parentSign: 0 | 1;
        parentValue: number;
        sign: 0 | 1;
        value: number;
    };

    export type VueUiHorizontalBarTooltipSlotProps = {
        config: VueUiHorizontalBarConfig;
        datapoint: VueUiVerticalBarTooltipDatapoint;
        series: VueUiHorizontalBarSerie[];
        seriesIndex: number;
    };

    export type VueUiHorizontalBarProps = {
        config?: VueUiHorizontalBarConfig;
        dataset: VueUiHorizontalBarDatasetItem[];
    };

    export type VueUiHorizontalBarEmitSelectLegend = VueUiHorizontalBarSerie[];

    export type VueUiHorizontalBarEmitSelectDatapoint = VueUiHorizontalBarSerie;

    export type VueUiHorizontalBarEmitCopyAlt = {
        config: VueUiHorizontalBarConfig;
        dataset: VueUiHorizontalBarSerie[];
    };

    export type VueUiHorizontalBarEmits = {
        selectLegend: (payload: VueUiHorizontalBarEmitSelectLegend) => void;
        selectDatapoint: (
            payload: VueUiHorizontalBarEmitSelectDatapoint,
        ) => void;
        copyAlt: (payload: VueUiHorizontalBarEmitCopyAlt) => void;
    };

    const VueUiHorizontalBarBase: DefineComponent<
        VueUiHorizontalBarProps,
        {},
        {},
        {},
        {},
        {},
        {},
        VueUiHorizontalBarEmits
    >;

    /**
     * Renamed from the v2 VueUiVerticalBar
     */
    export const VueUiHorizontalBar: typeof VueUiHorizontalBarBase & {
        new (): VueUiHorizontalBarExpose & {
            $slots: CommonAnnotatorSlots & {
                ['custom-menu-before']?: () => VNodeChild;
                ['custom-menu-after']?: () => VNodeChild;
                menuIcon?: (props: VueUiMenuIconSlotProps) => VNodeChild;
                optionTooltip?: () => VNodeChild;
                optionPdf?: () => VNodeChild;
                optionCsv?: () => VNodeChild;
                optionImg?: () => VNodeChild;
                optionSvg?: () => VNodeChild;
                optionTable?: () => VNodeChild;
                optionLabels?: () => VNodeChild;
                optionSort?: () => VNodeChild;
                optionFullscreen?: (
                    props: VueUiOptionFullscreenSlotProps,
                ) => VNodeChild;
                optionAnnotator?: (
                    props: VueUiOptionAnnotatorSlotProps,
                ) => VNodeChild;
                optionAltCopy?: () => VNodeChild;
                ['chart-background']?: () => VNodeChild;
                pattern?: (props: VueUiPatternSlotProps) => VNodeChild;
                svg?: (props: VueUiHorizontalBarSvgSlotProps) => VNodeChild;
                'svg-underlayer'?: (
                    props: VueUiHorizontalBarSvgSlotProps,
                ) => VNodeChild;
                hint?: (
                    props: VueUiKeyboardNavigationHintSlotProps,
                ) => VNodeChild;
                watermark?: (props: VueUiWatermarkSlotProps) => VNodeChild;
                source?: () => VNodeChild;
                legend?: (
                    props: VueUiHorizontalBarLegendSlotProps,
                ) => VNodeChild;
                ['tooltip-before']?: (
                    props: VueUiHorizontalBarTooltipSlotProps,
                ) => VNodeChild;
                tooltip?: (
                    props: VueUiHorizontalBarTooltipSlotProps,
                ) => VNodeChild;
                ['tooltip-after']?: (
                    props: VueUiHorizontalBarTooltipSlotProps,
                ) => VNodeChild;
            };
        };
    };

    export type VueUiSparklineDatasetItem = {
        period: string | number;
        value: number | null;
    };

    export type VueUiSparklineConfig = {
        useCursorPointer?: boolean;
        devHints?: DevHints;
        loading?: boolean; // v3
        debug?: boolean; // v3
        theme?: Theme;
        type?: 'line' | 'bar';
        a11y?: A11YConfig;
        translations?: {
            period?: string;
            value?: string;
        };
        responsive?: boolean;
        skeletonConfig?: VueUiBuiltInSkeletonConfig<VueUiSparklineConfig> | null;
        skeletonDataset?: VueUiBuiltInSkeletonDataset<number[]> | null;
        gradientPath?: {
            show?: boolean;
            segments?: number;
            colors?: {
                high?: string;
                low?: string;
            };
        };
        temperatureColors?: {
            show?: boolean;
            colors?: string[];
        };
        events?: {
            // v3
            datapointEnter?: VueUiSparklineEvent; // v3
            datapointLeave?: VueUiSparklineEvent; // v3
            datapointClick?: VueUiSparklineEvent; // v3
        };
        downsample?: {
            threshold?: number;
        };
        style?: {
            backgroundColor?: string;
            fontFamily?: string;
            chartWidth?: number;
            scaleMin?: number | null;
            scaleMax?: number | null;
            padding?: ChartPadding;
            animation?: {
                show?: boolean;
                animationFrames?: number;
            };
            sparkline?: {
                color?: string;
                strokeWidth?: number;
            };
            line?: {
                color?: string;
                strokeWidth?: number;
                smooth?: boolean;
                cutNullValues?: boolean;
                dashIndices?: number[];
                dashArray?: number;
                nullDashes?: {
                    show?: boolean;
                };
                pulse?: {
                    show?: boolean;
                    loop?: boolean;
                    color?: string;
                    radius?: number;
                    durationMs?: number;
                    easing?:
                        | 'ease-in-out'
                        | 'ease'
                        | 'ease-in'
                        | 'ease-out'
                        | 'linear'
                        | 'steps'
                        | 'cubic-bezier';
                    cubicBezier?: [number, number, number, number];
                    trail?: {
                        show?: boolean;
                        length?: number;
                        opacity?: number;
                    };
                };
            };
            bar?: {
                borderRadius?: number;
                color?: string;
            };
            zeroLine?: {
                color?: string;
                strokeWidth?: number;
            };
            plot?: {
                show?: boolean;
                radius?: number;
                stroke?: string;
                strokeWidth?: number;
            };
            tooltip?: {
                show?: boolean;
                fontSize?: number;
                color?: string;
                backgroundColor?: string;
                offsetY?: number;
                borderWidth?: number;
                borderColor?: string;
                borderRadius?: number;
                backgroundOpacity?: number;
            };
            verticalIndicator?: {
                show?: boolean;
                strokeWidth?: number;
                color?: string;
                strokeDasharray?: number;
            };
            dataLabel?: {
                show?: boolean;
                position?: 'left' | 'right';
                offsetX?: number;
                offsetY?: number;
                fontSize?: number;
                bold?: boolean;
                color?: string;
                roundingValue?: number;
                valueType?: 'latest' | 'sum' | 'average';
                prefix?: string;
                suffix?: string;
                formatter?: Formatter;
                datetimeFormatter?: AxisDateFormatter; // v3
            };
            title?: {
                show?: boolean;
                textAlign?: TextAlign;
                color?: string;
                fontSize?: number;
                bold?: boolean;
                text?: string;
            };
            area?: {
                show?: boolean;
                useGradient?: boolean;
                opacity?: number;
                color?: string;
            };
            zoom?: {
                show?: boolean;
                selection?: {
                    fill?: string;
                    stroke?: string;
                    fillOpacity?: number;
                    strokeOpacity?: number;
                    strokeWidth?: number;
                    strokeDasharray?: number | string;
                };
                resetButton?: {
                    show?: boolean;
                    title?: string;
                    ariaLabel?: string;
                    color?: string;
                };
            };
        };
    };

    export type VueUiSparklineFormattedDatapoint = {
        absoluteValue: number | null;
        barX: number | null;
        color: string;
        id: string;
        period: string;
        plotValue: number;
        toMax: number;
        value: number | null;
        width: number;
        x: number;
        y: number;
    };

    export type VueUiSparklineBeforeSlotProps = {
        average: number;
        latest: number;
        median: number;
        selected: undefined | VueUiSparklineFormattedDatapoint;
        sum: number;
        trend: number;
    };

    export type VueUiSparklineSvgSlotProps = {
        svg: {
            chartWidth: number;
            height: number;
            padding: number;
            width: number;
            drawingArea: {
                bottom: number;
                height: number;
                left: number;
                right: number;
                start: number;
                top: number;
                width: number;
            };
            series: VueUiSparklineFormattedDatapoint[];
            timeLabels: Array<{ text: string; absoluteIndex: number }>;
            hoveredIndex: number | null;
        };
    };

    export type VueUiSparklineTooltipSlotProps =
        VueUiSparklineFormattedDatapoint;

    export type VueUiSparklineProps = {
        config?: VueUiSparklineConfig;
        dataset: VueUiSparklineDatasetItem[];
        selectedIndex?: number;
        showInfo?: boolean;
        heightRatio?: number;
        forcedPadding?: number;
        zoomState?: VueUiZoomState;
    };

    export type VueUiSparklineEmitHoverIndex = {
        index: number | undefined;
    };

    export type VueUiSparklineEmitSelectDatapoint = {
        datapoint: VueUiSparklineFormattedDatapoint;
        index: number;
    };

    export type VueUiSparklineEmits = {
        hoverIndex: (payload: VueUiSparklineEmitHoverIndex) => void;
        selectDatapoint: (payload: VueUiSparklineEmitSelectDatapoint) => void;
        zoom: (payload: { start: number; end: number }) => void;
        zoomReset: () => void;
        'update:zoomState': (state: VueUiZoomState) => void;
    };

    export type VueUiSparklineExpose = {
        setZoomState(state: VueUiZoomState): void;
        resetZoom(): void;
    };

    const VueUiSparklineBase: DefineComponent<
        VueUiSparklineProps,
        {},
        {},
        {},
        {},
        {},
        {},
        VueUiSparklineEmits
    >;

    export const VueUiSparkline: typeof VueUiSparklineBase & {
        new (): VueUiSparklineExpose & {
            $slots: {
                before?: (props: VueUiSparklineBeforeSlotProps) => VNodeChild;
                ['chart-background']?: () => VNodeChild;
                svg?: (props: VueUiSparklineSvgSlotProps) => VNodeChild;
                'svg-underlayer'?: (
                    props: VueUiSparklineSvgSlotProps,
                ) => VNodeChild;
                hint?: (
                    props: VueUiKeyboardNavigationHintSlotProps,
                ) => VNodeChild;
                tooltip?: (props: VueUiSparklineTooltipSlotProps) => VNodeChild;
                source?: () => VNodeChild;
                skeleton?: () => VNodeChild;
            };
        };
    };

    export type VueUiTableDatasetHeaderItem = {
        name: string;
        type: 'text' | 'date' | 'numeric';
        average?: boolean;
        decimals?: number;
        sum?: boolean;
        isSort?: boolean;
        isSearch?: boolean;
        isMultiselect?: boolean;
        isPercentage?: boolean;
        percentageTo?: string;
        prefix?: string;
        suffix?: string;
        rangeFilter?: boolean;
    };

    export type VueUiTableDatasetBodyItem = {
        td: (number | string)[];
    };

    export type VueUiTableDataset = {
        header: VueUiTableDatasetHeaderItem[];
        body: VueUiTableDatasetBodyItem[];
    };

    export type VueUiTableConfig = {
        devHints?: DevHints;
        fontFamily?: string;
        maxHeight?: number;
        rowsPerPage?: number;
        useCursorPointer?: boolean;
        style?: {
            title?: ChartTitle & { backgroundColor?: string };
            th?: ChartTableCell & {
                selected?: {
                    backgroundColor?: string;
                    color?: string;
                };
                buttons?: {
                    filter?: {
                        inactive?: {
                            backgroundColor?: string;
                            color?: string;
                        };
                        active?: {
                            backgroundColor?: string;
                            color?: string;
                        };
                    };
                    cancel?: {
                        inactive?: {
                            backgroundColor?: string;
                            color?: string;
                        };
                        active?: {
                            backgroundColor?: string;
                            color?: string;
                        };
                    };
                };
            };
            rows?: {
                outline?: string;
                even?: {
                    backgroundColor?: string;
                    color?: string;
                    selectedCell?: {
                        backgroundColor?: string;
                        color?: string;
                    };
                    selectedNeighbors?: {
                        backgroundColor?: string;
                        color?: string;
                    };
                };
                odd?: {
                    backgroundColor?: string;
                    color?: string;
                    selectedCell?: {
                        backgroundColor?: string;
                        color?: string;
                    };
                    selectedNeighbors?: {
                        backgroundColor?: string;
                        color?: string;
                    };
                };
            };
            inputs?: {
                backgroundColor?: string;
                color?: string;
                border?: string;
                accentColor?: string;
            };
            dropdowns?: {
                backgroundColor?: string;
                color?: string;
                icons?: {
                    selected?: {
                        color?: string;
                        unicode?: string;
                    };
                    unselected?: {
                        color?: string;
                        unicode?: string;
                    };
                };
            };
            infoBar?: {
                backgroundColor?: string;
                color?: string;
            };
            pagination?: {
                buttons?: {
                    backgroundColor?: string;
                    color?: string;
                    opacityDisabled?: string;
                };
                navigationIndicator?: {
                    backgroundColor?: string;
                };
            };
            exportMenu?: {
                show?: boolean;
                backgroundColor?: string;
                color?: string;
                buttons?: {
                    backgroundColor?: string;
                    color?: string;
                };
                filename?: string | number;
            };
            closeButtons?: {
                backgroundColor?: string;
                color?: string;
                borderRadius?: string;
            };
            chart?: {
                modal?: {
                    backgroundColor?: string;
                    color?: string;
                    buttons?: {
                        selected?: {
                            backgroundColor?: string;
                            color?: string;
                        };
                        unselected?: {
                            backgroundColor?: string;
                            color?: string;
                        };
                    };
                };
                layout?: {
                    backgroundColor?: string;
                    axis?: {
                        stroke?: string;
                        strokeWidth?: number;
                    };
                    bar?: {
                        fill?: string;
                        stroke?: string;
                        strokeWidth?: number;
                    };
                    line?: {
                        smooth?: boolean;
                        useArea?: boolean;
                        stroke?: string;
                        strokeWidth?: number;
                        plot?: {
                            fill?: string;
                            stroke?: string;
                            strokeWidth?: number;
                            radius?: {
                                selected?: number;
                                unselected?: number;
                            };
                        };
                        selector?: {
                            stroke?: string;
                            strokeWidth?: number;
                            strokeDasharray?: number;
                        };
                    };
                    labels?: {
                        color?: string;
                    };
                    progression?: {
                        stroke?: string;
                        strokeWidth?: number;
                        strokeDasharray?: number;
                        arrowSize?: number;
                    };
                    timeLabels?: {
                        showOnlyAtModulo?: boolean;
                        modulo?: number;
                    };
                    zoom?: {
                        show?: boolean;
                        autoFit?: boolean;
                    };
                    datetimeFormatter?: AxisDateFormatter;
                };
            };
        };
        translations?: {
            average?: string;
            by?: string;
            chooseCategoryColumn?: string;
            exportAllButton?: string;
            exportAllLabel?: string;
            exportPageButton?: string;
            exportPageLabel?: string;
            from?: string;
            inputPlaceholder?: string;
            makeDonut?: string;
            nb?: string;
            page?: string;
            paginatorLabel?: string;
            sizeWarning?: string;
            sum?: string;
            to?: string;
            total?: string;
            totalRows?: string;
            filename?: string;
            xAxisLabels?: string;
        };
        useChart?: boolean;
    };

    export type VueUiTablePageChangeEvent = {
        totalPages: number;
        itemsPerPage: number;
        currentPage: number;
        currentPageData: Array<Array<string | number>>;
    };

    export type VueUiTableEmitPageChange = VueUiTablePageChangeEvent;

    export type VueUiTableEmits = {
        pageChange: (payload: VueUiTableEmitPageChange) => void;
    };

    export const VueUiTable: DefineComponent<
        {
            config?: VueUiTableConfig;
            dataset: VueUiTableDataset;
        },
        {},
        {},
        {},
        {},
        {},
        {},
        VueUiTableEmits
    >;

    export type VueUiRatingDatasetDetailed = {
        [key: string]: number;
    };

    export type VueUiRatingDataset = {
        rating: number | VueUiRatingDatasetDetailed;
    };

    export type VueUiRatingConfig = {
        debug?: boolean;
        devHints?: DevHints;
        type?: 'star' | 'image';
        readonly?: boolean;
        from?: number;
        to?: number;
        useCursorPointer?: boolean;
        style?: {
            fontFamily?: string;
            animated?: boolean;
            itemSize?: number;
            backgroundColor?: string;
            star?: {
                activeColor?: string;
                borderColor?: string;
                borderWidth?: number;
                apexes?: number;
                inactiveColor?: string;
                useGradient?: boolean;
            };
            image?: {
                src?: string;
                inactiveOpacity?: number;
                alt?: string;
            };
            title?: {
                textAlign?: TextAlign;
                fontSize?: number;
                color?: string;
                bold?: boolean;
                text?: string;
                offsetY?: number;
                subtitle?: {
                    fontSize?: number;
                    color?: string;
                    bold?: boolean;
                    text?: string;
                    offsetY?: number;
                };
            };
            rating?: {
                show?: boolean;
                fontSize?: number;
                bold?: boolean;
                roundingValue?: number;
                position?: 'bottom' | 'top' | 'left' | 'right';
                offsetY?: number;
                offsetX?: number;
                formatter?: Formatter;
            };
            tooltip?: ChartTooltip & {
                offsetY?: number;
                bold?: boolean;
                roundingValue?: number;
                formatter?: Formatter;
                boxShadow?: string;
            };
        };
    };

    export type VueUiRatingLayerSlotProps = {
        focusedValue: number | undefined;
        hoveredValue: number | undefined;
        size: number;
        value: number;
    };

    export type VueUiRatingProps = {
        config?: VueUiRatingConfig;
        dataset: VueUiRatingDataset;
    };

    export type VueUiRatingEmits = {
        rate: (payload: number) => void;
    };

    const VueUiRatingBase: DefineComponent<
        VueUiRatingProps,
        {},
        {},
        {},
        {},
        {},
        {},
        VueUiRatingEmits
    >;

    export const VueUiRating: typeof VueUiRatingBase & {
        new (): {
            $slots: {
                ['layer-under']?: (
                    props: VueUiRatingLayerSlotProps,
                ) => VNodeChild;
                ['layer-above']?: (
                    props: VueUiRatingLayerSlotProps,
                ) => VNodeChild;
            };
        };
    };

    export type VueUiSmileyConfig = {
        debug?: boolean;
        devHints?: DevHints;
        readonly?: boolean;
        useCursorPointer?: boolean;
        style?: {
            fontFamily?: string;
            itemSize?: number;
            backgroundColor?: string;
            colors?: {
                activeReadonly?: [string, string, string, string, string];
                active?: [string, string, string, string, string];
                inactive?: [string, string, string, string, string];
            };
            icons?: {
                filled?: boolean;
                useGradient?: boolean;
            };
            title?: {
                textAlign?: TextAlign;
                fontSize?: number;
                color?: string;
                bold?: boolean;
                text?: string;
                offsetY?: number;
                paddingLeft?: number;
                paddingRight?: number;
                subtitle?: {
                    fontSize?: number;
                    color?: string;
                    bold?: boolean;
                    text?: string;
                    offsetY?: number;
                };
            };
            rating?: {
                show?: boolean;
                fontSize?: number;
                bold?: boolean;
                roundingValue?: number;
                position?: string;
                offsetY?: number;
                offsetX?: number;
                formatter?: Formatter;
            };
            tooltip?: ChartTooltip & {
                offsetY?: number;
                bold?: boolean;
                roundingValue?: number;
                formatter?: Formatter;
                boxShadow?: string;
            };
        };
    };

    export type VueUiSmileyProps = {
        config?: VueUiSmileyConfig;
        dataset: VueUiRatingDataset;
    };

    export type VueUiSmileyEmits = {
        rate: (payload: number) => void;
    };

    export const VueUiSmiley: DefineComponent<
        VueUiSmileyProps,
        {},
        {},
        {},
        {},
        {},
        {},
        VueUiSmileyEmits
    >;

    export type VueUiSkeletonConfig = {
        devHints?: DevHints;
        type?:
            | 'bar'
            | 'chestnut'
            | 'donut'
            | 'gauge'
            | 'line'
            | 'onion'
            | 'quadrant'
            | 'radar'
            | 'rating'
            | 'table'
            | 'verticalBar'
            | 'waffle'
            | 'heatmap'
            | 'candlestick'
            | 'pyramid'
            | 'wheel'
            | 'rings'
            | 'donutEvolution'
            | 'tiremarks'
            | 'molecule'
            | 'relationCircle'
            | 'thermometer'
            | 'sparkbar'
            | 'sparkStackbar'
            | 'sparkHistogram'
            | 'bar3d'
            | 'galaxy'
            | 'treemap'
            | 'stripPlot'
            | 'dumbbell'
            | 'parallelCoordinatePlot'
            | 'flow'
            | 'bullet'
            | 'historyPlot'
            | 'circlePack'
            | 'ridgeline'
            | 'chord';
        style?: {
            backgroundColor?: string;
            color?: string;
            animated?: boolean;
            maxHeight?: number;
            ridgeline?: {
                color?: string;
            };
            circlePack?: {
                color?: string;
            };
            historyPlot?: {
                color?: string;
            };
            bullet?: {
                color?: string;
            };
            flow?: {
                color?: string;
            };
            parallelCoordinatePlot?: {
                color?: string;
            };
            treemap?: {
                color?: string;
            };
            dumbbell?: {
                color?: string;
            };
            stripPlot?: {
                color?: string;
            };
            galaxy?: {
                color?: string;
            };
            bar3d?: {
                color?: string;
            };
            sparkline?: {
                color?: string;
                strokeWidth?: number;
            };
            sparkHistogram?: {
                color?: string;
            };
            sparkStackbar?: {
                color?: string;
            };
            sparkbar?: {
                color?: string;
            };
            thermometer?: {
                color?: string;
            };
            relationCircle?: {
                color?: string;
            };
            molecule?: {
                color?: string;
            };
            tiremarks?: {
                color?: string;
            };
            line?: {
                axis?: {
                    show?: boolean;
                    color?: string;
                    strokeWidth?: number;
                };
                path?: {
                    color?: string;
                    strokeWidth?: number;
                    showPlots?: boolean;
                };
            };
            donutEvolution?: {
                axis?: {
                    show?: boolean;
                    color?: string;
                    strokeWidth?: number;
                };
                donuts?: {
                    strokeWidth?: number;
                    color?: string;
                };
            };
            bar?: {
                axis?: {
                    show?: boolean;
                    color?: string;
                    strokeWidth?: number;
                };
                borderRadius?: number;
                color?: string;
                barWidth?: number;
            };
            chestnut?: {
                color?: string;
            };
            donut?: {
                color?: string;
                strokeWidth?: number;
            };
            onion?: {
                color?: string;
            };
            gauge?: {
                color?: string;
            };
            quadrant?: {
                grid?: {
                    color?: string;
                    strokeWidth?: number;
                };
                plots?: {
                    radius?: number;
                    color?: string;
                };
            };
            radar?: {
                grid?: {
                    color?: string;
                    strokeWidth?: number;
                };
                shapes?: {
                    color?: string;
                };
            };
            waffle?: {
                color?: string;
            };
            table?: {
                th?: {
                    color?: string;
                };
                td?: {
                    color?: string;
                    strokeWidth?: number;
                };
            };
            rating?: {
                useSmiley?: boolean;
                color?: string;
                filled?: boolean;
                strokeWidth?: number;
                maxWidth?: number;
            };
            verticalBar?: {
                axis?: {
                    show?: boolean;
                    color?: string;
                    strokeWidth?: number;
                };
                borderRadius?: number;
                color?: string;
            };
            heatmap?: {
                cellsX?: number;
                cellsY?: number;
                color?: string;
            };
            candlesticks?: {
                axis?: {
                    show?: boolean;
                    color?: string;
                    strokeWidth?: number;
                };
                candle?: {
                    color?: string;
                    strokeWidth?: number;
                };
            };
            pyramid?: {
                color?: string;
            };
            wheel?: {
                color?: string;
            };
            rings?: {
                color?: string;
            };
            chord?: { color?: string };
        };
    };

    export const VueUiSkeleton: DefineComponent<{
        config?: VueUiSkeletonConfig;
    }>;

    export type VueUiTableHeatmapDatasetItem = {
        name: string;
        values: Array<number | string | null>;
        color?: string;
        shape?:
            | 'circle'
            | 'triangle'
            | 'square'
            | 'diamond'
            | 'pentagon'
            | 'hexagon'
            | 'star';
    };

    export type VueUiTableHeatmapConfig = {
        debug?: boolean;
        devHints?: DevHints;
        theme?: Theme;
        style?: {
            backgroundColor?: string;
            color?: string;
            fontFamily?: string;
            shapeSize?: number;
            heatmapColors?: {
                useIndividualScale?: boolean;
                min?: string;
                max?: string;
            };
        };
        table?: {
            responsiveBreakpoint?: number;
            borderWidth?: number;
            showSum?: boolean;
            showAverage?: boolean;
            showMedian?: boolean;
            head?: {
                backgroundColor?: string;
                color?: string;
                values?: Array<number | string | Record<string, any>>;
            };
        };
        userOptions?: ChartUserOptions;
    };

    export type VueUiTableHeatmapHeadSlotProps = {
        value: number | string | Record<string, any>;
        isResponsive: boolean;
        rowIndex: number;
        type: 'number' | 'string' | 'object';
    };

    export type VueUiTableHeatmapRowTitleSlotProps = {
        value: string;
        isResponsive: boolean;
        rowIndex: number;
        colIndex: number;
        type: 'string';
    };

    export type VueUiTableHeatmapSumSlotProps = {
        value: number;
        rowIndex: number;
        isResponsive: boolean;
    };

    export type VueUiTableHeatmapAverageSlotProps = {
        value: number;
        rowIndex: number;
        isResponsive: boolean;
    };

    export type VueUiTableHeatmapMedianSlotProps = {
        value: number;
        rowIndex: number;
        isResponsive: boolean;
    };

    export type VueUiTableHeatmapCellSlotProps = {
        value: number;
        rowIndex: number;
        colIndex: number;
        type: 'number';
        isResponsive: boolean;
        color: string;
        textColor: string;
    };

    export type VueUiTableHeatmapProps = {
        config?: VueUiTableHeatmapConfig;
        dataset: VueUiTableHeatmapDatasetItem[];
    };

    const VueUiTableHeatmapBase: DefineComponent<VueUiTableHeatmapProps>;

    export type VueUiTableHeatmapExpose = {
        generatePdf(): void;
        generateCsv(): void;
        generateImage(): void;
    };

    export const VueUiTableHeatmap: typeof VueUiTableHeatmapBase & {
        new (): VueUiTableHeatmapExpose & {
            $slots: {
                ['custom-menu-before']?: () => VNodeChild;
                ['custom-menu-after']?: () => VNodeChild;
                menuIcon?: (props: VueUiMenuIconSlotProps) => VNodeChild;
                optionPdf?: () => VNodeChild;
                optionCsv?: () => VNodeChild;
                optionImg?: () => VNodeChild;
                optionFullscreen?: (
                    props: VueUiOptionFullscreenSlotProps,
                ) => VNodeChild;
                caption?: () => VNodeChild;
                head?: (props: VueUiTableHeatmapHeadSlotProps) => VNodeChild;
                rowTitle?: (
                    props: VueUiTableHeatmapRowTitleSlotProps,
                ) => VNodeChild;
                sum?: (props: VueUiTableHeatmapSumSlotProps) => VNodeChild;
                average?: (
                    props: VueUiTableHeatmapAverageSlotProps,
                ) => VNodeChild;
                median?: (
                    props: VueUiTableHeatmapMedianSlotProps,
                ) => VNodeChild;
                source?: () => VNodeChild;
                cell?: (props: VueUiTableHeatmapCellSlotProps) => VNodeChild;
            };
        };
    };

    export type VueUiAccordionConfig = {
        open?: boolean;
        maxHeight: number;
        useCursorPointer?: boolean;
        head?: {
            useArrowSlot?: boolean;
            backgroundColor?: string;
            color?: string;
            iconColor?: string;
            iconSize?: number;
            icon?: VueUiIconName;
            padding?: string;
        };
        body?: {
            backgroundColor?: string;
            color?: string;
        };
    };

    export const VueUiAccordion: DefineComponent<{
        config?: VueUiAccordionConfig;
    }>;

    export type VueUiQuickChartConfig = {
        annotatorPalette?: string[];
        devHints?: DevHints;
        skeletonConfig?: VueUiBuiltInSkeletonConfig<VueUiQuickChartConfig> | null;
        skeletonDataset?: VueUiBuiltInSkeletonDataset<VueUiQuickChartDataset> | null;
        debug?: boolean; // v3
        loading?: boolean; // v3
        a11y?: A11YConfig;
        transitions?: ChartTransitions;
        events?: {
            datapointEnter?: ChartEvent<object | object[]>;
            datapointLeave?: ChartEvent<object | object[]>;
            datapointClick?: ChartEvent<object | object[]>;
        };
        responsive?: boolean;
        theme?: Theme;
        axisLabelsFontSize?: number;
        backgroundColor?: string;
        barAnimated?: boolean;
        barGap?: number;
        barStrokeWidth?: number;
        blurOnHover?: boolean;
        chartIsBarUnderDatasetLength?: number;
        color?: string;
        customPalette?: string[];
        dataLabelFontSize?: number;
        dataLabelRoundingPercentage?: number;
        dataLabelRoundingValue?: number;
        donutCurvedMarkers?: boolean; // v3
        donutHideLabelUnderPercentage?: number;
        donutLabelMarkerStrokeWidth?: number;
        donutRadiusRatio?: number;
        donutShowTotal?: boolean;
        donutStrokeWidth?: number;
        donutStroke?: string; // v3
        donutThicknessRatio?: number;
        donutTotalLabelFontSize?: number;
        donutTotalLabelOffsetY?: number;
        donutTotalLabelText?: string;
        donutUseShadow?: boolean;
        donutShadowColor?: string;
        fontFamily?: string;
        formatter?: Formatter;
        height?: number | null;
        legendFontSize?: number;
        legendIcon?: VueUiIconName;
        legendIconSize?: number;
        legendPosition?: 'bottom' | 'top';
        showLegendSelectAllToggle?: boolean;
        legendSelectAllToggleBackgroundColor?: string;
        legendSelectAllToggleColor?: string;
        lineAnimated?: boolean;
        lineSmooth?: boolean;
        lineStrokeWidth?: number;
        paletteStartIndex?: number;
        showDataLabels?: boolean;
        showLegend?: boolean;
        showTooltip?: boolean;
        showUserOptions?: boolean;
        title?: string;
        titleBold?: boolean;
        titleFontSize?: number;
        titleTextAlign?: TextAlign;
        tooltipTeleportTo?: string;
        tooltipBackgroundOpacity?: number;
        tooltipCustomFormat?: any;
        tooltipBorderRadius?: number;
        tooltipBorderColor?: string;
        tooltipBorderWidth?: number;
        tooltipFontSize?: number;
        tooltipPosition?: TooltipPosition;
        tooltipOffsetX?: number;
        tooltipOffsetY?: number;
        tooltipSmooth?: boolean;
        tooltipSmoothForce?: number;
        tooltipSmoothSnapThreshold?: number;
        tooltipBackdropFilter?: boolean;
        useCustomLegend?: boolean;
        useCursorPointer?: boolean;
        valuePrefix?: string;
        valueSuffix?: string;
        width?: number | null;
        xAxisLabel?: string;
        xyAxisStroke?: string;
        xyAxisStrokeWidth?: number;
        xyGridStroke?: string;
        xyGridStrokeWidth?: number;
        xyHighlighterColor?: string;
        xyHighlighterOpacity?: number;
        xyLabelsXFontSize?: number;
        xyLabelsYFontSize?: number;
        xyPaddingBottom?: number;
        xyPaddingLeft?: number;
        xyPaddingRight?: number;
        xyPaddingTop?: number;
        xyPeriods?: Array<number | string>;
        datetimeFormatter?: AxisDateFormatter;
        xyPeriodLabelsRotation?: number;
        xyPeriodLabelsAutoRotate?: {
            // v3
            enable?: boolean; // v3
            angle?: number; // v3
        };
        xyPeriodsShowOnlyAtModulo?: boolean;
        xyPeriodsModulo?: number;
        xyScaleSegments?: number;
        xyShowAxis?: boolean;
        xyShowGrid?: boolean;
        xyShowScale?: boolean;
        yAxisLabel?: string;
        zoomXy?: boolean;
        zoomXyAutoFit?: boolean;
        zoomColor?: string;
        zoomHighlightColor?: string;
        zoomFontSize?: number;
        zoomUseResetSlot?: boolean;
        zoomMinimap?: ZoomMinimap;
        zoomStartIndex?: number | null;
        zoomEndIndex?: number | null;
        zoomEnableRangeHandles?: boolean;
        zoomEnableSelectionDrag?: boolean;
        zoomCompact?: boolean;
        zoomFocusOnDrag?: boolean;
        zoomFocusRangeRatio?: number;
        zoomMaxWidth?: number | null;
        dragToZoom?: ZoomOnChart;
        userOptionsPosition?: 'right' | 'left';
        userOptionsAnnotator?: ChartUserOptions['annotator'];
        userOptionsButtons?: {
            tooltip?: boolean;
            pdf?: boolean;
            img?: boolean;
            fullscreen?: boolean;
            annotator?: boolean;
            svg?: boolean;
            altCopy?: boolean;
        };
        userOptionsButtonTitles?: {
            open?: string;
            close?: string;
            tooltip?: string;
            pdf?: string;
            img?: string;
            fullscreen?: string;
            annotator?: string;
            svg?: string;
            altCopy?: string;
        };
        userOptionsPrint?: {
            scale?: number;
            /** @deprecated PDF exports always fit on one page. */
            overflowTolerance?: number;
            orientation?: 'auto' | 'l' | 'p';
        };
        userOptionsCallbacks?: {
            tooltip?: null | (() => void);
            pdf?: null | ((chart?: HTMLElement) => void);
            img?: null | ((base64?: string) => void);
            fullscreen?: null | (() => void);
            annotator?: null | (() => void);
            svg?:
                | null
                | (({
                      blob,
                      url,
                      text,
                      dataUrl,
                  }: {
                      blob: Blob;
                      url: URL;
                      text: string;
                      dataUrl: string;
                  }) => void);
            altCopy?:
                | null
                | ((
                      args: AltCopyArgs<
                          VueUiQuickChartFormattedDataset,
                          VueUiQuickChartConfig
                      >,
                  ) => void);
        };
        showUserOptionsOnChartHover?: boolean;
        keepUserOptionsStateOnChartLeave?: boolean;
    };

    export type VueUiQuickChartDatasetObjectItem = {
        [key: string]: string | number | Array<number | null>;
    };

    export type VueUiQuickChartDataset =
        | Array<number | null>
        | VueUiQuickChartDatasetObjectItem
        | VueUiQuickChartDatasetObjectItem[];

    export type VueUiQuickChartExpose = {
        getImage(options?: { scale?: number }): GetImagePromise;
        generateImage(): void;
        generatePdf(): void;
        generateSvg(): void;
        toggleAnnotator(): void;
        toggleFullscreen(): void;
        toggleTooltip(): void;
        setZoomState(state: VueUiZoomState): void;
        resetZoom(): void;
    };

    export type VueUiQuickChartFormattedDataset = {
        bar: null | {
            absoluteZero: number;
            dataset: Array<{
                values: number[];
                absoluteValues: number[];
                absoluteIndices: number[];
                name: string;
                color: string;
                id: string;
                coordinates: Array<{
                    x: number;
                    y: number;
                    height: number;
                    value: number;
                    width: number;
                }>;
            }>;
            absoluteDataset: Array<{
                values: number[];
                absoluteValues: number[];
                absoluteIndices: number[];
                name: string;
                color: string;
                id: string;
                coordinates: Array<{
                    x: number;
                    y: number;
                    height: number;
                    value: number;
                    width: number;
                }>;
            }>;
            legend: Array<{
                values: number[];
                absoluteValues: number[];
                absoluteIndices: number[];
                name: string;
                color: string;
                id: string;
                coordinates: Array<{
                    x: number;
                    y: number;
                    height: number;
                    value: number;
                    width: number;
                }>;
            }>;
            drawingArea: {
                left: number;
                top: number;
                right: number;
                bottom: number;
                width: number;
                height: number;
            };
            extremes: {
                max: number;
                min: number;
                maxSeries: number;
            };
            slotSize: number;
            yLabels: Array<{ x: number; y: number; value: number }>;
        };
        donut: null | {
            dataset: Array<{
                NAME: string;
                VALUE: number;
                value: number;
                name: string;
                id: string;
                color: string;
                immutableValue: number;
                proportion: number;
                absoluteValue: number;
                shape: Shape;
            }>;
            legend: Array<{
                NAME: string;
                VALUE: number;
                value: number;
                name: string;
                id: string;
                color: string;
                immutableValue: number;
                proportion: number;
                absoluteValue: number;
                shape: Shape;
            }>;
            drawingArea: {
                centerX: number;
                centerY: number;
            };
            total: number;
            cx: number;
            cy: number;
            radius: number;
            chart: Array<{
                arcSlice: string;
                cx: number;
                cy: number;
                NAME: string;
                VALUE: number;
                value: number;
                name: string;
                id: string;
                color: string;
                immutableValue: number;
                proportion: number;
                ratio: number;
                path: string;
                startX: number;
                startY: number;
                endX: number;
                endY: number;
                separator: {
                    x: number;
                    y: number;
                };
                firstSeparator: {
                    x: number;
                    y: number;
                };
                center: {
                    startX: number;
                    startY: number;
                    endX: number;
                    endY: number;
                    path: string;
                };
            }>;
        };
        line: null | {
            absoluteZero: number;
            dataset: Array<{
                values: number[];
                absoluteValues: number[];
                absoluteIndices: number[];
                name: string;
                color: string;
                shape: Shape;
                coordinates: Array<{ x: number; y: number; value: number }>;
                linePath: string;
            }>;
            legend: Array<{
                values: number[];
                absoluteValues: number[];
                absoluteIndices: number[];
                name: string;
                color: string;
                shape: Shape;
                coordinates: Array<{ x: number; y: number; value: number }>;
                linePath: string;
            }>;
            drawingArea: {
                left: number;
                top: number;
                right: number;
                bottom: number;
                width: number;
                height: number;
            };
            extremes: {
                max: number;
                min: number;
                maxSeries: number;
            };
            slotSize: number;
            yLabels: Array<{ x: number; y: number; value: number }>;
        };
    };

    type NonNull<T> = T extends null ? never : T;

    type VueUiQuickChartLegendSource = NonNull<
        VueUiQuickChartFormattedDataset['bar' | 'donut' | 'line']
    >['legend'][number];

    export type VueUiQuickChartLegend = VueUiQuickChartLegendSource & {
        segregate: () => void;
        isSegregated: boolean;
    };

    export type VueUiQuickChartLegendSlotProps = {
        legend: VueUiQuickChartLegend;
    };

    export type VueUiQuickChartTooltipSlotProps = {
        config: VueUiQuickChartConfig;
        datapoint: Array<Record<string, any>> | Record<string, any>; // It's 23:34 and I'm feeling lazy
        dataset: Array<Record<string, any>> | Record<string, any>;
        seriesIndex: number;
    };

    export type VueUiQuickChartProps = {
        config?: VueUiQuickChartConfig;
        dataset: VueUiQuickChartDataset;
        zoomState?: VueUiZoomState; // synced (for line & bar types)
    };

    export type VueUiQuickChartEmitSelectLegend = VueUiQuickChartLegendSource[];

    export type VueUiQuickChartEmitSelectDatapoint = VueUiQuickChartDataset;

    export type VueUiQuickChartEmitCopyAlt = {
        config: VueUiQuickChartConfig;
        dataset: VueUiQuickChartFormattedDataset;
    };

    export type VueUiQuickChartEmits = {
        selectLegend: (payload: VueUiQuickChartEmitSelectLegend) => void;
        selectDatapoint: (payload: VueUiQuickChartEmitSelectDatapoint) => void;
        copyAlt: (payload: VueUiQuickChartEmitCopyAlt) => void;
        zoomStart: (payload: VueUiEmitZoom) => void;
        zoomEnd: (payload: VueUiEmitZoom) => void;
        zoomReset: () => void;
        'update:zoomState': (state: VueUiZoomState) => void;
    };

    const VueUiQuickChartBase: DefineComponent<
        VueUiQuickChartProps,
        {},
        {},
        {},
        {},
        {},
        {},
        VueUiQuickChartEmits
    >;

    export const VueUiQuickChart: typeof VueUiQuickChartBase & {
        new (): VueUiQuickChartExpose & {
            $slots: CommonAnnotatorSlots & {
                ['custom-menu-before']?: () => VNodeChild;
                ['custom-menu-after']?: () => VNodeChild;
                menuIcon?: (props: VueUiMenuIconSlotProps) => VNodeChild;
                optionTooltip?: () => VNodeChild;
                optionPdf?: () => VNodeChild;
                optionImg?: () => VNodeChild;
                optionSvg?: () => VNodeChild;
                optionFullscreen?: (
                    props: VueUiOptionFullscreenSlotProps,
                ) => VNodeChild;
                optionAltCopy?: () => VNodeChild;
                optionAnnotator?: (
                    props: VueUiOptionAnnotatorSlotProps,
                ) => VNodeChild;
                ['chart-background']?: () => VNodeChild;
                hint?: (
                    props: VueUiKeyboardNavigationHintSlotProps,
                ) => VNodeChild;
                watermark?: (props: VueUiWatermarkSlotProps) => VNodeChild;
                ['reset-action']?: (
                    props: VueUiResetActionSlotProps,
                ) => VNodeChild;
                source?: () => VNodeChild;
                legend?: (props: VueUiQuickChartLegendSlotProps) => VNodeChild;
                ['tooltip-before']?: (
                    props: VueUiQuickChartTooltipSlotProps,
                ) => VNodeChild;
                tooltip?: (
                    props: VueUiQuickChartTooltipSlotProps,
                ) => VNodeChild;
                ['tooltip-after']?: (
                    props: VueUiQuickChartTooltipSlotProps,
                ) => VNodeChild;
                skeleton?: () => VNodeChild;
            };
        };
    };

    export type VueUiCursorConfig = {
        bubbleEffect?: boolean;
        bubbleEffectColor?: string;
        bubbleEffectOpacity?: number;
        centerCircleColor?: string;
        centerCircleDasharray?: number;
        centerCircleOpacity?: number;
        centerCircleRadius?: number;
        centerCircleStroke?: string;
        centerCircleStrokeWidth?: number;
        coordinatesColor?: string;
        coordinatesFontSize?: number;
        coordinatesOffset?: number;
        crosshairDasharray?: number;
        crosshairStroke?: string;
        crosshairStrokeWidth?: number;
        intersectCirclesFill?: string;
        intersectCirclesRadius?: number;
        isLoading?: boolean;
        parentId?: string;
        showCenterCircle?: boolean;
        showCoordinates?: boolean;
        showCrosshair?: boolean;
        showIntersectCircles?: boolean;
        useWaveOnClick?: boolean;
    };

    export const VueUiCursor: DefineComponent<{
        config?: VueUiCursorConfig;
    }>;

    export type VueUiSparkTrendConfig = {
        devHints?: DevHints;
        skeletonConfig?: VueUiBuiltInSkeletonConfig<VueUiSparkTrendConfig> | null;
        skeletonDataset?: VueUiBuiltInSkeletonDataset<
            Array<number | null>
        > | null;
        debug?: boolean; // v3
        loading?: boolean; // v3
        responsive?: boolean; // v3
        theme?: Theme;
        downsample?: {
            threshold?: number;
        };
        style?: {
            backgroundColor?: string;
            fontFamily?: string;
            width?: number; // v3
            height?: number; // v3
            animation?: {
                show?: boolean;
                animationFrames?: number;
            };
            line?: {
                stroke?: string;
                strokeWidth?: number;
                strokeLinecap?: 'round' | 'butt' | 'square';
                strokeLinejoin?:
                    | 'arcs'
                    | 'bevel'
                    | 'miter'
                    | 'miter-clip'
                    | 'round';
                smooth?: boolean;
                useColorTrend?: boolean;
            };
            area?: {
                show?: boolean;
                useGradient?: boolean;
                opacity?: number;
            };
            dataLabel?: {
                show?: boolean;
                useColorTrend?: boolean;
                color?: string;
                fontSize?: number;
                bold?: boolean;
                prefix?: string;
                suffix?: string;
                rounding?: number;
                formatter?: Formatter;
            };
            trendLabel?: {
                trendType?: 'global' | 'n-1' | 'lastToFirst';
                useColorTrend?: boolean;
                color?: string;
                fontSize?: number;
                bold?: boolean;
                rounding?: number;
            };
            arrow?: {
                colors?: {
                    positive?: string;
                    neutral?: string;
                    negative?: string;
                };
            };
            padding?: ChartPadding;
        };
    };

    export type VueUiSparkTrendProps = {
        dataset: Array<number | null>;
        config?: VueUiSparkTrendConfig;
    };

    const VueUiSparkTrendBase: DefineComponent<VueUiSparkTrendProps>;

    export const VueUiSparkTrend: typeof VueUiSparkTrendBase & {
        new (): {
            $slots: {
                ['chart-background']?: () => VNodeChild;
                source?: () => VNodeChild;
                skeleton?: () => VNodeChild;
            };
        };
    };

    export type VueUiStripPlotConfig = {
        devHints?: DevHints;
        skeletonConfig?: VueUiBuiltInSkeletonConfig<VueUiStripPlotConfig> | null;
        skeletonDataset?: VueUiBuiltInSkeletonDataset<
            VueUiStripPlotDataset[]
        > | null;
        debug?: boolean; // v3
        loading?: boolean; // v3
        responsive?: boolean;
        a11y?: A11YConfig;
        transitions?: ChartTransitions;
        events?: {
            // v3
            datapointEnter?: VueUiStripPlotEvent; // v3
            datapointLeave?: VueUiStripPlotEvent; // v3
            datapointClick?: VueUiStripPlotEvent; // v3
        };
        responsiveProportionalSizing?: boolean;
        theme?: Theme;
        customPalette?: string[];
        useCssAnimation?: boolean;
        userOptions?: ChartUserOptions<
            VueUiStripPlotSeriesItem,
            VueUiStripPlotConfig
        >;
        table?: {
            show?: boolean;
            useDialog?: boolean;
            responsiveBreakpoint?: number;
            columnNames?: {
                series?: string;
                value?: string;
            };
            th?: ChartTableCell;
            td?: ChartTableCell & {
                roundingValue?: number;
            };
        };
        style?: {
            fontFamily?: string;
            chart?: {
                backgroundColor?: string;
                color?: string;
                height?: number;
                width?: number; // v3
                // stripWidth?: number; // v3 deprecated
                padding?: ChartPadding;
                grid?: {
                    show?: boolean;
                    stroke?: string;
                    strokeWidth?: number;
                    scaleSteps?: number;
                    scaleMin?: number;
                    scaleMax?: number;
                    horizontalGrid?: {
                        show?: boolean;
                        stroke?: string;
                        strokeWidth?: number;
                        strokeDasharray?: number;
                    };
                    verticalGrid?: {
                        show?: boolean;
                        stroke?: string;
                        strokeWidth?: number;
                        strokeDasharray?: number;
                    };
                };
                plots?: {
                    opacity?: number;
                    radius?: number;
                    stroke?: string;
                    strokeWidth?: number;
                    shape?: Shape;
                    gradient?: {
                        show?: boolean;
                        intensity?: number;
                    };
                };
                violin?: {
                    widthRatio?: number;
                    strokeWidth?: number;
                    opacity?: number;
                    strokeOpacity?: number;
                    useSerieColor?: boolean;
                    stroke?: string;
                    fill?: string;
                    boxPlot?: {
                        show?: boolean;
                        widthRatio?: number;
                        useSerieColor?: boolean;
                        color?: string;
                        medianCircleRadiusRatio?: number;
                        medianCircleFill?: string;
                    };
                    tooltipLabels?: {
                        upperAdjacent?: string;
                        q3?: string;
                        median?: string;
                        q1?: string;
                        lowerAdjacent?: string;
                        iqr?: string;
                        count?: string;
                    };
                };
                labels?: {
                    prefix?: string;
                    suffix?: string;
                    formatter?: Formatter;
                    bestPlotLabel?: {
                        show?: boolean;
                        showValue?: boolean;
                        fontSize?: number;
                        color?: string;
                        rounding?: number;
                        offsetY?: number;
                    };
                    axis?: {
                        xLabel?: string;
                        xLabelOffsetY?: number;
                        yLabel?: string;
                        yLabelOffsetX?: number;
                        fontSize?: number;
                        color?: string;
                    };
                    xAxisLabels?: {
                        show?: boolean;
                        color?: string;
                        fontSize?: number;
                        offsetY?: number;
                        rotation?: number; // v3
                        autoRotate?: {
                            // v3
                            enable?: boolean; // v3
                            angle?: number; // v3
                        };
                    };
                    yAxisLabels?: {
                        show?: boolean;
                        color?: string;
                        fontSize?: number;
                        rounding?: number;
                        offsetX?: number;
                    };
                };
                title?: ChartTitle;
                tooltip?: ChartTooltip & {
                    roundingValue?: number;
                    customFormat?:
                        | null
                        | ((
                              params: VueUiTooltipParams<
                                  | VueUiStripPlotDatapoint
                                  | VueUiStripPlotBoxPlot,
                                  VueUiStripPlotSeriesItem[],
                                  VueUiStripPlotConfig
                              >,
                          ) => string);
                };
            };
        };
        type?: 'classic' | 'scatter' | 'violin';
    };

    export type VueUiStripPlotDatapoint = {
        color: string;
        id: string;
        name: string;
        parentId: string;
        parentIndex: number;
        parentName: string;
        plotIndex: number;
        value: number;
        x: number;
        y: number;
    };

    export type VueUiStripPlotSeriesItem = Array<{
        color: string;
        id: string;
        name: string;
        plots: Array<Partial<VueUiStripPlotDatapoint>>;
    }>;

    export type VueUiStripPlotDatasetItem = {
        name: string;
        value: number;
    };

    export type VueUiStripPlotDataset = {
        name: string;
        plots: VueUiStripPlotDatasetItem[];
    };

    export type VueUiStripPlotExpose = {
        getData(): Promise<
            Array<{
                color: string;
                id: string;
                name: string;
                plots: Array<{
                    color: string;
                    id: string;
                    name: string;
                    parentId: string;
                    value: number;
                    x: number;
                }>;
            }>
        >;
        getImage(options?: { scale?: number }): GetImagePromise;
        generatePdf(): void;
        generateCsv(): void;
        generateImage(): void;
        generateSvg(): void;
        toggleTable(): void;
        toggleTooltip(): void;
        toggleLabels(): void;
        toggleAnnotator(): void;
        toggleFullscreen(): void;
    };

    export type VueUiStripPlotSvgSlotProps = {
        svg: {
            absoluteHeight: number;
            bottom: number;
            height: number;
            isPrintingImg: boolean;
            isPrintingSvg: boolean;
            left: number;
            right: number;
            stripWidth: number;
            top: number;
            width: number;
        };
    };

    export type VueUiStripPlotBoxPlot = {
        id: string;
        color: string;
        boxPlotColor: string;
        name: string;
        count: number;
        lowerAdjacent: number;
        q1: number;
        median: number;
        q3: number;
        upperAdjacent: number;
        iqr: number;
        lowerFence: number;
        upperFence: number;
        centerX: number;
        boxLeft: number;
        boxWidth: number;
        q1Y: number;
        medianY: number;
        q3Y: number;
        lowerY: number;
        upperY: number;
    };

    export type VueUiStripPlotTooltipSlotProps = {
        config: VueUiStripPlotConfig;
        datapoint: VueUiStripPlotDatapoint | undefined;
        series: VueUiStripPlotSeriesItem;
        seriesIndex: number;
        boxPlot: VueUiStripPlotBoxPlot;
    };

    export type VueUiStripPlotProps = {
        config?: VueUiStripPlotConfig;
        dataset: VueUiStripPlotDataset[];
    };

    export type VueUiStripPlotEmitSelectDatapoint = VueUiStripPlotDatapoint;

    export type VueUiStripPlotEmitCopyAlt = {
        config: VueUiStripPlotConfig;
        dataset: VueUiStripPlotSeriesItem;
    };

    export type VueUiStripPlotEmits = {
        selectDatapoint: (payload: VueUiStripPlotEmitSelectDatapoint) => void;
        copyAlt: (payload: VueUiStripPlotEmitCopyAlt) => void;
    };

    const VueUiStripPlotBase: DefineComponent<
        VueUiStripPlotProps,
        {},
        {},
        {},
        {},
        {},
        {},
        VueUiStripPlotEmits
    >;

    export const VueUiStripPlot: typeof VueUiStripPlotBase & {
        new (): VueUiStripPlotExpose & {
            $slots: CommonAnnotatorSlots & {
                ['custom-menu-before']?: () => VNodeChild;
                ['custom-menu-after']?: () => VNodeChild;
                menuIcon?: (props: VueUiMenuIconSlotProps) => VNodeChild;
                optionTooltip?: () => VNodeChild;
                optionPdf?: () => VNodeChild;
                optionCsv?: () => VNodeChild;
                optionImg?: () => VNodeChild;
                optionSvg?: () => VNodeChild;
                optionTable?: () => VNodeChild;
                optionLabels?: () => VNodeChild;
                optionFullscreen?: (
                    props: VueUiOptionFullscreenSlotProps,
                ) => VNodeChild;
                optionAltCopy?: () => VNodeChild;
                optionAnnotator?: (
                    props: VueUiOptionAnnotatorSlotProps,
                ) => VNodeChild;
                ['chart-background']?: () => VNodeChild;
                svg?: (props: VueUiStripPlotSvgSlotProps) => VNodeChild;
                'svg-underlayer'?: (
                    props: VueUiStripPlotSvgSlotProps,
                ) => VNodeChild;
                hint?: (
                    props: VueUiKeyboardNavigationHintSlotProps,
                ) => VNodeChild;
                watermark?: (props: VueUiWatermarkSlotProps) => VNodeChild;
                source?: () => VNodeChild;
                skeleton?: () => VNodeChild;
                ['tooltip-before']?: (
                    props: VueUiStripPlotTooltipSlotProps,
                ) => VNodeChild;
                tooltip?: (props: VueUiStripPlotTooltipSlotProps) => VNodeChild;
                ['tooltip-after']?: (
                    props: VueUiStripPlotTooltipSlotProps,
                ) => VNodeChild;
            };
        };
    };

    export type VueUiDumbbellConfigLabel = {
        color?: string;
        fontSize?: number;
        offsetY?: number;
        rounding?: number;
        show?: boolean;
    };

    export type VueUiDumbbellDatapoint = {
        [key: string]: unknown;
        centerX: number;
        end: number | null;
        endVal: number;
        endX: number;
        evaluationColor: string;
        evaluationGrad: string;
        id: string;
        isNegative: boolean;
        isNeutral: boolean;
        isPositive: boolean;
        name: string;
        start: number | null;
        startX: number;
        y: number;
    };

    export type VueUiDumbbellConfig = {
        devHints?: DevHints;
        skeletonDataset?: VueUiBuiltInSkeletonDataset<
            VueUiDumbbellDataset[]
        > | null;
        skeletonConfig?: VueUiBuiltInSkeletonConfig<VueUiDumbbellConfig> | null;
        debug?: boolean; // v3
        loading?: boolean; // v3
        responsive?: boolean;
        a11y?: A11YConfig;
        events?: {
            // v3
            datapointEnter?: VueUiDumbbellEvent; // v3
            datapointLeave?: VueUiDumbbellEvent; // v3
            datapointClick?: VueUiDumbbellEvent; // v3
        };
        theme?: Theme;
        useAnimation?: boolean;
        animationSpeed?: number;
        userOptions?: ChartUserOptions<
            VueUiDumbbellDatapoint[],
            VueUiDumbbellConfig
        >;
        style?: {
            fontFamily?: string;
            chart?: {
                backgroundColor?: string;
                color?: string;
                width?: number;
                rowHeight?: number;
                padding?: ChartPadding;
                plots?: {
                    startColor?: string;
                    endColor?: string;
                    evaluationColors?: {
                        // v3
                        enable?: boolean; // v3
                        positive?: string; // v3
                        negative?: string; // v3
                        neutral?: string; // v3
                    };
                    radius?: number;
                    stroke?: string;
                    strokeWidth?: number;
                    link?: {
                        strokeWidth?: number;
                        type?: 'curved' | 'line';
                    };
                    gradient?: {
                        show?: boolean;
                        intensity?: number;
                    };
                };
                grid?: {
                    strokeWidth?: number;
                    scaleSteps?: number;
                    scaleMin?: number | null; // v3
                    scaleMax?: number | null; // v3
                    horizontalGrid?: {
                        show?: boolean;
                        stroke?: string;
                        strokeWidth?: number;
                        strokeDasharray?: number;
                    };
                    verticalGrid?: {
                        show?: boolean;
                        stroke?: string;
                        strokeWidth?: number;
                        strokeDasharray?: number;
                    };
                };
                comparisonLines?: {
                    // v3
                    show?: boolean; // v3
                    strokeWidth?: number; // v3
                    strokeDasharray?: number; // v3
                    showRect?: boolean; // v3
                    rectColor?: string; // v3
                    rectOpacity?: number; // v3
                    showLabel?: boolean; // v3
                    labelColor?: string; // v3
                    labelFontSize?: number; // v3
                }; // v3
                highlighter?: {
                    // v3
                    color?: string; // v3
                    opacity?: number; // v3
                };
                labels?: {
                    prefix?: string;
                    suffix?: string;
                    formatter?: Formatter;
                    yAxisLabels?: {
                        bold?: boolean;
                        color?: string;
                        fontSize?: number;
                        offsetX?: number;
                        rounding?: number;
                        show?: boolean;
                        showProgression?: boolean;
                        formatter?: Formatter; // v3
                    };
                    axis?: {
                        // v3
                        yLabel?: string; // v3
                        yLabelOffsetX?: number; // v3
                        xLabel?: string; // v3
                        xLabelOffsetY?: number; // v3
                        fontSize?: number; // v3
                        color?: string; // v3
                    };
                    xAxisLabels?: VueUiDumbbellConfigLabel & {
                        bold?: boolean;
                        rotation?: number; // v3
                        autoRotate?: {
                            // v3
                            enable?: boolean; // v3
                            angle?: number; // v3
                        };
                    };
                    startLabels?: VueUiDumbbellConfigLabel & {
                        useStartColor?: boolean;
                        useEvaluationColor?: boolean; // v3
                    };
                    endLabels?: VueUiDumbbellConfigLabel & {
                        useEndColor?: boolean;
                        useEvaluationColor?: boolean;
                    };
                };
                legend?: ChartBaseLegend & {
                    backgroundColor?: string;
                    labelStart?: string;
                    labelEnd?: string;
                    labelPositive?: string; // v3
                    labelNegative?: string; // v3
                    labelNeutral?: string; // v3
                    position?: 'bottom' | 'top';
                };
                title?: ChartTitle;
            };
        };
        table?: {
            show?: boolean;
            useDialog?: boolean;
            responsiveBreakpoint?: number;
            columnNames?: {
                series?: string;
                start?: string;
                end?: string;
                progression?: string;
            };
            th?: ChartTableCell;
            td?: ChartTableCell & {
                roundingValue?: number;
                roundingPercentage?: number;
            };
        };
    };

    export type VueUiDumbbellDataset = {
        [key: string]: unknown;
        name: string;
        start: number | null;
        end: number | null;
    };

    export type VueUiDumbbellExpose = {
        getData(): Promise<
            Array<{
                end: number | null;
                id: string;
                name: string;
                start: number | null;
            }>
        >;
        getImage(options?: { scale?: number }): GetImagePromise;
        generatePdf(): void;
        generateCsv(): void;
        generateImage(): void;
        generateSvg(): void;
        toggleTable(): void;
        toggleAnnotator(): void;
        toggleFullscreen(): void;
    };

    export type VueUiDumbbellSvgSlotProps = {
        svg: {
            left: number;
            right: number;
            top: number;
            bottom: number;
            width: number;
            height: number;
            rowHeight: number;
            absoluteHeight: number;
            widthPlotReference: number;
            isPrintingImg: boolean;
            isPrintingSvg: boolean;
        };
    };

    export type VueUiDumbbellLegendItem = {
        color: string;
        name: string;
    };

    export type VueUiDumbbellLegendSlotProps = {
        legend: VueUiDumbbellLegendItem[];
    };

    export type VueUiDumbbellProps = {
        config?: VueUiDumbbellConfig;
        dataset: VueUiDumbbellDataset[];
    };

    export type VueUiDumbbellEmitSelectDatapoint = VueUiDumbbellDatapoint & {
        seriesIndex: number;
    };

    export type VueUiDumbbellEmitCopyAlt = {
        config: VueUiDumbbellConfig;
        dataset: VueUiDumbbellDatapoint[];
    };

    export type VueUiDumbbellEmits = {
        selectDatapoint: (payload: VueUiDumbbellEmitSelectDatapoint) => void;
        copyAlt: (payload: VueUiDumbbellEmitCopyAlt) => void;
    };

    const VueUiDumbbellBase: DefineComponent<
        VueUiDumbbellProps,
        {},
        {},
        {},
        {},
        {},
        {},
        VueUiDumbbellEmits
    >;

    export const VueUiDumbbell: typeof VueUiDumbbellBase & {
        new (): VueUiDumbbellExpose & {
            $slots: CommonAnnotatorSlots & {
                ['custom-menu-before']?: () => VNodeChild;
                ['custom-menu-after']?: () => VNodeChild;
                menuIcon?: (props: VueUiMenuIconSlotProps) => VNodeChild;
                optionPdf?: () => VNodeChild;
                optionCsv?: () => VNodeChild;
                optionImg?: () => VNodeChild;
                optionSvg?: () => VNodeChild;
                optionTable?: () => VNodeChild;
                optionFullscreen?: (
                    props: VueUiOptionFullscreenSlotProps,
                ) => VNodeChild;
                optionAnnotator?: (
                    props: VueUiOptionAnnotatorSlotProps,
                ) => VNodeChild;
                optionAltCopy?: () => VNodeChild;
                ['chart-background']?: () => VNodeChild;
                svg?: (props: VueUiDumbbellSvgSlotProps) => VNodeChild;
                'svg-underlayer'?: (
                    props: VueUiDumbbellSvgSlotProps,
                ) => VNodeChild;
                hint?: (
                    props: VueUiKeyboardNavigationHintSlotProps,
                ) => VNodeChild;
                watermark?: (props: VueUiWatermarkSlotProps) => VNodeChild;
                legend?: (props: VueUiDumbbellLegendSlotProps) => VNodeChild;
                source?: () => VNodeChild;
                skeleton?: () => VNodeChild;
            };
        };
    };

    export type VueUiWordCloudDatasetItem = {
        [key: string]: any;
        name: string;
        value: number;
        color?: string;
    };

    export type VueUiWordCloudDatapoint = {
        [key: string]: any;
        angle: number;
        color: string;
        fontSize: number;
        height: number;
        id: string;
        maxX: number;
        maxY: number;
        minX: number;
        minY: number;
        name: string;
        value: number;
        width: number;
        x: number;
        y: number;
    };

    export type VueUiWordCloudConfig = {
        devHints?: DevHints;
        skeletonConfig?: VueUiBuiltInSkeletonConfig<VueUiWordCloudConfig> | null;
        skeletonDataset?: VueUiBuiltInSkeletonDataset<
            VueUiWordCloudDatasetItem[] | string
        > | null;
        debug?: boolean; // v3
        loading?: boolean; // v3
        responsive?: boolean;
        a11y?: A11YConfig;
        events?: {
            // v3
            datapointEnter?: VueUiWordCloudEvent; // v3
            datapointLeave?: VueUiWordCloudEvent; // v3
            datapointClick?: VueUiWordCloudEvent; // v3
        };
        theme?: string;
        customPalette?: string[];
        userOptions?: ChartUserOptions<
            VueUiWordCloudDatapoint[],
            VueUiWordCloudConfig
        >;
        useCssAnimation?: boolean;
        animationDelayMs?: number; // deprectated
        strictPixelPadding?: boolean;
        /** @deprecated Retained for compatibility; glyph packing uses one placement strategy. */
        quality?: 'fast' | 'balanced' | 'precise';
        style?: {
            fontFamily?: string;
            chart?: {
                backgroundColor?: string;
                color?: string;
                height?: number;
                width?: number;
                zoom?: Omit<ChartZoom, 'fontSize' | 'maxWidth'>;
                controls?: ChartZoomControls;
                words?: {
                    maxFontSize?: number;
                    minFontSize?: number;
                    bold?: boolean;
                    proximity?: number;
                    /** Allowed word rotations in degrees. Default: [0]. */
                    angles?: number[];
                    /** Pick seeded random angles rather than alternating. Default: false. */
                    randomizeAngles?: boolean;
                    /** Scatter from 0 (centered) to 1 (full canvas). Default: 0.2. */
                    randomness?: number;
                    /** Seed for reproducible layouts and angle choices. Default: 42. */
                    seed?: number;
                    packingWeight?: number; // deprecated
                    color?: string;
                    usePalette?: boolean;
                    hoverOpacity?: number;
                    selectedStroke?: string;
                };
                title?: ChartTitle;
                tooltip?: ChartTooltip & {
                    roundingValue?: number;
                    customFormat?:
                        | null
                        | ((
                              params: VueUiTooltipParams<
                                  VueUiWordCloudDatapoint,
                                  any,
                                  VueUiDonutConfig
                              >,
                          ) => string);
                };
            };
        };
        table?: {
            show?: boolean;
            useDialog?: boolean;
            responsiveBreakpoint?: number;
            columnNames?: {
                series?: string;
                value?: string;
            };
            th?: ChartTableCell;
            td?: ChartTableCell & {
                roundingValue?: number;
                prefix?: string;
                suffix?: string;
            };
        };
        nodeCategories?: Record<string, string>;
        nodeCategoryColors?: Record<string, string>;
    };

    export type VueUiWordCloudExpose = {
        getData(): Promise<VueUiWordCloudDatapoint[]>;
        getImage(options?: { scale?: number }): GetImagePromise;
        generatePdf(): void;
        generateCsv(): void;
        generateImage(): void;
        generateSvg(): void;
        toggleTable(): void;
        toggleTooltip(): void;
        toggleAnnotator(): void;
        toggleFullscreen(): void;
        toggleZoom(): void;
    };

    export type VueUiWordCloudOptionZoomSlotProps = {
        toggleZoom: () => void;
        isZoomLocked: boolean;
    };

    export type VueUiWordCloudSvgSlotProps = {
        svg: {
            width: number;
            height: number;
            maxFontSize: number;
            minFontSize: number;
            bold: boolean;
            isPrintingImg: boolean;
            isPrintingSvg: boolean;
        };
    };

    export type VueUiWordCloudTooltipSlotProps = {
        config: VueUiWordCloudConfig;
        datapoint: VueUiWordCloudDatapoint;
        seriesIndex: number;
    };

    export type VueUiWordCloudProps = {
        config?: VueUiWordCloudConfig;
        dataset: VueUiWordCloudDatasetItem[] | string;
    };

    export type VueUiWordCloudEmitCopyAlt = {
        config: VueUiWordCloudConfig;
        dataset: VueUiWordCloudDatapoint[];
    };

    export type VueUiWordCloudEmits = {
        copyAlt: (payload: VueUiWordCloudEmitCopyAlt) => void;
    };

    const VueUiWordCloudBase: DefineComponent<
        VueUiWordCloudProps,
        {},
        {},
        {},
        {},
        {},
        {},
        VueUiWordCloudEmits
    >;

    export const VueUiWordCloud: typeof VueUiWordCloudBase & {
        new (): VueUiWordCloudExpose & {
            $slots: CommonAnnotatorSlots & {
                ['custom-menu-before']?: () => VNodeChild;
                ['custom-menu-after']?: () => VNodeChild;
                menuIcon?: (props: VueUiMenuIconSlotProps) => VNodeChild;
                optionTooltip?: () => VNodeChild;
                optionPdf?: () => VNodeChild;
                optionCsv?: () => VNodeChild;
                optionImg?: () => VNodeChild;
                optionSvg?: () => VNodeChild;
                optionTable?: () => VNodeChild;
                optionFullscreen?: (
                    props: VueUiOptionFullscreenSlotProps,
                ) => VNodeChild;
                optionAltCopy?: () => VNodeChild;
                optionAnnotator?: (
                    props: VueUiOptionAnnotatorSlotProps,
                ) => VNodeChild;
                optionZoom?: (
                    props: VueUiWordCloudOptionZoomSlotProps,
                ) => VNodeChild;
                ['chart-background']?: () => VNodeChild;
                svg?: (props: VueUiWordCloudSvgSlotProps) => VNodeChild;
                'svg-underlayer'?: (
                    props: VueUiWordCloudSvgSlotProps,
                ) => VNodeChild;
                hint?: (
                    props: VueUiKeyboardNavigationHintSlotProps,
                ) => VNodeChild;
                watermark?: (props: VueUiWatermarkSlotProps) => VNodeChild;
                source?: () => VNodeChild;
                skeleton?: () => VNodeChild;
                ['reset-action']?: (
                    props: VueUiResetActionSlotProps,
                ) => VNodeChild;
                ['tooltip-before']?: (
                    props: VueUiWordCloudTooltipSlotProps,
                ) => VNodeChild;
                tooltip?: (props: VueUiWordCloudTooltipSlotProps) => VNodeChild;
                ['tooltip-after']?: (
                    props: VueUiWordCloudTooltipSlotProps,
                ) => VNodeChild;
            };
        };
    };

    export type VueUiXyCanvasDatasetItem = {
        name: string;
        series: Array<number | null>;
        color?: string;
        type?: 'line' | 'plot' | 'bar';
        useArea?: boolean;
        dataLabels?: boolean;
        scaleSteps?: number;
        prefix?: string;
        suffix?: string;
        rounding?: number;
        autoScaling?: boolean;
        scaleMin?: number | null;
        scaleMax?: number | null;
        showYMarker?: boolean;
    };

    export type VueUiXyCanvasDatapoint = {
        absoluteIndex: number;
        color: string;
        coordinatesLine: Array<{ x: number; y: number; value: number | null }>;
        cumulatedStackRatio: number;
        dataLabels: boolean;
        individualHeight: number;
        localMin: number;
        localScale: {
            max: number;
            min: number;
            tickSize: number;
            ticks: number[];
        };
        localYLabels: Array<{ x: number; y: number; value: number | null }>;
        localZero: number;
        max: number;
        min: number;
        name: string;
        scaleSteps: number;
        series: Array<number | null>;
        stackIndex: number;
        stackRatio: number;
        type: 'line' | 'bar' | 'plot';
        yOffset: number;
    };

    export type VueUiXyCanvasTooltipDatapoint = {
        color: string;
        name: string;
        shape: Shape | null;
        type: 'line' | 'bar' | 'plot';
        value: number | null;
    };

    export type VueUiXyCanvasConfig = {
        devHints?: DevHints;
        skeletonConfig?: VueUiBuiltInSkeletonConfig<VueUiXyCanvasConfig> | null;
        skeletonDataset?: VueUiBuiltInSkeletonDataset<
            VueUiXyCanvasDatasetItem[]
        > | null;
        debug?: boolean;
        loading?: boolean;
        a11y?: A11YConfig;
        downsample?: {
            threshold?: number;
        };
        responsive?: boolean;
        theme?: Theme;
        customPalette?: string[];
        userOptions?: ChartUserOptions<
            VueUiXyCanvasDatapoint[],
            VueUiXyCanvasConfig
        >;
        events?: {
            datapointEnter?: VueUiXyCanvasEvent;
            datapointLeave?: VueUiXyCanvasEvent;
            datapointClick?: VueUiXyCanvasEvent;
        };
        style?: {
            fontFamily?: string;
            chart?: {
                backgroundColor?: string;
                color?: string;
                aspectRatio?: string;
                stacked?: boolean;
                stackGap?: number;
                scale?: {
                    ticks?: number;
                    min?: number | null;
                    max?: number | null;
                };
                zoom?: ChartZoom & {
                    preview?: {
                        enable?: boolean;
                        fill?: string;
                        stroke?: string;
                        strokeWidth?: number;
                        strokeDasharray?: number;
                    };
                    useDefaultFormat?: boolean;
                    timeFormat?: string;
                    customFormat?:
                        | null
                        | ((
                              params: MinimalCustomFormatParams<
                                  VueUiXyCanvasDatasetItem[]
                              >,
                          ) => string);
                };
                selector?: {
                    show?: boolean;
                    color?: string;
                    dashed?: boolean;
                    showHorizontalSelector?: boolean;
                };
                tooltip?: ChartTooltip & {
                    customFormat?:
                        | null
                        | ((
                              params: VueUiTooltipParams<
                                  VueUiXyDatapointItem[],
                                  VueUiXySeries,
                                  VueUiXyConfig
                              > & { absoluteIndex?: number },
                          ) => string);
                    showTimeLabel?: boolean;
                    useDefaultTimeFormat?: boolean;
                    timeFormat?: string;
                };
                legend?: {
                    backgroundColor?: string;
                    color?: string;
                    show?: boolean;
                    fontSize?: number;
                    bold?: boolean;
                    position?: 'bottom' | 'top';
                    selectAllToggle?: ChartLegendToggle;
                };
                title?: ChartTitle;
                grid?: {
                    y?: {
                        showAxis?: boolean;
                        axisColor?: string;
                        axisThickness?: number;
                        axisName?: string;
                        axisLabels?: {
                            show?: boolean;
                            fontSizeRatio?: number;
                            color?: string;
                            offsetX?: number;
                            rounding?: number;
                            prefix?: string;
                            suffix?: string;
                            bold?: boolean;
                        };
                        verticalLines?: {
                            show?: boolean;
                            color?: string;
                            hideUnderXLength?: number;
                            position?: 'start' | 'middle';
                        };
                        // LEGACY: time labels were placed wrongly under Y
                        // Type def is kept here for backwards compatibility
                        timeLabels?: {
                            show?: boolean;
                            fontSizeRatio?: number;
                            values?: Array<string | number>;
                            datetimeFormatter?: AxisDateFormatter;
                            rotation?: number;
                            offsetY?: number;
                            color?: string;
                            showOnlyAtModulo?: boolean;
                            modulo?: number;
                            showMarker?: boolean;
                            bold?: boolean;
                        };
                    };
                    x?: {
                        showAxis?: boolean;
                        axisColor?: string;
                        axisThickness?: number;
                        axisName?: string;
                        horizontalLines?: {
                            show?: boolean;
                            color?: string;
                            alternate?: boolean;
                            opacity?: number;
                        };
                        timeLabels?: {
                            show?: boolean;
                            fontSizeRatio?: number;
                            values?: Array<string | number>;
                            datetimeFormatter?: AxisDateFormatter;
                            rotation?: number;
                            offsetY?: number;
                            color?: string;
                            showOnlyAtModulo?: boolean;
                            modulo?: number;
                            showMarker?: boolean;
                            bold?: boolean;
                        };
                    };
                    zeroLine?: {
                        show?: boolean;
                        color?: string;
                        dashed?: boolean;
                    };
                };
                line?: {
                    cutNullValues?: boolean;
                    plots?: {
                        show?: boolean;
                        radiusRatio?: number;
                        /**
                         * Hides the plots of line series when the number of visible datapoints
                         * (after zoom and downsampling) exceeds this value.
                         * Series of type 'plot' are not affected.
                         *
                         * Default: 62. Use null to never hide plots.
                         */
                        hideAboveMaxSerieLength?: number | null;
                    };
                };
                bar?: {
                    gradient?: {
                        show?: boolean;
                    };
                };
                area?: {
                    opacity?: number;
                };
                dataLabels?: {
                    show?: boolean;
                    fontSizeRatio?: number;
                    useSerieColor?: boolean;
                    color?: string;
                    offsetY?: number;
                    formatter?: Formatter;
                    bold?: boolean;
                };
                paddingProportions?: {
                    top?: number;
                    left?: number;
                    right?: number;
                    bottom?: number;
                };
            };
        };
        table?: {
            show?: boolean;
            useDialog?: boolean;
            rounding?: number;
            responsiveBreakpoint?: number;
            columnNames?: {
                period?: string;
                total?: string;
            };
            th?: {
                backgroundColor?: string;
                color?: string;
                outline?: string;
            };
            td?: {
                backgroundColor?: string;
                color?: string;
                outline?: string;
            };
        };
    };

    export type VueUiXyCanvasExpose = {
        getData(): Promise<
            Array<VueUiXyCanvasDatasetItem & Record<string, any>>
        >;
        getImage(options?: { scale?: number }): GetImagePromise;
        generateCsv(): void;
        generateImage(): void;
        generatePdf(): void;
        generateSvg(): void;
        toggleTable(): void;
        toggleAnnotator(): void;
        toggleLabels(): void;
        toggleStack(): void;
        toggleTooltip(): void;
        toggleFullscreen(): void;
        showSeries(name: string): void;
        hideSeries(name: string): void;
        setZoomState(state: VueUiZoomState): void;
        resetZoom(): void;
    };

    export type VueUiXyCanvasTooltipSlotProps = {
        config: VueUiXyCanvasConfig;
        datapoint: VueUiXyCanvasTooltipDatapoint[];
        series: VueUiXyCanvasDatapoint[];
        seriesIndex: number;
        timeLabel: string;
    };

    export type VueUiXyCanvasLegendItem = {
        absoluteIndex: number;
        color: string;
        dataLabels: boolean;
        isSegregated: boolean;
        name: string;
        opacity: number;
        prefix: string;
        rounding: number;
        scaleSteps: number;
        segregate: () => void;
        series: Array<number | null>;
        shape: Shape;
        suffix: string;
        type: 'line' | 'bar' | 'plot';
    };

    export type VueUiXyCanvasLegendSlotProps = {
        legend: VueUiXyCanvasLegendItem[];
    };

    export type VueUiXyCanvasProps = {
        dataset: VueUiXyCanvasDatasetItem[];
        config?: VueUiXyCanvasConfig;
        selectedXIndex?: number | null;
        zoomState?: VueUiZoomState; // synced
    };

    export type VueUiXyCanvasEmitSelectLegend = VueUiXyCanvasDatapoint[];

    export type VueUiXyCanvasEmitSelectX = {
        dataset: VueUiXyCanvasTooltipDatapoint[] | null;
        index: number | null;
        indexLabel: string | null;
    };

    export type VueUiXyCanvasEmitCopyAlt = {
        config: VueUiXyCanvasConfig;
        dataset: VueUiXyCanvasDatapoint[];
    };

    export type VueUiXyCanvasEmits = {
        selectLegend: (payload: VueUiXyCanvasEmitSelectLegend) => void;
        selectX: (payload: VueUiXyCanvasEmitSelectX) => void;
        copyAlt: (payload: VueUiXyCanvasEmitCopyAlt) => void;
        zoomStart: (payload: VueUiEmitZoom) => void;
        zoomEnd: (payload: VueUiEmitZoom) => void;
        zoomReset: () => void;
        'update:zoomState': (state: VueUiZoomState) => void;
    };

    const VueUiXyCanvasBase: DefineComponent<
        VueUiXyCanvasProps,
        {},
        {},
        {},
        {},
        {},
        {},
        VueUiXyCanvasEmits
    >;

    export const VueUiXyCanvas: typeof VueUiXyCanvasBase & {
        new (): VueUiXyCanvasExpose & {
            $slots: CommonAnnotatorSlots & {
                ['custom-menu-before']?: () => VNodeChild;
                ['custom-menu-after']?: () => VNodeChild;
                menuIcon?: (props: VueUiMenuIconSlotProps) => VNodeChild;
                optionTooltip?: () => VNodeChild;
                optionPdf?: () => VNodeChild;
                optionCsv?: () => VNodeChild;
                optionImg?: () => VNodeChild;
                optionSvg?: () => VNodeChild;
                optionTable?: () => VNodeChild;
                optionLabels?: () => VNodeChild;
                optionStack?: (props: VueUiOptionStackSlotProps) => VNodeChild;
                optionFullscreen?: (
                    props: VueUiOptionFullscreenSlotProps,
                ) => VNodeChild;
                optionAnnotator?: (
                    props: VueUiOptionAnnotatorSlotProps,
                ) => VNodeChild;
                optionAltCopy?: () => VNodeChild;
                hint?: (
                    props: VueUiKeyboardNavigationHintSlotProps,
                ) => VNodeChild;
                watermark?: (props: VueUiWatermarkSlotProps) => VNodeChild;
                source?: () => VNodeChild;
                skeleton?: () => VNodeChild;
                ['tooltip-before']?: (
                    props: VueUiXyCanvasTooltipSlotProps,
                ) => VNodeChild;
                tooltip?: (props: VueUiXyCanvasTooltipSlotProps) => VNodeChild;
                ['tooltip-after']?: (
                    props: VueUiXyCanvasTooltipSlotProps,
                ) => VNodeChild;
                ['reset-action']?: (
                    props: VueUiResetActionSlotProps,
                ) => VNodeChild;
                legend?: (props: VueUiXyCanvasLegendSlotProps) => VNodeChild;
            };
        };
    };

    export type VueUiFlowDatasetItem = [string, string, number | null];

    export type VueUiFlowNode = {
        color: string;
        from?: Array<{ source: string; value: number; color: string }>;
        to?: Array<{ source: string; value: number; color: string }>;
        inflow?: number;
        outflow?: number;
        percentOfTotal: number;
        name?: string;
    };

    export type VueUiFlowFormattedLink = {
        id: string;
        path: string;
        source: string;
        sourceColor: string;
        target: string;
        targetColor: string;
        value: number;
    };

    export type VueUiFlowFormattedNode = {
        absoluteY: number;
        color: string;
        height: number;
        i: number;
        id: string;
        name: string;
        value: number;
        x: number;
        y: number;
    };

    export type VueUiFlowFormattedDataset = {
        links: VueUiFlowFormattedLink[];
        nodes: VueUiFlowFormattedNode[];
    };

    export type VueUiFlowConfig = {
        devHints?: DevHints;
        skeletonDataset?: VueUiBuiltInSkeletonDataset<
            VueUiFlowDatasetItem[]
        > | null;
        skeletonConfig?: VueUiBuiltInSkeletonConfig<VueUiFlowConfig> | null;
        debug?: boolean;
        loading?: boolean;
        responsive?: boolean;
        a11y?: A11YConfig;
        events?: {
            datapointEnter?: VueUiFlowEvent;
            datapointLeave?: VueUiFlowEvent;
            datapointClick?: VueUiFlowEvent;
        };
        theme?: Theme;
        customPalette?: string[];
        userOptions?: ChartUserOptions<
            VueUiFlowFormattedDataset,
            VueUiFlowConfig
        >;
        nodeCategories?: Record<string, string>;
        nodeCategoryColors?: Record<string, string>;
        style?: {
            fontFamily?: string;
            chart?: {
                backgroundColor?: string;
                width?: number; // v3
                height?: number; // v3
                color?: string;
                legend?: ChartBaseLegend & {
                    backgroundColor?: string;
                    position?: 'bottom' | 'top';
                };
                tooltip?: ChartTooltip & {
                    showPercentage?: boolean;
                    roundingPercentage?: number;
                    translations?: {
                        from?: string;
                        to?: string;
                        percentOfTotal?: string;
                    };
                    customFormat?:
                        | null
                        | ((
                              params: VueUiTooltipParams<
                                  VueUiFlowNode,
                                  VueUiFlowFormattedDataset,
                                  VueUiFlowConfig
                              >,
                          ) => string);
                };
                padding?: {
                    top?: number;
                    left?: number;
                    right?: number;
                    bottom?: number;
                };
                title?: ChartTitle;
                nodes?: {
                    gap?: number;
                    // minHeight?: number; // v3 deprecated
                    width?: number;
                    labels?: {
                        show?: boolean;
                        showValue?: boolean;
                        fontSize?: number;
                        abbreviation?: {
                            use?: boolean;
                            length?: number;
                        };
                        prefix?: string;
                        suffix?: string;
                        rounding?: number;
                        formatter?: Formatter;
                    };
                    stroke?: string;
                    strokeWidth?: number;
                    borderRadius?: number;
                };
                links?: {
                    // width?: number; // v3 deprecated
                    opacity?: number;
                    stroke?: string;
                    strokeWidth?: number;
                    smooth?: boolean;
                };
            };
        };
        table?: {
            show?: boolean;
            useDialog?: boolean;
            responsiveBreakpoint?: number;
            columnNames?: {
                source?: string;
                target?: string;
                value?: string;
            };
            th?: {
                backgroundColor?: string;
                color?: string;
                outline?: string;
            };
            td?: {
                backgroundColor?: string;
                color?: string;
                outline?: string;
            };
        };
    };

    export type VueUiFlowExpose = {
        getData(): Promise<VueUiFlowFormattedDataset>;
        getImage(options?: { scale?: number }): GetImagePromise;
        generateCsv(): void;
        generatePdf(): void;
        generateImage(): void;
        generateSvg(): void;
        toggleTable(): void;
        toggleLabels(): void;
        toggleTooltip(): void;
        unselectNode(): void;
        toggleAnnotator(): void;
        toggleFullscreen(): void;
    };

    export type VueUiFlowTooltipSlotProps = {
        datapoint: VueUiFlowNode;
        config: VueUiFlowConfig;
        seriesIndex: number;
        series: VueUiFlowFormattedDataset;
    };

    export type VueUiFlowSvgSlotProps = {
        svg: {
            height: number;
            isPrintingImg: boolean;
            isPrintingSvg: boolean;
            width: number;
        };
    };

    export type VueUiFlowLegendItem = {
        color: string;
        count: number;
        display: string;
        isSegregated: boolean;
        name: string;
        opacity: number;
        segregate: () => void;
        shape: Shape;
    };

    export type VueUiFlowLegendSlotProps = {
        legend: VueUiFlowLegendItem[];
    };

    export type VueUiFlowProps = {
        dataset: VueUiFlowDatasetItem[];
        config?: VueUiFlowConfig;
    };

    export type VueUiFlowEmitCopyAlt = {
        config: VueUiFlowConfig;
        dataset: VueUiFlowFormattedDataset;
    };

    export type VueUiFlowEmits = {
        copyAlt: (payload: VueUiFlowEmitCopyAlt) => void;
    };

    const VueUiFlowBase: DefineComponent<
        VueUiFlowProps,
        {},
        {},
        {},
        {},
        {},
        {},
        VueUiFlowEmits
    >;

    export const VueUiFlow: typeof VueUiFlowBase & {
        new (): VueUiFlowExpose & {
            $slots: CommonAnnotatorSlots & {
                ['custom-menu-before']?: () => VNodeChild;
                ['custom-menu-after']?: () => VNodeChild;
                menuIcon?: (props: VueUiMenuIconSlotProps) => VNodeChild;
                optionTooltip?: () => VNodeChild;
                optionPdf?: () => VNodeChild;
                optionCsv?: () => VNodeChild;
                optionImg?: () => VNodeChild;
                optionSvg?: () => VNodeChild;
                optionTable?: () => VNodeChild;
                optionFullscreen?: (
                    props: VueUiOptionFullscreenSlotProps,
                ) => VNodeChild;
                optionAnnotator?: (
                    props: VueUiOptionAnnotatorSlotProps,
                ) => VNodeChild;
                optionAltCopy?: () => VNodeChild;
                ['chart-background']?: () => VNodeChild;
                svg?: (props: VueUiFlowSvgSlotProps) => VNodeChild;
                'svg-underlayer'?: (props: VueUiFlowSvgSlotProps) => VNodeChild;
                hint?: (
                    props: VueUiKeyboardNavigationHintSlotProps,
                ) => VNodeChild;
                watermark?: (props: VueUiWatermarkSlotProps) => VNodeChild;
                legend?: (props: VueUiFlowLegendSlotProps) => VNodeChild;
                source?: () => VNodeChild;
                skeleton?: () => VNodeChild;
                tooltip?: (props: VueUiFlowTooltipSlotProps) => VNodeChild;
            };
        };
    };

    export type VueUiParallelCoordinatePlotDatasetSerieItem = {
        name: string;
        values: Array<number | null>;
    };

    export type VueUiParallelCoordinatePlotDatasetItem = {
        name: string;
        shape?: Shape;
        color?: string;
        series: VueUiParallelCoordinatePlotDatasetSerieItem[];
    };

    export type VueUiParallelCoordinatePlotConfig = {
        devHints?: DevHints;
        skeletonConfig?: VueUiBuiltInSkeletonConfig<VueUiParallelCoordinatePlotConfig> | null;
        skeletonDataset?: VueUiBuiltInSkeletonDataset<
            VueUiParallelCoordinatePlotDatasetItem[]
        > | null;
        debug?: boolean; // v3
        loading?: boolean; // v3
        responsive?: boolean;
        a11y?: A11YConfig;
        transitions?: ChartTransitions;
        events?: {
            // v3
            datapointEnter?: VueUiParallelCoordinatePlotEvent; // v3
            datapointLeave?: VueUiParallelCoordinatePlotEvent; // v3
            datapointClick?: VueUiParallelCoordinatePlotEvent; // v3
        };
        responsiveProportionalSizing?: boolean;
        theme?: Theme;
        useCssAnimation?: boolean;
        customPalette?: string[];
        userOptions?: ChartUserOptions<
            VueUiParallelCoordinatePlotFormattedDatapoint[],
            VueUiParallelCoordinatePlotConfig
        >;
        style?: {
            fontFamily?: string;
            chart?: {
                backgroundColor?: string;
                color?: string;
                height?: number;
                width?: number;
                padding?: {
                    top?: number;
                    left?: number;
                    right?: number;
                    bottom?: number;
                };
                comments?: ChartComments;
                lines?: {
                    smooth?: boolean;
                    strokeWidth?: number;
                    opacity?: number;
                };
                plots?: {
                    show?: boolean;
                    radius?: number;
                    opacity?: number;
                };
                yAxis?: {
                    scaleTicks?: number;
                    stroke?: string;
                    strokeWidth?: number;
                    labels?: {
                        showAxisNames?: boolean;
                        axisNames?: string[];
                        axisNamesColor?: string;
                        axisNamesFontSize?: number;
                        axisNamesRotation?: number; // v3
                        axisNamesAutoRotate?: {
                            // v3
                            enable?: boolean; // v3
                            angle?: number; // v3
                        };
                        axisNamesBold?: boolean;
                        roundings?: number[];
                        prefixes?: string[];
                        suffixes?: string[];
                        formatters?: Formatter[];
                        ticks?: {
                            show?: boolean;
                            fontSize?: number;
                            color?: string;
                            bold?: boolean;
                            offsetX?: number;
                            offsetY?: number;
                        };
                        datapoints?: {
                            show?: boolean;
                            fontSize?: number;
                            useSerieColor?: boolean;
                            color?: string;
                            offsetX?: number;
                            offsetY?: number;
                            bold?: boolean;
                        };
                    };
                };
                title?: ChartTitle;
                legend?: ChartBaseLegend & {
                    backgroundColor?: string;
                    position?: 'bottom' | 'top';
                };
                tooltip?: ChartTooltip & {
                    customFormat?:
                        | null
                        | ((
                              params: VueUiTooltipParams<
                                  VueUiParallelCoordinatePlotDatapointSelection,
                                  VueUiParallelCoordinatePlotDatasetItem[],
                                  VueUiParallelCoordinatePlotScaleSelection[],
                                  VueUiParallelCoordinatePlotConfig
                              >,
                          ) => string);
                };
            };
        };
        table?: {
            show?: boolean;
            useDialog?: boolean;
            responsiveBreakpoint?: number;
            columnNames?: {
                series?: string;
                item?: string;
            };
            th: ChartTableCell;
            td: ChartTableCell;
        };
    };

    export type VueUiParallelCoordinatePlotEventDatapoint = {
        color: string;
        datapoints: Array<{
            axisIndex: number;
            comment: string;
            datapointIndex: number;
            name: string;
            seriesIndex: number;
            seriesName: string;
            value: number;
            x: number;
            y: number;
        }>;
        comments: string[];
        id: string;
        name: string;
        pathLength: number;
        shape: Shape;
        smoothPath: string;
        straightPath: string;
        values: number[];
    };

    export type VueUiParallelCoordinatePlotDatapointSelection = {
        id: string;
        name: string;
        smoothPath: string;
        straightPath: string;
        values: number[];
        datapoints: Array<{
            value: number;
            x: number;
            y: number;
        }>;
    };

    export type VueUiParallelCoordinatePlotScaleSelection = {
        name: string;
        scale: Array<{
            min: number;
            max: number;
            name: string;
        }>;
        ticks: Array<{
            x: number;
            y: number;
            value: number;
        }>;
    };

    export type VueUiParallelCoordinatePlotFormattedDatapoint = {
        color: string;
        id: string;
        name: string;
        series: VueUiParallelCoordinatePlotEventDatapoint[];
        seriesIndex: number;
        shape: Shape;
    };

    export type VueUiParallelCoordinatePlotExpose = {
        getData(): Promise<
            Array<VueUiParallelCoordinatePlotDatasetItem & Record<string, any>>
        >;
        getImage(options?: { scale?: number }): GetImagePromise;
        generateCsv(): void;
        generatePdf(): void;
        generateImage(): void;
        generateSvg(): void;
        toggleTable(): void;
        toggleLabels(): void;
        toggleSort(): void;
        toggleTooltip(): void;
        toggleAnnotator(): void;
        toggleFullscreen(): void;
        showSeries(name: string): void;
        hideSeries(name: string): void;
    };

    export type VueUiParallelCoordinatePlotCommentSlotProps = {
        plot: {
            axisIndex: number;
            color: string;
            comment: string;
            datapointIndex: number;
            name: string;
            seriesIndex: number;
            seriesName: string;
            value: number;
            x: number;
            y: number;
        };
    };

    export type VueUiParallelCoordinatePlotSvgSlotProps = {
        svg: {
            chartHeight: number;
            chartWidth: number;
            height: number;
            width: number;
            top: number;
            left: number;
            right: number;
            bottom: number;
            isPrintingImg: boolean;
            isPrintingSvg: boolean;
        };
    };

    export type VueUiParallelCoordinatePlotLegendSlotProps = {
        legend: Array<
            VueUiParallelCoordinatePlotFormattedDatapoint & {
                opacity: number;
                isSegregated: boolean;
                segregate: () => void;
            }
        >;
    };

    export type VueUiParallelCoordinatePlotTooltipSlotProps = {
        config: VueUiParallelCoordinatePlotConfig;
        datapoint: VueUiParallelCoordinatePlotDatapointSelection;
        scales: VueUiParallelCoordinatePlotScaleSelection[];
        serie: VueUiParallelCoordinatePlotEventDatapoint;
        series: VueUiParallelCoordinatePlotFormattedDatapoint[];
    };

    export type VueUiParallelCoordinatePlotProps = {
        config?: VueUiParallelCoordinatePlotConfig;
        dataset: VueUiParallelCoordinatePlotDatasetItem[];
    };

    export type VueUiParallelCoordinatePlotEmitSelectLegend =
        VueUiParallelCoordinatePlotFormattedDatapoint[];

    export type VueUiParallelCoordinatePlotEmitSelectDatapoint =
        VueUiParallelCoordinatePlotEventDatapoint;

    export type VueUiParallelCoordinatePlotEmitCopyAlt = {
        config: VueUiParallelCoordinatePlotConfig;
        dataset: VueUiParallelCoordinatePlotFormattedDatapoint[];
    };

    export type VueUiParallelCoordinatePlotEmits = {
        selectLegend: (
            payload: VueUiParallelCoordinatePlotEmitSelectLegend,
        ) => void;
        selectDatapoint: (
            payload: VueUiParallelCoordinatePlotEmitSelectDatapoint,
        ) => void;
        copyAlt: (payload: VueUiParallelCoordinatePlotEmitCopyAlt) => void;
    };

    const VueUiParallelCoordinatePlotBase: DefineComponent<
        VueUiParallelCoordinatePlotProps,
        {},
        {},
        {},
        {},
        {},
        {},
        VueUiParallelCoordinatePlotEmits
    >;

    export const VueUiParallelCoordinatePlot: typeof VueUiParallelCoordinatePlotBase & {
        new (): VueUiParallelCoordinatePlotExpose & {
            $slots: CommonAnnotatorSlots & {
                ['custom-menu-before']?: () => VNodeChild;
                ['custom-menu-after']?: () => VNodeChild;
                menuIcon?: (props: VueUiMenuIconSlotProps) => VNodeChild;
                optionTooltip?: () => VNodeChild;
                optionPdf?: () => VNodeChild;
                optionCsv?: () => VNodeChild;
                optionImg?: () => VNodeChild;
                optionSvg?: () => VNodeChild;
                optionTable?: () => VNodeChild;
                optionLabels?: () => VNodeChild;
                optionFullscreen?: (
                    props: VueUiOptionFullscreenSlotProps,
                ) => VNodeChild;
                optionAltCopy?: () => VNodeChild;
                optionAnnotator?: (
                    props: VueUiOptionAnnotatorSlotProps,
                ) => VNodeChild;
                ['plot-comment']?: (
                    props: VueUiParallelCoordinatePlotCommentSlotProps,
                ) => VNodeChild;
                svg?: (
                    props: VueUiParallelCoordinatePlotSvgSlotProps,
                ) => VNodeChild;
                'svg-underlayer'?: (
                    props: VueUiParallelCoordinatePlotSvgSlotProps,
                ) => VNodeChild;
                hint?: (
                    props: VueUiKeyboardNavigationHintSlotProps,
                ) => VNodeChild;
                watermark?: (props: VueUiWatermarkSlotProps) => VNodeChild;
                source?: () => VNodeChild;
                skeleton?: () => VNodeChild;
                legend?: (
                    props: VueUiParallelCoordinatePlotLegendSlotProps,
                ) => VNodeChild;
                ['tooltip-before']?: (
                    props: VueUiParallelCoordinatePlotTooltipSlotProps,
                ) => VNodeChild;
                tooltip?: (
                    props: VueUiParallelCoordinatePlotTooltipSlotProps,
                ) => VNodeChild;
                ['tooltip-after']?: (
                    props: VueUiParallelCoordinatePlotTooltipSlotProps,
                ) => VNodeChild;
            };
        };
    };

    export type VueUiTimerConfig = {
        devHints?: DevHints;
        type?: 'stopwatch';
        responsive?: boolean;
        responsiveProportionalSizing?: boolean;
        useCursorPointer?: boolean;
        style?: {
            backgroundColor?: string;
            fontFamily?: string;
            height?: number;
            width?: number;
            title: ChartTitle;
        };
        stopwatch?: {
            showHours?: boolean;
            showHundredth?: boolean;
            cycleSeconds?: number;
            track?: {
                radiusRatio?: number;
                stroke?: string;
                fill?: string;
                strokeWidth?: number;
            };
            tracker?: {
                radiusRatio?: number;
                stroke?: string;
                strokeWidth?: number;
                fill?: string;
                gradient?: {
                    show?: boolean;
                    color?: string;
                };
                aura?: {
                    show?: boolean;
                    radiusRatio?: number;
                    fill?: string;
                    stroke?: string;
                    strokeWidth?: number;
                };
            };
            cycleTrack?: {
                show?: boolean;
                stroke?: string;
                strokeWidth?: number;
            };
            label?: {
                fontSize?: number;
                color?: string;
                bold?: boolean;
            };
            legend?: {
                backgroundColor?: string;
                buttons?: {
                    start?: boolean;
                    pause?: boolean;
                    reset?: boolean;
                    restart?: boolean;
                    lap?: boolean;
                    iconColor?: string;
                };
                buttonTitles?: {
                    start?: string;
                    pause?: string;
                    resume?: string;
                    reset?: string;
                    restart?: string;
                    lap?: string;
                };
            };
        };
    };

    export type VueUiTimerProps = {
        config?: VueUiTimerConfig;
    };

    export type VueUiTimerExpose = {
        start(): void;
        pause(): void;
        reset(): void;
        restart(): void;
        lap(): void;
    };

    export type VueUiTimerTimeSlotProps = {
        elapsed?: number;
        timestamp?: number;
        formatted?: string;
        height: number;
        label: number;
        tracker: { core: number; aura: number };
        width: number;
    };

    export type VueUiTimerLap = {
        timestamp: number;
        elapsed: number;
        formatted: string;
    };

    export type VueUiTimerControlsSlotProps = {
        isPaused: boolean;
        isRunning: boolean;
        start: () => void;
        pause: () => void;
        reset: () => void;
        restart: () => void;
        lap: () => void;
        laps: VueUiTimerLap[];
        elapsed?: number;
        timestamp?: number;
        formatted?: string;
    };

    export type VueUiTimerLapsSlotProps = Pick<
        VueUiTimerControlsSlotProps,
        | 'laps'
        | 'lap'
        | 'isRunning'
        | 'isPaused'
        | 'elapsed'
        | 'timestamp'
        | 'formatted'
    >;

    export type VueUiTimerEmits = {
        start: () => void;
        reset: () => void;
        pause: (payload: number) => void;
        restart: () => void;
        lap: (payload: VueUiTimerLap[]) => void;
    };

    const VueUiTimerBase: DefineComponent<
        VueUiTimerProps,
        {},
        {},
        {},
        {},
        {},
        {},
        VueUiTimerEmits
    >;

    export const VueUiTimer: typeof VueUiTimerBase & {
        new (): VueUiTimerExpose & {
            $slots: {
                ['chart-background']?: () => VNodeChild;
                time?: (props: VueUiTimerTimeSlotProps) => VNodeChild;
                timeSvg?: (props: VueUiTimerTimeSlotProps) => VNodeChild;
                controls?: (props: VueUiTimerControlsSlotProps) => VNodeChild;
                laps?: (props: VueUiTimerLapsSlotProps) => VNodeChild;
            };
        };
    };

    export type VueUiCarouselTableDataset = {
        head: string[];
        body: Array<Array<string | number>>;
    };

    export type TableBorder = {
        size?: number;
        color?: string;
    };

    export type VueUiCarouselTableConfig = {
        debug?: boolean;
        devHints?: DevHints;
        responsiveBreakpoint?: number;
        animation?: {
            type?: 'scroll' | 'marquee';
            use?: boolean;
            speedMs?: number;
            pauseOnHover?: boolean;
        };
        border?: TableBorder;
        style?: {
            backgroundColor?: string;
            color?: string;
            fontFamily?: string;
        };
        caption?: {
            text?: string;
            padding?: ChartPadding;
            style?: {
                backgroundColor?: string;
                color?: string;
                fontSize?: string;
                fontWeight?: string;
                textAlign?: TextAlign;
            };
        };
        scrollbar?: {
            showOnlyOnHover?: boolean;
            hide?: boolean;
        };
        thead?: {
            style?: {
                verticalAlign?: string;
            };
            tr?: {
                height?: number;
                style?: {
                    backgroundColor?: string;
                    color?: string;
                    boxShadow?: string;
                };
                border?: TableBorder;
                th?: {
                    border?: TableBorder;
                    style?: {
                        border?: string;
                        borderSpacing?: number;
                        textAlign?: TextAlign;
                        fontVariantNumeric: FontVariantNumeric;
                    };
                    padding?: ChartPadding;
                };
            };
        };
        tbody?: {
            backgroundColor?: string;
            tr?: {
                visible?: number;
                height?: number;
                style?: {
                    backgroundColor: string;
                    color?: string;
                };
                border?: TableBorder;
                td?: {
                    alternateColor?: boolean;
                    alternateOpacity?: number;
                    style?: {
                        fontVariantNumeric?: FontVariantNumeric;
                        textAlign?: TextAlign;
                        backgroundColor?: string;
                    };
                    border?: TableBorder;
                    padding?: ChartPadding;
                };
            };
        };
        userOptions?: ChartUserOptions;
    };

    export type VueUiCarouselTableOptionAnimationSlotProps = {
        toggleAnimation: () => void;
        isAnimated: boolean;
    };

    export type VueUiCarouselTableThSlotProps = {
        th: string;
        colIndex: number;
    };

    export type VueUiCarouselTableTdSlotProps = {
        colIndex: number;
        rowIndex: number;
        td: string | number;
    };

    export type VueUiCarouselTableProps = {
        config?: VueUiCarouselTableConfig;
        dataset: VueUiCarouselTableDataset;
    };

    export type VueUiCarouselTableEmitCopyAlt = {
        dataset: VueUiCarouselTableDataset;
        config: VueUiCarouselTableConfig;
    };

    export type VueUiCarouselTableEmits = {
        copyAlt: (payload: VueUiCarouselTableEmitCopyAlt) => void;
    };

    const VueUiCarouselTableBase: DefineComponent<
        VueUiCarouselTableProps,
        {},
        {},
        {},
        {},
        {},
        {},
        VueUiCarouselTableEmits
    >;

    export const VueUiCarouselTable: typeof VueUiCarouselTableBase & {
        new (): {
            $slots: {
                ['custom-menu-before']?: () => VNodeChild;
                ['custom-menu-after']?: () => VNodeChild;
                menuIcon?: (props: VueUiMenuIconSlotProps) => VNodeChild;
                optionPdf?: () => VNodeChild;
                optionCsv?: () => VNodeChild;
                optionImg?: () => VNodeChild;
                optionAnimation?: (
                    props: VueUiCarouselTableOptionAnimationSlotProps,
                ) => VNodeChild;
                optionAltCopy?: () => VNodeChild;
                source?: () => VNodeChild;
                caption?: () => VNodeChild;
                th?: (props: VueUiCarouselTableThSlotProps) => VNodeChild;
                td?: (props: VueUiCarouselTableTdSlotProps) => VNodeChild;
            };
        };
    };

    export type VueUiGizmoConfig = {
        devHints?: DevHints;
        a11y?: {
            translations?: {
                label?: string;
            };
        };
        skeletonDataset?: VueUiBuiltInSkeletonDataset<VueUiGizmoDataset> | null;
        skeletonConfig?: VueUiBuiltInSkeletonConfig<VueUiGizmoConfig> | null;
        debug?: boolean; // v3
        loading?: boolean; // v3
        type?: 'battery' | 'gauge';
        size?: number;
        stroke?: string;
        color?: string;
        useGradient?: boolean;
        gradientColor?: string;
        showPercentage?: boolean;
        textColor?: string;
        fontFamily?: string;
        formatter?: Formatter;
    };

    export type VueUiGizmoDataset = number;
    export type VueUiGizmoProps = {
        dataset: VueUiGizmoDataset;
        config?: VueUiGizmoConfig;
    };

    const VueUiGizmoBase: DefineComponent<VueUiGizmoProps>;

    export const VueUiGizmo: typeof VueUiGizmoBase & {
        new (): {
            $slots: {
                skeleton?: () => VNodeChild;
            };
        };
    };

    export type VueUiStackbarWaterfallSegment = {
        key?: string | number;
        id?: string | number;
        name?: string;
        label?: string;
        value: number;
        color?: string;
    };

    export type VueUiStackbarWaterfallKind = 'total' | 'subtotal' | 'change';

    export type VueUiStackbarDatasetItemWaterfallSeries = {
        name?: string;
        label?: string;
        type?: VueUiStackbarWaterfallKind;
        color?: string;
        series?: VueUiStackbarWaterfallSegment[];
    };

    export type VueUiStackbarStandardDatasetItem = {
        [key: string]: any;
        name: string;
        series: Array<number | null>;
        color?: string;
        type?: never;
    };

    export type VueUiStackbarWaterfallDatasetItem = {
        [key: string]: any;
        name: string;
        type: 'waterfall';
        startValue?: number;
        series: VueUiStackbarDatasetItemWaterfallSeries[];
        color?: string;
    };

    export type VueUiStackbarDatasetItem =
        | VueUiStackbarStandardDatasetItem
        | VueUiStackbarWaterfallDatasetItem;

    export type VueUiStackbarDatapointItem = {
        name: string;
        value: number;
        proportion: number;
        color: string;
        id: string;
    };

    export type VueUiStackbarWaterfallComputedSegment = {
        key: string;
        name: string;
        label: string;
        value: number;
        start: number;
        end: number;
        color: string;
    };

    export type VueUiStackbarWaterfallComputedStep = {
        index: number;
        name: string;
        kind: VueUiStackbarWaterfallKind;
        isTotal: boolean;
        previousBalance: number;
        start: number;
        end: number;
        balance: number;
        change: number;
        hasMixedSigns: boolean;
        positiveExtent: number;
        negativeExtent: number;
        segments: VueUiStackbarWaterfallComputedSegment[];
        color: string | null;
    };

    export type VueUiStackbarInteractionDatapoint = {
        name: string;
        value: number | null;
        proportion: number | null;
        color: string;
        id: string;
        absoluteIndex?: number;
        timeLabel?: {
            text: string;
            absoluteIndex?: number;
        };
        // Available when the active dataset is a waterfall
        start?: number;
        end?: number;
        kind?: VueUiStackbarWaterfallKind;
        balance?: number;
        change?: number;
        stepName?: string;
    };

    export type VueUiStackbarSeriesItem = VueUiStackbarStandardDatasetItem & {
        id: string;
        color: string;
        absoluteIndex: number;
        proportions: number[];
        series: number[];
        x: number[];
        y: number[];
        height: number[];
    };

    export type VueUiStackbarConfig = {
        devHints?: DevHints;
        skeletonConfig?: VueUiBuiltInSkeletonConfig<VueUiStackbarConfig> | null;
        skeletonDataset?: VueUiBuiltInSkeletonDataset<
            VueUiStackbarDatasetItem[]
        > | null;
        theme?: Theme;
        responsive?: boolean;
        customPalette?: string[];
        useCssAnimation?: boolean;
        a11y?: A11YConfig;
        transitions?: ChartTransitions;
        events?: {
            // v3
            datapointEnter?: VueUiStackbarEvent; // v3
            datapointLeave?: VueUiStackbarEvent; // v3
            datapointClick?: VueUiStackbarEvent; // v3
        };
        orientation?: 'vertical' | 'horizontal';
        table?: {
            show?: boolean;
            useDialog?: boolean;
            responsiveBreakpoint?: number;
            columnNames?: {
                period?: string;
                total?: string;
            };
            th: ChartTableCell;
            td: ChartTableCell & {
                roundingValue?: number;
            };
        };
        userOptions?: ChartUserOptions<
            VueUiStackbarFormattedDatasetItem[],
            VueUiStackbarConfig
        >;
        style?: {
            fontFamily?: string;
            chart?: {
                backgroundColor?: string;
                color?: string;
                height?: number;
                width?: number;
                padding?: ChartPadding;
                title?: ChartTitle;
                legend?: ChartBaseLegend & {
                    backgroundColor?: string;
                    position?: 'bottom' | 'top';
                };
                // waterfall config applied when a dataset series has a 'waterfall' type
                waterfall?: {
                    bars?: {
                        gapRatio?: number;
                        borderRadius?: number;
                        strokeWidth?: number;
                        stroke?: string;
                        gradient?: {
                            show?: boolean;
                            intensity?: number;
                        };
                    };
                    colors?: {
                        useSeriesColor?: boolean;
                        positive?: string;
                        negative?: string;
                        total?: string;
                        subtotal?: string;
                        neutral?: string;
                    };
                    connectors?: {
                        show?: boolean;
                        stroke?: string;
                        strokeWidth?: number;
                        strokeDasharray?: string | number;
                        adaptToRadius?: boolean;
                        inset?: number;
                    };
                    categoryLabels?: {
                        show?: boolean;
                        fontSize?: number;
                        color?: string;
                        bold?: boolean;
                        rotation?: number;
                        offsetY?: number;
                    };
                    segmentLabels?: {
                        show?: boolean;
                        fontSize?: number;
                        bold?: boolean;
                        color?: string;
                        adaptColorToBackground?: boolean;
                        minHeight?: number;
                        minWidth?: number;
                        showZero?: boolean;
                        prefix?: string;
                        suffix?: string;
                        rounding?: number;
                        formatter?: Formatter;
                    };
                    stepLabels?: {
                        show?: boolean;
                        fontSize?: number;
                        color?: string;
                        bold?: boolean;
                        prefix?: string;
                        suffix?: string;
                        rounding?: number;
                        offset?: number;
                        showPlusSign?: boolean;
                        showZero?: boolean;
                        useBalanceForTotals?: boolean;
                        formatter?: Formatter;
                    };
                    tooltip?: {
                        showBalance?: boolean;
                        showChange?: boolean;
                        showStart?: boolean;
                        balanceTranslation?: string;
                        changeTranslation?: string;
                        startTranslation?: string;
                        totalTranslation?: string;
                        subtotalTranslation?: string;
                        rounding?: number;
                    };
                    table?: {
                        showKind?: boolean;
                        showBalance?: boolean;
                        kindTranslation?: string;
                        balanceTranslation?: string;
                        changeTranslation?: string;
                    };
                };
                zoom?: ChartZoom & {
                    preview?: {
                        enable?: boolean;
                        fill?: string;
                        stroke?: string;
                        strokeWidth?: number;
                        strokeDasharray?: number;
                    };
                    useDefaultFormat?: boolean;
                    timeFormat?: string;
                    customFormat?:
                        | null
                        | ((
                              params: MinimalCustomFormatParams<
                                  VueUiStackbarInteractionDatapoint[]
                              >,
                          ) => string);
                };
                tooltip?: ChartTooltip & {
                    showValue?: boolean;
                    showPercentage?: boolean;
                    roundingValue?: number;
                    roundingPercentage?: number;
                    customFormat?:
                        | null
                        | ((
                              params: VueUiTooltipParams<
                                  VueUiStackbarInteractionDatapoint[],
                                  VueUiStackbarFormattedDatasetItem[],
                                  VueUiStackbarConfig
                              >,
                          ) => string);
                    showTimeLabel?: boolean;
                    useDefaultTimeFormat?: boolean;
                    timeFormat?: string;
                    showTotal?: boolean;
                    totalTranslation?: string;
                };
                highlighter?: {
                    color?: string;
                    opacity?: number;
                };
                bars?: {
                    perspective?: {
                        show?: boolean;
                        direction?: 'left' | 'right';
                        /** Horizontal and upward offset in SVG units, limited to half the smaller plot dimension. */
                        depth?: number;
                        floor?: {
                            show?: boolean;
                            color?: string;
                            /** Opacity from 0 to 1. Defaults to 0.15. */
                            opacity?: number;
                        };
                    };
                    gapRatio?: number;
                    distributed?: boolean;
                    showDistributedPercentage?: boolean;
                    borderRadius?: number;
                    strokeWidth?: number;
                    gradient?: {
                        show?: boolean;
                        intensity?: number;
                    };
                    totalValues?: {
                        show?: boolean;
                        offsetY?: number;
                        offsetX?: number;
                        fontSize?: number;
                        bold?: boolean;
                        color?: string;
                    };
                    dataLabels?: {
                        show?: boolean;
                        hideEmptyValues?: boolean;
                        hideUnderValue?: number | null;
                        hideEmptyPercentages?: boolean;
                        hideUnderPercentage?: number | null;
                        adaptColorToBackground?: boolean;
                        color?: string;
                        fontSize?: number;
                        bold?: boolean;
                        rounding?: number;
                        prefix?: string;
                        suffix?: string;
                        formatter?: Formatter;
                    };
                };
                grid?: {
                    frame?: ChartFrame;
                    scale?: {
                        ticks?: number;
                        scaleMin?: number | null;
                        scaleMax?: number | null;
                    };
                    x?: {
                        showAxis?: boolean;
                        showHorizontalLines?: boolean;
                        linesColor?: string;
                        linesThickness?: number;
                        linesStrokeDasharray?: number;
                        axisColor?: string;
                        axisThickness?: number;
                        axisName?: {
                            show?: boolean;
                            text?: string;
                            fontSize?: number;
                            color?: string;
                            bold?: boolean;
                            offsetY?: number;
                        };
                        timeLabels?: {
                            show?: boolean;
                            values?: Array<number | string>;
                            datetimeFormatter?: AxisDateFormatter;
                            offsetY?: number;
                            rotation?: number;
                            autoRotate?: {
                                // v3
                                enable?: boolean; // v3
                                angle?: number; // v3
                            };
                            fontSize?: number;
                            color?: string;
                            bold?: boolean;
                            showOnlyFirstAndLast?: boolean;
                            showFirstAndLast?: boolean;
                            /**
                             * Evenly space time labels so they never overlap.
                             * Modulo is then used as the preferred density.
                             */
                            avoidOverlap?: {
                                enable?: boolean;
                                /** Minimum free space between two labels. Default: 8 */
                                minGap?: number;
                            };
                            showOnlyAtModulo?: boolean;
                            modulo?: number;
                        };
                    };
                    y?: {
                        position?: 'left' | 'right';
                        showAxis?: boolean;
                        showVerticalLines?: boolean;
                        linesColor?: string;
                        linesThickness?: number;
                        linesStrokeDasharray?: number;
                        axisColor?: string;
                        axisThickness?: number;
                        axisName?: {
                            show?: boolean;
                            text?: string;
                            fontSize?: number;
                            color?: string;
                            bold?: boolean;
                            offsetX?: number;
                        };
                        axisLabels?: {
                            formatter?: Formatter;
                            show?: boolean;
                            color?: string;
                            fontSize?: number;
                            bold?: boolean;
                            rounding?: number;
                        };
                    };
                };
            };
        };
        loading?: boolean;
        debug?: boolean;
    };

    export type VueUiStackbarExpose = {
        getData(): VueUiStackbarFormattedDatasetItem[];
        getWaterfallSteps(): VueUiStackbarWaterfallComputedStep[];
        getImage(options?: { scale?: number }): GetImagePromise;
        generateCsv(): void;
        generateImage(): void;
        generatePdf(): void;
        generateSvg(): void;
        toggleAnnotator(): void;
        toggleTable(): void;
        toggleLabels(): void;
        toggleTooltip(): void;
        toggleFullscreen(): void;
        showSeries(name: string): void;
        hideSeries(name: string): void;
        setZoomState(state: VueUiZoomState): void;
        resetZoom(): void;
        copyAlt(): Promise<void>;
    };

    export type VueUiStackbarFormattedDatasetItem = {
        absoluteIndex: number;
        datasetKey: string;
        color: string;
        id: string;
        name: string;
        series: number[];
        signedSeries: Array<-1 | 0 | 1>;
        proportions: number[];
        x: number[];
        y: number[];
        height: number[];
        horizontal_width: number[];
        horizontal_x: number[];
        horizontal_y: number[];
        rectKeys: string[];
        minimapRectKeys: string[];
        xMinimap: (params: { left: number; unitW: number }) => number[];
        yMinimap: (params: { minimapH: number }) => number[];
        heightMinimap: (params: { minimapH: number }) => number[];
        // Waterfall-only segment positions and colors. null = no segment
        waterfallSegments?: Array<VueUiStackbarWaterfallComputedSegment | null>;
        waterfallColors?: string[];
        minimapWaterfallColors?: string[];
    };

    export type VueUiStackbarTimeLabelSlotProps = {
        absoluteIndex: number;
        content: string;
        fill: string;
        fontSize: number;
        show: boolean;
        textAnchor: 'start' | 'middle' | 'end';
        transform: string;
        x: number;
        y: number;
    };

    export type VueUiStackbarSvgSlotProps = {
        svg: {
            data: VueUiStackbarFormattedDatasetItem[];
            drawingArea: {
                bottom: number;
                chartHeight: number;
                chartWidth: number;
                height: number;
                left: number;
                right: number;
                top: number;
                width: number;
            };
            isPrintingImg: boolean;
            isPrintingSvg: boolean;
            slicer: {
                start: number;
                end: number;
            };
            barWidth: number;
        };
    };

    export type VueUiStackbarTooltipDatapoint =
        VueUiStackbarInteractionDatapoint;

    export type VueUiStackbarTooltipSlotProps = {
        config: VueUiStackbarConfig;
        datapoint: VueUiStackbarTooltipDatapoint[];
        series: VueUiStackbarFormattedDatasetItem[];
        seriesIndex: number;
        timeLabel: string | null;
        waterfall: VueUiStackbarWaterfallComputedStep | null;
    };

    export type VueUiStackbarLegendItem = {
        absoluteIndex: number;
        color: string;
        datasetKey?: string; // Stable key for legend groups in waterfall datasets
        id: string;
        isSegregated: boolean;
        name: string;
        opacity: number;
        segregate: () => void;
        series: number[];
        shape: Shape;
        signedSeries: Array<-1 | 0 | 1>;
    };

    export type VueUiStackbarLegendSlotProps = {
        legend: VueUiStackbarLegendItem[];
    };

    export type VueUiStackbarProps = {
        config?: VueUiStackbarConfig;
        dataset: VueUiStackbarDatasetItem[];
        selectedXIndex?: number | null;
        zoomState?: VueUiZoomState; // synced
    };

    export type VueUiStackbarEmitSelectLegend =
        VueUiStackbarFormattedDatasetItem[];

    export type VueUiStackbarEmitSelectDatapoint = {
        datapoint: VueUiStackbarInteractionDatapoint[];
        period: {
            absoluteIndex: number;
            text: string;
        };
        // Added to waterfall events
        seriesIndex?: number;
        waterfall?: VueUiStackbarWaterfallComputedStep;
    };

    export type VueUiStackbarEmitSelectTimeLabel = {
        datapoint: VueUiStackbarInteractionDatapoint[];
        absoluteIndex: number;
        label: string;
        // Added to waterfall category selections
        waterfall?: VueUiStackbarWaterfallComputedStep;
    };

    export type VueUiStackbarEmitSelectX = {
        dataset: VueUiStackbarTooltipDatapoint[] | null;
        index: number | null;
        // For waterfall categories this is a string label
        indexLabel: number | string | null | undefined;
    };

    export type VueUiStackbarEmitCopyAlt = {
        config: VueUiStackbarConfig;
        dataset: VueUiStackbarFormattedDatasetItem[];
    };

    export type VueUiStackbarEmits = {
        selectLegend: (payload: VueUiStackbarEmitSelectLegend) => void;
        selectDatapoint: (payload: VueUiStackbarEmitSelectDatapoint) => void;
        selectTimeLabel: (payload: VueUiStackbarEmitSelectTimeLabel) => void;
        selectX: (payload: VueUiStackbarEmitSelectX) => void;
        copyAlt: (payload: VueUiStackbarEmitCopyAlt) => void;
        zoomStart: (payload: VueUiEmitZoom) => void;
        zoomEnd: (payload: VueUiEmitZoom) => void;
        zoomReset: () => void;
        'update:zoomState': (state: VueUiZoomState) => void;
    };

    const VueUiStackbarBase: DefineComponent<
        VueUiStackbarProps,
        {},
        {},
        {},
        {},
        {},
        {},
        VueUiStackbarEmits
    >;

    export const VueUiStackbar: typeof VueUiStackbarBase & {
        new (): VueUiStackbarExpose & {
            $slots: CommonAnnotatorSlots & {
                ['custom-menu-before']?: () => VNodeChild;
                ['custom-menu-after']?: () => VNodeChild;
                menuIcon?: (props: VueUiMenuIconSlotProps) => VNodeChild;
                optionTooltip?: () => VNodeChild;
                optionPdf?: () => VNodeChild;
                optionCsv?: () => VNodeChild;
                optionImg?: () => VNodeChild;
                optionSvg?: () => VNodeChild;
                optionTable?: () => VNodeChild;
                optionLabels?: () => VNodeChild;
                optionFullscreen?: (
                    props: VueUiOptionFullscreenSlotProps,
                ) => VNodeChild;
                optionAltCopy?: () => VNodeChild;
                optionAnnotator?: (
                    props: VueUiOptionAnnotatorSlotProps,
                ) => VNodeChild;
                ['chart-background']?: () => VNodeChild;
                pattern?: (props: VueUiPatternSlotProps) => VNodeChild;
                ['time-label']?: (
                    props: VueUiStackbarTimeLabelSlotProps,
                ) => VNodeChild;
                svg?: (props: VueUiStackbarSvgSlotProps) => VNodeChild;
                'svg-underlayer'?: (
                    props: VueUiStackbarSvgSlotProps,
                ) => VNodeChild;
                hint?: (
                    props: VueUiKeyboardNavigationHintSlotProps,
                ) => VNodeChild;
                watermark?: (props: VueUiWatermarkSlotProps) => VNodeChild;
                source?: () => VNodeChild;
                skeleton?: () => VNodeChild;
                ['tooltip-before']?: (
                    props: VueUiStackbarTooltipSlotProps,
                ) => VNodeChild;
                tooltip?: (props: VueUiStackbarTooltipSlotProps) => VNodeChild;
                ['tooltip-after']?: (
                    props: VueUiStackbarTooltipSlotProps,
                ) => VNodeChild;
                legend?: (props: VueUiStackbarLegendSlotProps) => VNodeChild;
                ['reset-action']?: (
                    props: VueUiResetActionSlotProps,
                ) => VNodeChild;
            };
        };
    };

    export type VueUiStacklineDatapointItem = VueUiStackbarDatapointItem & {
        shape: Shape;
        standalone: boolean;
    };

    export type VueUiStacklineSeriesItem = VueUiStackbarSeriesItem & {
        shape: Shape;
        standalone: boolean;
    };

    export type VueUiStacklineDatasetItem = VueUiStackbarStandardDatasetItem & {
        shape?: Shape;
        standalone?: boolean; // If true, series will not be part of stacked series
    };

    export type VueUiStacklineConfig = {
        devHints?: DevHints;
        skeletonConfig?: VueUiBuiltInSkeletonConfig<VueUiStacklineConfig> | null;
        skeletonDataset?: VueUiBuiltInSkeletonDataset<
            VueUiStacklineDatasetItem[]
        > | null;
        loading?: boolean;
        debug?: boolean;
        theme?: Theme;
        responsive?: boolean;
        a11y?: A11YConfig;
        transitions?: ChartTransitions;
        events?: {
            datapointEnter?: VueUiStacklineEvent;
            datapointLeave?: VueUiStacklineEvent;
            datapointClick?: VueUiStacklineEvent;
        };
        customPalette?: string[];
        useCssAnimation?: boolean;
        table?: {
            show?: boolean;
            useDialog?: boolean;
            responsiveBreakpoint?: number;
            columnNames?: {
                period?: string;
                total?: string;
            };
            th: ChartTableCell;
            td: ChartTableCell & {
                roundingValue?: number;
            };
        };
        userOptions?: ChartUserOptions<
            VueUiStacklineFormattedDatasetItem[],
            VueUiStacklineConfig
        >;
        style?: {
            fontFamily?: string;
            chart?: {
                backgroundColor?: string;
                color?: string;
                height?: number;
                width?: number;
                padding?: ChartPadding;
                timeTag?: {
                    show?: boolean;
                    backgroundColor?: string;
                    color?: string;
                    fontSize?: number;
                    circleMarker?: {
                        radius?: number;
                        color?: string;
                    };
                    useDefaultFormat?: boolean;
                    timeFormat?: string;
                    customFormat?:
                        | null
                        | ((
                              params: MinimalCustomFormatParams<
                                  VueUiStacklineDatapointItem[]
                              >,
                          ) => string);
                };
                title?: ChartTitle;
                legend?: ChartBaseLegend & {
                    backgroundColor?: string;
                    position?: 'top' | 'bottom';
                };
                zoom?: ChartZoom & {
                    preview?: {
                        enable?: boolean;
                        fill?: string;
                        stroke?: string;
                        strokeWidth?: number;
                        strokeDasharray?: number;
                    };
                    useDefaultFormat?: boolean;
                    timeFormat?: string;
                    customFormat?:
                        | null
                        | ((
                              params: MinimalCustomFormatParams<
                                  Array<
                                      VueUiStacklineDatapointItem & {
                                          absoluteIndex: number;
                                      }
                                  >
                              >,
                          ) => string);
                };
                highlighter?: {
                    color?: string;
                    opacity?: number;
                    useLine?: boolean;
                    lineDasharray?: number;
                    lineWidth?: number;
                };
                tooltip?: ChartTooltip & {
                    showValue?: boolean;
                    showPercentage?: boolean;
                    roundingValue?: number;
                    roundingPercentage?: number;
                    customFormat?:
                        | null
                        | ((
                              params: VueUiTooltipParams<
                                  VueUiStacklineDatapointItem[],
                                  VueUiStacklineSeriesItem[],
                                  VueUiStacklineConfig
                              >,
                          ) => string);
                    showTimeLabel?: boolean;
                    useDefaultTimeFormat?: boolean;
                    timeFormat?: string;
                    showTotal?: boolean;
                    totalTranslation?: string;
                };
                lines?: {
                    useArea?: boolean; // Only applied on stacked series (!standalone)
                    smooth?: boolean;
                    areaOpacity?: number;
                    distributed?: boolean;
                    showDistributedPercentage?: boolean;
                    strokeWidth?: number;
                    gradient?: {
                        show?: boolean;
                        intensity?: number;
                    };
                    path?: {
                        useSerieColor?: boolean;
                        stroke?: string;
                    };
                    dot?: {
                        show?: boolean;
                        showOnHover?: boolean;
                        hideAboveMaxSerieLength?: number;
                        useSerieColor?: boolean;
                        fill?: string;
                        stroke?: string;
                        strokeWidth?: number;
                        radius?: number;
                    };
                    totalValues?: {
                        show?: boolean;
                        offsetY?: number;
                        fontSize?: number;
                        bold?: boolean;
                        color?: string;
                    };
                    dataLabels?: {
                        hideAboveMaxSerieLength?: number;
                        offsetY?: number;
                        show?: boolean;
                        hideEmptyValues?: boolean;
                        hideUnderValue?: number | null;
                        hideEmptyPercentages?: boolean;
                        hideUnderPercentage?: number | null;
                        color?: string;
                        fontSize?: number;
                        bold?: boolean;
                        rounding?: number;
                        prefix?: string;
                        formatter?: Formatter;
                        suffix?: string;
                    };
                };
                grid?: {
                    frame?: ChartFrame;
                    scale?: {
                        ticks?: number;
                        scaleMin?: number | null;
                        scaleMax?: number | null;
                    };
                    x?: {
                        showAxis?: boolean;
                        showHorizontalLines?: boolean;
                        linesColor?: string;
                        linesThickness?: number;
                        linesStrokeDasharray?: number;
                        axisColor?: string;
                        axisThickness?: number;
                        axisName?: {
                            show?: boolean;
                            text?: string;
                            fontSize?: number;
                            color?: string;
                            bold?: boolean;
                            offsetY?: number;
                        };
                        timeLabels?: {
                            show?: boolean;
                            values?: Array<number | string>;
                            datetimeFormatter?: AxisDateFormatter;
                            offsetY?: number;
                            rotation?: number;
                            autoRotate?: {
                                enable?: boolean;
                                angle?: number;
                            };
                            fontSize?: number;
                            color?: string;
                            bold?: boolean;
                            showOnlyFirstAndLast?: boolean;
                            showFirstAndLast?: boolean;
                            /**
                             * Evenly space time labels so they never overlap.
                             * Modulo is then used as the preferred density.
                             */
                            avoidOverlap?: {
                                enable?: boolean;
                                /** Minimum free space between two labels. Default: 8 */
                                minGap?: number;
                            };
                            showOnlyAtModulo?: boolean;
                            modulo?: number;
                        };
                    };
                    y?: {
                        position?: 'left' | 'right';
                        showAxis?: boolean;
                        showVerticalLines?: boolean;
                        linesColor?: string;
                        linesThickness?: number;
                        linesStrokeDasharray?: number;
                        axisColor?: string;
                        axisThickness?: number;
                        axisName?: {
                            show?: boolean;
                            text?: string;
                            fontSize?: number;
                            color?: string;
                            bold?: boolean;
                            offsetX?: number;
                        };
                        axisLabels?: {
                            formatter?: Formatter;
                            show?: boolean;
                            color?: string;
                            fontSize?: number;
                            bold?: boolean;
                            rounding?: number;
                        };
                    };
                };
            };
        };
    };

    export type VueUiStacklineExpose = {
        getData(): Promise<
            Array<{
                absoluteIndex: number;
                color: string;
                height: number[];
                horizontal_width: number[];
                horizontal_x: number[];
                horizontal_y: number[];
                id: string;
                name: string;
                proportions: number[];
                series: number[];
                signedSeries: number[];
                x: number[];
                y: number[];
                standalone?: boolean;
            }>
        >;
        getImage(options?: { scale?: number }): GetImagePromise;
        generateCsv(): void;
        generateImage(): void;
        generateSvg(): void;
        generatePdf(): void;
        toggleAnnotator(): void;
        toggleTable(): void;
        toggleLabels(): void;
        toggleTooltip(): void;
        toggleFullscreen(): void;
        setZoomState(state: VueUiZoomState): void;
        resetZoom(): void;
    };

    export type VueUiStacklineFormattedDatasetItem = {
        absoluteIndex: number;
        baseY: number[];
        color: string;
        fullSeries: Array<number | null>;
        id: string;
        name: string;
        points: Array<{ x: number; y: number }>;
        proportions: Array<number | null>;
        rel: number[];
        series: Array<number | null>;
        seriesSource: Array<number | null>;
        shape: Shape;
        signedSeries: Array<0 | 1>;
        smoothArea: string;
        smoothPath: string;
        standalone: boolean;
        straightArea: string;
        straightPath: string;
        topY: number[];
        x: number[];
        xMinimap: ({
            left,
            unitW,
        }: {
            left: number;
            unitW: number;
        }) => number[];
        yMinimap: ({ minimapH }: { minimapH: number }) => number[];
        yMinimapBase: ({ minimapH }: { minimapH: number }) => number[];
    };

    export type VueUiStacklineTimeLabelSlotProps =
        VueUiStackbarTimeLabelSlotProps;

    export type VueUiStacklineSvgSlotProps = {
        svg: {
            data: VueUiStacklineFormattedDatasetItem[];
            drawingArea: {
                chartHeight: number;
                chartWidth: number;
                top: number;
                right: number;
                bottom: number;
                left: number;
                width: number;
                height: number;
            };
            isPrintingImg: boolean;
            isPrintingSvg: boolean;
            slicer: {
                start: number;
                end: number;
            };
        };
    };

    export type VueUiStacklineLegendItem = VueUiStackbarLegendItem & {
        seriesSource: Array<null | number>;
        standalone: boolean;
    };

    export type VueUiStacklineLegendSlotProps = {
        legend: VueUiStacklineLegendItem[];
    };

    export type VueUiStacklineTooltipDatapoint = {
        color: string;
        comments: string[];
        id: string;
        name: string;
        shape: Shape;
        slotAbsoluteIndex: number;
        sourceValue: number | undefined;
        standalone: boolean;
        value: number | null;
    };

    export type VueUiStacklineTooltipSlotProps = {
        absoluteIndex: number;
        config: VueUiStacklineConfig;
        datapoint: VueUiStacklineTooltipDatapoint[];
        series: VueUiStacklineFormattedDatasetItem[];
        seriesIndex: number;
        timeLabel: string;
    };

    export type VueUiStacklineProps = {
        config?: VueUiStacklineConfig;
        dataset: VueUiStacklineDatasetItem[];
        selectedXIndex?: number | null;
        zoomState?: VueUiZoomState; // synced
    };

    export type VueUiStacklineEmitSelectLegend =
        VueUiStacklineFormattedDatasetItem[];

    export type VueUiStacklineEmitSelectDatapoint = {
        datapoint: VueUiStacklineDatasetItem[];
        period: {
            absoluteIndex: number;
            text: string;
        };
    };

    export type VueUiStacklineEmitSelectTimeLabel = {
        datapoint: VueUiStacklineDatapointItem[];
        absoluteIndex: number;
        label: string;
    };

    export type VueUiStacklineEmitSelectX = {
        dataset: VueUiStacklineTooltipDatapoint[] | null;
        index: number | null;
        indexLabel: number | null | undefined;
    };

    export type VueUiStacklineEmitCopyAlt = {
        config: VueUiStacklineConfig;
        dataset: VueUiStacklineFormattedDatasetItem[];
    };

    export type VueUiStacklineEmits = {
        selectLegend: (payload: VueUiStacklineEmitSelectLegend) => void;
        selectDatapoint: (payload: VueUiStacklineEmitSelectDatapoint) => void;
        selectTimeLabel: (payload: VueUiStacklineEmitSelectTimeLabel) => void;
        selectX: (payload: VueUiStacklineEmitSelectX) => void;
        copyAlt: (payload: VueUiStacklineEmitCopyAlt) => void;
        zoomStart: (payload: VueUiEmitZoom) => void;
        zoomEnd: (payload: VueUiEmitZoom) => void;
        zoomReset: () => void;
        'update:zoomState': (state: VueUiZoomState) => void;
    };

    const VueUiStacklineBase: DefineComponent<
        VueUiStacklineProps,
        {},
        {},
        {},
        {},
        {},
        {},
        VueUiStacklineEmits
    >;

    export const VueUiStackline: typeof VueUiStacklineBase & {
        new (): VueUiStacklineExpose & {
            $slots: CommonAnnotatorSlots & {
                ['custom-menu-before']?: () => VNodeChild;
                ['custom-menu-after']?: () => VNodeChild;
                menuIcon?: (props: VueUiMenuIconSlotProps) => VNodeChild;
                optionTooltip?: () => VNodeChild;
                optionPdf?: () => VNodeChild;
                optionCsv?: () => VNodeChild;
                optionImg?: () => VNodeChild;
                optionSvg?: () => VNodeChild;
                optionTable?: () => VNodeChild;
                optionLabels?: () => VNodeChild;
                optionFullscreen?: (
                    props: VueUiOptionFullscreenSlotProps,
                ) => VNodeChild;
                optionAltCopy?: () => VNodeChild;
                optionAnnotator?: (
                    props: VueUiOptionAnnotatorSlotProps,
                ) => VNodeChild;
                ['chart-background']?: () => VNodeChild;
                pattern?: (props: VueUiPatternSlotProps) => VNodeChild;
                ['time-label']?: (
                    props: VueUiStacklineTimeLabelSlotProps,
                ) => VNodeChild;
                svg?: (props: VueUiStacklineSvgSlotProps) => VNodeChild;
                'svg-underlayer'?: (
                    props: VueUiStacklineSvgSlotProps,
                ) => VNodeChild;
                hint?: (
                    props: VueUiKeyboardNavigationHintSlotProps,
                ) => VNodeChild;
                watermark?: (props: VueUiWatermarkSlotProps) => VNodeChild;
                source?: () => VNodeChild;
                skeleton?: () => VNodeChild;
                legend?: (props: VueUiStacklineLegendSlotProps) => VNodeChild;
                ['reset-action']?: (
                    props: VueUiResetActionSlotProps,
                ) => VNodeChild;
                ['tooltip-before']?: (
                    props: VueUiStacklineTooltipSlotProps,
                ) => VNodeChild;
                tooltip?: (props: VueUiStacklineTooltipSlotProps) => VNodeChild;
                ['tooltip-after']?: (
                    props: VueUiStacklineTooltipSlotProps,
                ) => VNodeChild;
            };
        };
    };

    export type VueUiBulletSegment = {
        name: string;
        from: number;
        to: number;
        color?: string;
    };

    export type VueUiBulletDataset = {
        value: number;
        target: number;
        segments: VueUiBulletSegment[];
    };

    export type VueUiBulletConfig = {
        devHints?: DevHints;
        skeletonDataset?: VueUiBuiltInSkeletonConfig<VueUiBulletDataset> | null;
        skeletonConfig?: VueUiBuiltInSkeletonConfig<VueUiBulletConfig> | null;
        debug?: boolean; // v3
        loading?: boolean; // v3
        responsive?: boolean; // v3
        theme?: Theme;
        userOptions?: ChartUserOptions<VueUiBulletDataset, VueUiBulletConfig>;
        style?: {
            fontFamily?: string;
            chart?: {
                backgroundColor?: string;
                color?: string;
                height?: number;
                width?: number;
                padding?: ChartPadding;
                animation?: {
                    show?: boolean;
                    animationFrames?: number;
                };
                segments?: {
                    baseColor?: string;
                    dataLabels?: {
                        show?: boolean;
                        color?: string;
                        fontSize?: number;
                        formatter?: Formatter;
                        bold?: boolean;
                        prefix?: string;
                        suffix?: string;
                        rounding?: number;
                        offsetY?: number;
                    };
                    ticks?: {
                        show?: boolean;
                        divisions?: number;
                        stroke?: string;
                    };
                };
                target?: {
                    show?: boolean;
                    onTop?: boolean;
                    color?: string;
                    rounded?: boolean;
                    heightRatio?: number;
                    stroke?: string;
                    strokeWidth?: number;
                    width?: number;
                };
                valueBar?: {
                    color?: string;
                    heightRatio?: number;
                    stroke?: string;
                    strokeWidth?: number;
                    label?: {
                        show?: boolean;
                        color?: string;
                        fontSize?: number;
                        bold?: boolean;
                        offsetY?: number;
                    };
                };
                title?: ChartTitle;
                legend?: ChartBaseLegend & {
                    roundingValue?: number;
                    position?: 'bottom' | 'top';
                };
            };
        };
    };

    export type VueUiBulletExpose = {
        getData(): Promise<{
            chunks: Array<Record<string, any>>;
            scale: Record<string, any>;
            target: {
                x: number;
            };
            ticks: Array<{
                value: number;
                x: number;
                y: number;
            }>;
            value: {
                width: number;
            };
        }>;
        getImage(options?: { scale?: number }): GetImagePromise;
        generateImage(): void;
        generatePdf(): void;
        generateSvg(): void;
        toggleAnnotator(): void;
        toggleFullscreen(): void;
    };

    export type VueUiBulletProps = {
        config?: VueUiBulletConfig;
        dataset: VueUiBulletDataset;
    };

    export type VueUiBulletSvgSlotProps = {
        svg: {
            isPrintingImg: boolean;
            isPrintingSvg: boolean;
            height: number;
            width: number;
            left: number;
            right: number;
            top: number;
            bottom: number;
            chartWidth: number;
            chartHeight: number;
        };
    };

    export type VueUiBulletLegendItem = VueUiBulletSegment & {
        color: string;
        display: string;
        height: number;
        shape: Shape;
        value: string;
        width: number;
        x: number;
        y: number;
    };

    export type VueUiBulletLegendSlotProps = {
        legend: VueUiBulletLegendItem[];
    };

    export type VueUiBulletEmitCopyAlt = {
        config: VueUiBulletConfig;
        dataset: VueUiBulletDataset;
    };

    export type VueUiBulletEmits = {
        copyAlt: (payload: VueUiBulletEmitCopyAlt) => void;
    };

    const VueUiBulletBase: DefineComponent<
        VueUiBulletProps,
        {},
        {},
        {},
        {},
        {},
        {},
        VueUiBulletEmits
    >;

    export const VueUiBullet: typeof VueUiBulletBase & {
        new (): VueUiBulletExpose & {
            $slots: CommonAnnotatorSlots & {
                ['custom-menu-before']?: () => VNodeChild;
                ['custom-menu-after']?: () => VNodeChild;
                menuIcon?: (props: VueUiMenuIconSlotProps) => VNodeChild;
                optionPdf?: () => VNodeChild;
                optionImg?: () => VNodeChild;
                optionSvg?: () => VNodeChild;
                optionFullscreen?: (
                    props: VueUiOptionFullscreenSlotProps,
                ) => VNodeChild;
                optionAnnotator?: (
                    props: VueUiOptionAnnotatorSlotProps,
                ) => VNodeChild;
                optionAltCopy?: () => VNodeChild;
                ['chart-background']?: () => VNodeChild;
                svg?: (props: VueUiBulletSvgSlotProps) => VNodeChild;
                'svg-underlayer'?: (
                    props: VueUiBulletSvgSlotProps,
                ) => VNodeChild;
                watermark?: (props: VueUiWatermarkSlotProps) => VNodeChild;
                legend?: (props: VueUiBulletLegendSlotProps) => VNodeChild;
                source?: () => VNodeChild;
                skeleton?: () => VNodeChild;
            };
        };
    };

    export type VueUiFunnelDatasetItem = {
        name: string;
        value: number;
        color?: string;
    };

    export type VueUiFunnelConfig = {
        debug?: boolean;
        devHints?: DevHints;
        theme?: Theme;
        responsive?: boolean;
        responsiveProportionalSizing?: boolean;
        useCssAnimation?: boolean;
        table?: {
            show?: boolean;
            useDialog?: boolean;
            responsiveBreakpoint?: number;
            th?: ChartTableCell;
            td?: ChartTableCell & {
                roundingValue?: number;
                roundingPercentage?: number;
            };
            columnNames?: {
                series?: string;
                value?: string;
                percentage?: string;
            };
        };
        userOptions?: ChartUserOptions<
            VueUiFunnelDatasetItem[],
            VueUiFunnelConfig
        >;
        style?: {
            fontFamily?: string;
            chart?: {
                backgroundColor?: string;
                color?: string;
                width?: number;
                height?: number;
                title?: ChartTitle;
                padding?: ChartPadding;
                barCircleSpacingRatio?: number;
                circles?: {
                    stroke?: string;
                    strokeWidth?: number;
                    dataLabels?: {
                        formatter?: Formatter;
                        fontSize?: number;
                        offsetY?: number;
                        adaptColorToBackground?: boolean;
                        color?: string;
                        rounding?: number;
                        bold?: boolean;
                    };
                };
                circleLinks?: {
                    show?: boolean;
                    color?: string;
                    widthRatio?: number;
                };
                area?: {
                    show?: boolean;
                    color?: string;
                };
                bars?: {
                    stroke?: string;
                    defaultColor?: string;
                    strokeWidth?: number;
                    gapRatio?: number;
                    borderRadius?: number;
                    dataLabels?: {
                        name?: {
                            fontSize?: number;
                            color?: string;
                            bold?: boolean;
                            offsetX?: number;
                            offsetY?: number;
                        };
                        value?: {
                            formatter?: Formatter;
                            fontSize?: number;
                            rounding?: number;
                            bold?: boolean;
                            color?: string;
                            prefix?: string;
                            suffix?: string;
                            offsetX?: number;
                            offsetY?: number;
                        };
                    };
                };
            };
        };
    };

    export type VueUiFunnelExpose = {
        getData(): Promise<VueUiFunnelDatasetItem[]>;
        getImage(options?: { scale?: number }): GetImagePromise;
        generateCsv(): void;
        generateImage(): void;
        generateSvg(): void;
        generatePdf(): void;
        toggleAnnotator(): void;
        toggleTable(): void;
        toggleFullscreen(): void;
    };

    export type VueUiFunnelSvgSlotProps = {
        svg: {
            height: number;
            isPrintingImg: boolean;
            isPrintingSvg: boolean;
            width: number;
        };
    };

    export type VueUiFunnelProps = {
        dataset: VueUiFunnelDatasetItem[];
        config?: VueUiFunnelConfig;
    };

    export type VueUiFunnelEmitCopyAlt = {
        config: VueUiFunnelConfig;
        dataset: VueUiFunnelDatasetItem[];
    };

    export type VueUiFunnelEmits = {
        copyAlt: (payload: VueUiFunnelEmitCopyAlt) => void;
    };

    const VueUiFunnelBase: DefineComponent<
        VueUiFunnelProps,
        {},
        {},
        {},
        {},
        {},
        {},
        VueUiFunnelEmits
    >;

    export const VueUiFunnel: typeof VueUiFunnelBase & {
        new (): VueUiFunnelExpose & {
            $slots: CommonAnnotatorSlots & {
                ['custom-menu-before']?: () => VNodeChild;
                ['custom-menu-after']?: () => VNodeChild;
                menuIcon?: (props: VueUiMenuIconSlotProps) => VNodeChild;
                optionPdf?: () => VNodeChild;
                optionCsv?: () => VNodeChild;
                optionImg?: () => VNodeChild;
                optionSvg?: () => VNodeChild;
                optionTable?: () => VNodeChild;
                optionFullscreen?: (
                    props: VueUiOptionFullscreenSlotProps,
                ) => VNodeChild;
                optionAnnotator?: (
                    props: VueUiOptionAnnotatorSlotProps,
                ) => VNodeChild;
                optionAltCopy?: () => VNodeChild;
                ['chart-background']?: () => VNodeChild;
                svg?: (props: VueUiFunnelSvgSlotProps) => VNodeChild;
                'svg-underlayer'?: (
                    props: VueUiFunnelSvgSlotProps,
                ) => VNodeChild;
                watermark?: (props: VueUiWatermarkSlotProps) => VNodeChild;
                source?: () => VNodeChild;
            };
        };
    };

    export type VueUiHistoryPlotDatasetItem = {
        name: string;
        values: Array<{ x: number; y: number; label?: string }>;
        color?: string;
        smooth?: boolean;
        temperatureColors?: string[];
        temperatureAngle?: number;
        usePlotTemperatureColors?: boolean;
        temperatureIndependant?: boolean;
    };

    export type VueUiHistoryPlotConfig = {
        devHints?: DevHints;
        skeletonDataset?: VueUiBuiltInSkeletonDataset<
            VueUiHistoryPlotDatasetItem[]
        > | null;
        skeletonConfig?: VueUiBuiltInSkeletonConfig<VueUiHistoryPlotConfig> | null;
        debug?: boolean; // v3
        loading?: boolean; // v3
        responsive?: boolean;
        a11y?: A11YConfig;
        transitions?: ChartTransitions;
        events?: {
            // v3
            datapointEnter?: VueUiHistoryPlotEvent; // v3
            datapointLeave?: VueUiHistoryPlotEvent; // v3
            datapointClick?: VueUiHistoryPlotEvent; // v3
        };
        responsiveProportionalSizing?: boolean;
        theme?: Theme;
        customPalette?: string[];
        useCssAnimation?: boolean;
        userOptions?: ChartUserOptions<
            VueUiHistoryPlotFormattedDatapoint[],
            VueUiHistoryPlotConfig
        >;
        table?: {
            show?: boolean;
            useDialog?: boolean;
            responsiveBreakpoint?: number;
            th?: ChartTableCell;
            td?: ChartTableCell & {
                roundingValue?: number;
            };
            columnNames?: {
                series?: string;
                datapoint?: string;
                x?: string;
                y?: string;
            };
        };
        style?: {
            fontFamily?: string;
            chart?: {
                backgroundColor?: string;
                color?: string;
                height?: number;
                width?: number;
                padding?: ChartPadding;
                grid?: {
                    xAxis?: {
                        show?: boolean;
                        stroke?: string;
                        strokeWidth?: number;
                    };
                    horizontalLines?: {
                        show?: boolean;
                        stroke?: string;
                        strokeWidth?: number;
                    };
                    yAxis?: {
                        show?: boolean;
                        stroke?: string;
                        strokeWidth?: number;
                    };
                    verticalLines?: {
                        show?: boolean;
                        stroke?: string;
                        strokeWidth?: number;
                    };
                };
                axes?: {
                    x?: {
                        scaleMin?: number | null;
                        scaleMax?: number | null;
                        ticks?: number;
                        labels?: {
                            show?: boolean;
                            fontSize?: number;
                            color?: string;
                            bold?: boolean;
                            rounding?: number;
                            offsetY?: number;
                            rotation?: number;
                            autoRotate?: {
                                // v3
                                enable?: boolean; // v3
                                angle?: number; // v3
                            };
                            formatter?: Formatter;
                            prefix?: string;
                            suffix?: string;
                        };
                        name?: {
                            text?: string;
                            fontSize?: number;
                            offsetX?: number;
                            offsetY?: number;
                            bold?: boolean;
                            color?: string;
                        };
                    };
                    y?: {
                        scaleMin?: number | null;
                        scaleMax?: number | null;
                        ticks?: number;
                        labels?: {
                            show?: boolean;
                            fontSize?: number;
                            color?: string;
                            bold?: boolean;
                            rounding?: number;
                            offsetX?: number;
                            formatter?: Formatter;
                            prefix?: string;
                            suffix?: string;
                        };
                        name?: {
                            text?: string;
                            fontSize?: number;
                            offsetX?: number;
                            offsetY?: number;
                            bold?: boolean;
                            color?: string;
                        };
                    };
                };
                plots?: {
                    radius?: number;
                    stroke?: string;
                    strokeWidth?: number;
                    unselectedOpacity?: number;
                    gradient?: {
                        show?: boolean;
                        intensity?: number;
                    };
                    indexLabels?: {
                        show?: boolean;
                        startAtZero?: boolean;
                        adaptColorToBackground?: boolean;
                        color?: string;
                        fontSize?: number;
                        bold?: boolean;
                        offsetY?: number;
                        offsetX?: number;
                    };
                    labels?: {
                        show?: boolean;
                        fontSize?: number;
                        color?: string;
                        bold?: boolean;
                        offsetY?: number;
                        offsetX?: number;
                    };
                };
                paths?: {
                    show?: boolean;
                    strokeWidth?: number;
                    useSerieColor?: boolean;
                    stroke?: string;
                };
                legend?: ChartBaseLegend & {
                    backgroundColor?: string;
                    position?: 'bottom' | 'top';
                };
                title?: ChartTitle;
                tooltip?: ChartTooltip & {
                    customFormat?:
                        | null
                        | ((
                              params: VueUiTooltipParams<
                                  VueUiHistoryPlotDatapoint,
                                  VueUiHistoryPlotDatpointSeries[],
                                  VueUiHistoryPlotConfig
                              >,
                          ) => string);
                };
            };
        };
    };

    export type VueUiHistoryPlotDatapoint = {
        color: string;
        id: string;
        label: string;
        seriesName: string;
        valueX: number;
        valueY: number;
        x: number;
        y: number;
    };

    export type VueUiHistoryPlotDatapointEvent = VueUiHistoryPlotDatapoint & {
        plotIndex: number;
        seriesIndex: number;
    };

    export type VueUiHistoryPlotDatpointSeries = VueUiHistoryPlotDatasetItem & {
        seriesIndex: number;
    };

    export type VueUiHistoryPlotFormattedDatapoint = {
        color: string;
        name: string;
        path: string;
        plots: VueUiHistoryPlotDatapoint[];
        seriesIndex: number;
        values: Array<{
            x: number;
            y: number;
            label: string;
        }>;
    };

    export type VueUiHistoryPlotLegendItem = VueUiHistoryPlotDatpointSeries & {
        isSegregated: boolean;
        opacity: number;
        segregate: () => void;
        shape: Shape;
    };

    export type VueUiHistoryPlotExpose = {
        getData(): Promise<VueUiHistoryPlotFormattedDatapoint[]>;
        getImage(options?: { scale?: number }): GetImagePromise;
        generateCsv(): void;
        generateImage(): void;
        generatePdf(): void;
        generateSvg(): void;
        toggleAnnotator(): void;
        toggleTooltip(): void;
        toggleTable(): void;
        toggleFullscreen(): void;
        showSeries(name: string): void;
        hideSeries(name: string): void;
    };

    export type VueUiHistoryPlotSvgSlotProps = {
        svg: {
            drawingArea: {
                bottom: number;
                height: number;
                left: number;
                right: number;
                top: number;
                width: number;
            };
            height: number;
            isPrintingImg: boolean;
            isPrintingSvg: boolean;
            width: number;
        };
    };

    export type VueUiHistoryPlotLegendSlotProps = {
        legend: VueUiHistoryPlotLegendItem[];
    };

    export type VueUiHistoryPlotTooltipSlotProps = {
        config: VueUiHistoryPlotConfig;
        datapoint: VueUiHistoryPlotDatapoint;
        plotIndex: number;
        series: VueUiHistoryPlotFormattedDatapoint[];
        seriesIndex: number;
    };

    export type VueUiHistoryPlotProps = {
        config?: VueUiHistoryPlotConfig;
        dataset: VueUiHistoryPlotDatasetItem[];
    };

    export type VueUiHistoryPlotEmitSelectLegend =
        VueUiHistoryPlotFormattedDatapoint[];

    export type VueUiHistoryPlotEmitSelectDatapoint = VueUiHistoryPlotDatapoint;

    export type VueUiHistoryPlotEmitCopyAlt = {
        config: VueUiHistoryPlotConfig;
        dataset: VueUiHistoryPlotFormattedDatapoint[];
    };

    export type VueUiHistoryPlotEmits = {
        selectLegend: (payload: VueUiHistoryPlotEmitSelectLegend) => void;
        selectDatapoint: (payload: VueUiHistoryPlotEmitSelectDatapoint) => void;
        copyAlt: (payload: VueUiHistoryPlotEmitCopyAlt) => void;
    };

    const VueUiHistoryPlotBase: DefineComponent<
        VueUiHistoryPlotProps,
        {},
        {},
        {},
        {},
        {},
        {},
        VueUiHistoryPlotEmits
    >;

    export const VueUiHistoryPlot: typeof VueUiHistoryPlotBase & {
        new (): VueUiHistoryPlotExpose & {
            $slots: CommonAnnotatorSlots & {
                ['custom-menu-before']?: () => VNodeChild;
                ['custom-menu-after']?: () => VNodeChild;
                menuIcon?: (props: VueUiMenuIconSlotProps) => VNodeChild;
                optionTooltip?: () => VNodeChild;
                optionPdf?: () => VNodeChild;
                optionCsv?: () => VNodeChild;
                optionImg?: () => VNodeChild;
                optionSvg?: () => VNodeChild;
                optionTable?: () => VNodeChild;
                optionFullscreen?: (
                    props: VueUiOptionFullscreenSlotProps,
                ) => VNodeChild;
                optionAnnotator?: (
                    props: VueUiOptionAnnotatorSlotProps,
                ) => VNodeChild;
                optionAltCopy?: () => VNodeChild;
                ['chart-background']?: () => VNodeChild;
                svg?: (props: VueUiHistoryPlotSvgSlotProps) => VNodeChild;
                'svg-underlayer'?: (
                    props: VueUiHistoryPlotSvgSlotProps,
                ) => VNodeChild;
                hint?: (
                    props: VueUiKeyboardNavigationHintSlotProps,
                ) => VNodeChild;
                watermark?: (props: VueUiWatermarkSlotProps) => VNodeChild;
                legend?: (props: VueUiHistoryPlotLegendSlotProps) => VNodeChild;
                source?: () => VNodeChild;
                ['tooltip-before']?: (
                    props: VueUiHistoryPlotTooltipSlotProps,
                ) => VNodeChild;
                tooltip?: (
                    props: VueUiHistoryPlotTooltipSlotProps,
                ) => VNodeChild;
                ['tooltip-after']?: (
                    props: VueUiHistoryPlotTooltipSlotProps,
                ) => VNodeChild;
                skeleton?: () => VNodeChild;
            };
        };
    };

    export type VueUiCirclePackDatasetItem = {
        [key: string]: unknown;
        name: string;
        value: number;
        color?: string;
        children?: VueUiCirclePackDatasetItem[];
    };

    export type VueUiCirclePackDatapoint = {
        [key: string]: unknown;
        name: string;
        value: number;
        r: number;
        id: string;
        color: string;
        x: number;
        y: number;
        childCount: number;
        children: VueUiCirclePackDatapoint[];
        depth: number;
        hasChildren: boolean;
        hierarchyPath: number[];
        leafCount: number;
        parentId: string;
        parentName: string;
        rootId: string;
    };

    export type VueUiCirclePackConfig = {
        devHints?: DevHints;
        skeletonDataset?: VueUiBuiltInSkeletonDataset<
            VueUiCirclePackDatasetItem[]
        > | null;
        skeletonConfig?: VueUiBuiltInSkeletonConfig<VueUiCirclePackConfig> | null;
        debug?: boolean; // v3
        responsive?: boolean;
        loading?: boolean; // v3
        a11y?: A11YConfig;
        transitions?: ChartTransitions;
        events?: {
            // v3
            datapointEnter?: VueUiCirclePackEvent; // v3
            datapointLeave?: VueUiCirclePackEvent; // v3
            datapointClick?: VueUiCirclePackEvent; // v3
        };
        theme?: Theme;
        customPalette?: string[];
        userOptions?: ChartUserOptions<
            VueUiCirclePackDatapoint[],
            VueUiCirclePackConfig
        >;
        table?: {
            show?: boolean;
            useDialog?: boolean;
            responsiveBreakpoint?: number;
            th?: ChartTableCell;
            td?: ChartTableCell;
            columnNames?: {
                datapoint?: string;
                parent?: string;
                depth?: string;
                value?: string;
            };
        };
        style?: {
            fontFamily?: string;
            chart?: {
                width?: number;
                height?: number;
                backgroundColor?: string;
                color?: string;
                title?: ChartTitle;
                circles?: {
                    stroke?: string;
                    strokeWidth?: number;
                    selectedShadowColor?: string;
                    gradient?: {
                        show?: boolean;
                        intensity?: number;
                    };
                    labels?: {
                        parents?: {
                            show?: boolean;
                        };
                        children?: {
                            show?: boolean;
                        };
                        name?: {
                            show?: boolean;
                            bold?: boolean;
                            offsetY?: number;
                            color?: string;
                            fontSizeRatio?: number;
                        };
                        value?: {
                            show?: boolean;
                            color?: string;
                            rounding?: number;
                            prefix?: string;
                            suffix?: string;
                            formatter?: Formatter;
                            bold?: boolean;
                            offsetY?: number;
                            fontSizeRatio?: number;
                        };
                    };
                };
                parentTooltips?: {
                    show?: boolean;
                    fontSizeRatio?: number;
                    borderRadiusRatio?: number;
                    color?: string;
                    filter?: string;
                    backgroundColor?: string;
                    strokeWidth?: number;
                    useSerieColor?: boolean;
                    stroke?: string;
                    link?: {
                        strokeWidth?: number;
                        strokeDasharray?: number;
                        opacity?: number;
                        useSerieColor?: boolean;
                        stroke?: string;
                    };
                };
                tooltip?: ChartTooltip & {
                    customFormat?:
                        | null
                        | ((
                              params: VueUiTooltipParams<
                                  VueUiCirclePackDatapoint,
                                  VueUiCirclePackDatapoint[],
                                  VueUiCirclePackConfig
                              >,
                          ) => string);
                };
                zoom?: {
                    show?: boolean;
                    speed?: number;
                };
            };
        };
    };

    export type VueUiCirclePackExpose = {
        getData(): Promise<Array<VueUiCirclePackDatapoint>>;
        getImage(options?: { scale?: number }): GetImagePromise;
        generateCsv(): void;
        generateImage(): void;
        generateSvg(): void;
        generatePdf(): void;
        toggleTable(): void;
        toggleAnnotator(): void;
        toggleFullscreen(): void;
        copyAlt(): void;
        toggleZoom(): void;
        resetZoom(): void;
    };

    export type VueUiCirclePackParentTooltip = {
        datapoint: VueUiCirclePackDatapoint;
        anchorX: number;
        anchorY: number;
        height: number;
        lineX: number;
        lineY: number;
        width: number;
        x: number;
        y: number;
        id: string;
        color: string;
        lines: string[];
        fontSize: number;
        lineHeight: number;
        paddingX: number;
        paddingY: number;
    };

    export type VueUiCirclePackParentTooltipSlotProps =
        VueUiCirclePackParentTooltip;

    export type VueUiCirclePackDataLabelSlotProps = VueUiCirclePackDatapoint & {
        createTSpans: (args: CreateTSpansArgs) => string;
        fontSize: { name: number; value: number };
        key: number;
    };

    export type VueUiCirclePackCircleSlotProps = VueUiCirclePackDatapoint & {
        isSelected: boolean;
        isDescendantOfSelected: boolean;
        uid: string;
        showLabel: boolean;
    };

    export type VueUiCirclePackSvgSlotProps = {
        svg: {
            drawingArea: { height: number; width: number };
            height: number;
            isPrintingImg: boolean;
            isPrintingSvg: boolean;
            width: number;
        };
    };

    export type VueUiCircleDatapointTooltipSlotProps = {
        datapoint: VueUiCirclePackDatapoint;
        series: VueUiCirclePackDatapoint[];
        seriesIndex: number;
        config: VueUiCirclePackConfig;
    };

    export type VueUiCirclePackOptionZoomSlotProps = {
        toggleZoom: () => void;
        isZoomLocked: boolean;
    };

    export type VueUiCirclePackProps = {
        config?: VueUiCirclePackConfig;
        dataset: VueUiCirclePackDatasetItem[];
    };

    export type VueUiCirclePackEmitSelectDatapoint = VueUiCirclePackDatapoint;
    export type VueUiCirclePackEmitCopyAlt = {
        config: VueUiCirclePackConfig;
        dataset: VueUiCirclePackDatapoint[];
        flattenedDataset: VueUiCirclePackDatapoint[];
    };

    export type VueUiCirclePackEmits = {
        selectDatapoint: (payload: VueUiCirclePackEmitSelectDatapoint) => void;
        copyAlt: (payload: VueUiCirclePackEmitCopyAlt) => void;
    };

    const VueUiCirclePackBase: DefineComponent<
        VueUiCirclePackProps,
        {},
        {},
        {},
        {},
        {},
        {},
        VueUiCirclePackEmits
    >;

    export const VueUiCirclePack: typeof VueUiCirclePackBase & {
        new (): VueUiCirclePackExpose & {
            $slots: CommonAnnotatorSlots & {
                ['custom-menu-before']?: () => VNodeChild;
                ['custom-menu-after']?: () => VNodeChild;
                menuIcon?: (props: VueUiMenuIconSlotProps) => VNodeChild;
                optionTooltip?: () => VNodeChild;
                optionPdf?: () => VNodeChild;
                optionCsv?: () => VNodeChild;
                optionImg?: () => VNodeChild;
                optionSvg?: () => VNodeChild;
                optionTable?: () => VNodeChild;
                optionZoom?: (
                    props: VueUiCirclePackOptionZoomSlotProps,
                ) => VNodeChild;
                optionFullscreen?: (
                    props: VueUiOptionFullscreenSlotProps,
                ) => VNodeChild;
                optionAnnotator?: (
                    props: VueUiOptionAnnotatorSlotProps,
                ) => VNodeChild;
                optionAltCopy?: () => VNodeChild;
                ['chart-background']?: () => VNodeChild;
                pattern?: (props: VueUiPatternSlotProps) => VNodeChild;
                ['data-label']?: (
                    props: VueUiCirclePackDataLabelSlotProps,
                ) => VNodeChild;
                circle?: (props: VueUiCirclePackCircleSlotProps) => VNodeChild;
                svg?: (props: VueUiCirclePackSvgSlotProps) => VNodeChild;
                'svg-underlayer'?: (
                    props: VueUiCirclePackSvgSlotProps,
                ) => VNodeChild;
                hint?: (
                    props: VueUiKeyboardNavigationHintSlotProps,
                ) => VNodeChild;
                watermark?: (props: VueUiWatermarkSlotProps) => VNodeChild;
                source?: () => VNodeChild;
                ['tooltip-before']?: (
                    props: VueUiCircleDatapointTooltipSlotProps,
                ) => VNodeChild;
                tooltip?: (
                    props: VueUiCircleDatapointTooltipSlotProps,
                ) => VNodeChild;
                ['tooltip-after']?: (
                    props: VueUiCircleDatapointTooltipSlotProps,
                ) => VNodeChild;
                skeleton?: () => VNodeChild;
                ['parent-tooltip']?: (
                    props: VueUiCirclePackParentTooltipSlotProps,
                ) => VNodeChild;
            };
        };
    };

    export type VueUiWorldDatapoint = {
        category: string | null;
        code: string;
        color: string;
        geo: {
            geometry: {
                coordinates: Array<Array<Array<Array<number>>>>;
                type: string;
            };
            properties: {
                admin: string;
                iso_a3: string;
                name: string;
            };
            type: string;
        };
        geometry: {
            coordinates: Array<Array<Array<number>>>;
            type: string;
        };
        isActive: boolean;
        name: string;
        path: string;
        uid: string;
        value: number | null;
        valueStatus: 'valid' | 'missing' | 'invalid';
    };

    export type VueUiWorldPoint = {
        id?: string | number;
        name?: string;
        /** Longitude, latitude in degrees. */
        coordinates: [number, number];
        value?: number;
        radius?: number;
        color?: string;
    };
    export type VueUiWorldView = {
        projection: NonNullable<VueUiWorldConfig['projection']>;
        center: [number, number];
        zoom: number;
        viewBox: {
            minX: number;
            minY: number;
            width: number;
            height: number;
            str: string;
        };
    };
    export type VueUiWorldConfig = {
        theme?: Theme;
        normalizeCountryCodes?: boolean;
        countryNames?: Record<string, string>;
        countryNameFormatter?:
            | null
            | ((params: {
                  code: string;
                  name: string;
                  feature: VueUiWorldDatapoint['geo'];
              }) => string);
        selection?: { enabled?: boolean; multiple?: boolean; color?: string };
        devHints?: DevHints;
        skeletonConfig?: VueUiBuiltInSkeletonConfig<VueUiWorldConfig> | null;
        skeletonDataset?: VueUiBuiltInSkeletonDataset<VueUiWorldDataset> | null;
        debug?: boolean; // v3
        loading?: boolean; // v3
        events?: {
            datapointEnter?: VueUiWorldEvent; // v3
            datapointLeave?: VueUiWorldEvent; // v3
            datapointClick?: VueUiWorldEvent; // v3
        };
        userOptions?: ChartUserOptions<VueUiWorldDatapoint[], VueUiWorldConfig>;
        customPalette?: string[];
        projection?:
            | 'aitoff'
            | 'azimuthalEquidistant'
            | 'bonne'
            | 'equirectangular'
            | 'gallPeters'
            | 'globe'
            | 'hammer'
            | 'mercator'
            | 'mollweide'
            | 'robinson'
            | 'sinusoidal'
            | 'vanDerGrinten'
            | 'winkelTripel';
        style?: {
            fontFamily?: string;
            chart?: {
                zoom?: {
                    show?: boolean;
                    minZoom?: number;
                    maxZoom?: number;
                    region?:
                        | null
                        | 'africa'
                        | 'europe'
                        | 'asia'
                        | 'northAmerica'
                        | 'southAmerica'
                        | 'oceania';
                    countries?: string[];
                };
                backgroundColor?: string;
                color?: string;
                padding?: ChartPadding;
                dataLabels?: {
                    prefix?: string;
                    suffix?: string;
                    rounding?: number;
                    formatter: Formatter;
                };
                dimensions?: {
                    height?: number | null;
                    width?: number | null;
                };
                globe?: {
                    center?: {
                        x?: number;
                        y?: number;
                    };
                    waterColor?: string;
                };
                points?: {
                    show?: boolean;
                    radius?: number;
                    maxRadius?: number;
                    color?: string;
                    stroke?: string;
                    strokeWidth?: number;
                    opacity?: number;
                };
                colorScale?: {
                    type?:
                        | 'linear'
                        | 'log'
                        | 'quantile'
                        | 'threshold'
                        | 'diverging';
                    domain?: [number, number] | null;
                    center?: number;
                    middleColor?: string;
                    quantileSteps?: number;
                    thresholds?: number[];
                    colors?: string[];
                    legend?: {
                        show?: boolean;
                        position?: 'top' | 'bottom';
                        title?: string;
                        fontSize?: number;
                        gradient?: {
                            borderRadius?: number;
                            height?: number;
                        };
                        formatter?: null | ((value: number) => string | number);
                    };
                };
                territory?: {
                    stroke?: string;
                    emptyColor?: string;
                    invalidColor?: string;
                    strokeWidth?: number;
                    strokeWidthSelected?: number;
                    colors?: {
                        min?: string;
                        max?: string | null;
                    };
                    showTaiwanAsPartOfChina?: boolean;
                };
                tooltip?: ChartTooltip & {
                    showMinimap?: boolean;
                    customFormat?:
                        | null
                        | ((params: VueUiWorldTooltipSlotProps) => string);
                };
                title?: ChartTitle;
                legend?: ChartBaseLegend & {
                    backgroundColor?: string;
                    position?: 'bottom' | 'top';
                };
            };
        };
        table?: {
            show?: boolean;
            useDialog?: boolean;
            responsiveBreakpoint?: number;
            th?: ChartTableCell;
            td?: ChartTableCell & {
                roundingValue?: number;
            };
            columnNames?: {
                series?: string;
                value?: string;
                category?: string;
            };
        };
    };

    export type VueUiWorldDataset = {
        [key: string]: {
            value?: number | null;
            category?: string;
            color?: string;
        };
    };

    export type VueUiWorldExpose = {
        getData(): VueUiWorldDatapoint[];
        focusCountry(code: string): boolean;
        fitCountries(codes: string[]): boolean;
        resetView(animated?: boolean): void;
        resetZoom(animated?: boolean): void;
        zoomIn(): void;
        zoomOut(): void;
        clearSelection(): void;
        getImage(options?: { scale?: number }): GetImagePromise;
        generatePdf(): void;
        generateCsv(): void;
        generateSvg(): void;
        generateImage(): void;
        toggleTable(): void;
        toggleTooltip(): void;
        toggleZoom(): void;
        toggleAnnotator(): void;
        toggleFullscreen(): void;
    };

    export type VueUiWorldOptionZoomSlotProps = {
        toggleZoom: () => void;
        isZoomLocked: boolean;
    };

    export type VueUiWorldPatternSlotProps = VueUiWorldDatapoint & {
        patternId: string;
    };

    export type VueUiWorldSvgSlotProps = {
        svg: {
            height: number;
            isPrintingImg: boolean;
            isPrintingSvg: boolean;
            width: number;
        };
    };

    export type VueUiWorldLegendItem = {
        color: string;
        isSegregated: boolean;
        name: string;
        opacity: number;
        patternIndex: number;
        segregate: () => void;
        shape: Shape;
    };

    export type VueUiWorldLegendSlotProps = {
        legend: VueUiWorldLegendItem[];
    };

    export type VueUiWorldTooltipSlotProps = { config: VueUiWorldConfig } & (
        | {
              kind: 'country';
              datapoint: VueUiWorldDatapoint;
              series: VueUiWorldDatapoint[];
          }
        | {
              kind: 'point';
              datapoint: VueUiWorldPoint;
              series: VueUiWorldPoint[];
          }
    );

    export type VueUiWorldProps = {
        config?: VueUiWorldConfig;
        dataset?: VueUiWorldDataset;
        points?: VueUiWorldPoint[];
        selectedCountries?: string[];
    };

    export type VueUiWorldEmitSelectLegend = {
        name: string;
    };

    export type VueUiWorldEmitSelectDatapoint = VueUiWorldDatapoint;

    export type VueUiWorldEmitCopyAlt = {
        config: VueUiWorldConfig;
        dataset: VueUiWorldDatapoint[];
    };

    export type VueUiWorldEmits = {
        'update:selectedCountries': (payload: string[]) => void;
        selectPoint: (payload: VueUiWorldPoint) => void;
        viewChange: (payload: VueUiWorldView) => void;
        selectLegend: (payload: VueUiWorldEmitSelectLegend) => void;
        selectDatapoint: (payload: VueUiWorldEmitSelectDatapoint) => void;
        copyAlt: (payload: VueUiWorldEmitCopyAlt) => void;
    };

    const VueUiWorldBase: DefineComponent<
        VueUiWorldProps,
        {},
        {},
        {},
        {},
        {},
        {},
        VueUiWorldEmits
    >;

    export const VueUiWorld: typeof VueUiWorldBase & {
        new (): VueUiWorldExpose & {
            $slots: CommonAnnotatorSlots & {
                ['custom-menu-before']?: () => VNodeChild;
                ['custom-menu-after']?: () => VNodeChild;
                menuIcon?: (props: VueUiMenuIconSlotProps) => VNodeChild;
                optionTooltip?: () => VNodeChild;
                optionPdf?: () => VNodeChild;
                optionCsv?: () => VNodeChild;
                optionImg?: () => VNodeChild;
                optionSvg?: () => VNodeChild;
                optionTable?: () => VNodeChild;
                optionZoom?: (
                    props: VueUiWorldOptionZoomSlotProps,
                ) => VNodeChild;
                optionFullscreen?: (
                    props: VueUiOptionFullscreenSlotProps,
                ) => VNodeChild;
                optionAltCopy?: () => VNodeChild;
                optionAnnotator?: (
                    props: VueUiOptionAnnotatorSlotProps,
                ) => VNodeChild;
                ['chart-background']?: () => VNodeChild;
                pattern?: (props: VueUiWorldPatternSlotProps) => VNodeChild;
                svg?: (props: VueUiWorldSvgSlotProps) => VNodeChild;
                'svg-underlayer'?: (
                    props: VueUiWorldSvgSlotProps,
                ) => VNodeChild;
                watermark?: (props: VueUiWatermarkSlotProps) => VNodeChild;
                ['reset-action']?: (
                    props: VueUiResetActionSlotProps,
                ) => VNodeChild;
                source?: () => VNodeChild;
                skeleton?: () => VNodeChild;
                legend?: (props: VueUiWorldLegendSlotProps) => VNodeChild;
                ['tooltip-before']?: (
                    props: VueUiWorldTooltipSlotProps,
                ) => VNodeChild;
                tooltip?: (props: VueUiWorldTooltipSlotProps) => VNodeChild;
                ['tooltip-after']?: (
                    props: VueUiWorldTooltipSlotProps,
                ) => VNodeChild;
            };
        };
    };

    export type VueUiRidgelineDatapoint = {
        name: string;
        values: Array<number | null>;
        color?: string;
    };

    export type VueUiRidgelineDatasetItem = {
        name: string;
        datapoints: VueUiRidgelineDatapoint[];
    };

    export type VueUiRidgelineDatapointEventUnit = {
        color: string;
        name: string;
        values: Array<number | null>;
        id: string;
    };

    export type VueUiRidgelineDatapointEventEntry = {
        dp: VueUiRidgelineDatapointEventUnit;
        selected: number;
    };

    export type VueUiRidgelineDatapointEvent =
        VueUiRidgelineDatapointEventEntry[][];

    export type VueUiRidgelineConfig = {
        devHints?: DevHints;
        skeletonConfig?: VueUiBuiltInSkeletonConfig<VueUiRidgelineConfig> | null;
        skeletonDataset?: VueUiBuiltInSkeletonDataset<
            VueUiRidgelineDatasetItem[]
        > | null;
        debug?: boolean; // v3
        loading?: boolean; // v3
        responsive?: boolean;
        a11y?: A11YConfig;
        events?: {
            // v3
            datapointEnter?: VueUiRidgelineEvent; // v3
            datapointLeave?: VueUiRidgelineEvent; // v3
            datapointClick?: VueUiRidgelineEvent; // v3
        };
        theme?: Theme;
        customPalette?: string[];
        userOptions?: ChartUserOptions;
        useCssAnimation?: boolean;
        table?: {
            show?: boolean;
            useDialog?: boolean;
            responsiveBreakpoint?: number;
            th?: ChartTableCell;
            td?: ChartTableCell & {
                roundingValue?: number;
            };
            columnNames?: {
                series?: string;
            };
        };
        style?: {
            fontFamily?: string;
            chart?: {
                backgroundColor?: string;
                color?: string;
                padding?: ChartPadding;
                title?: ChartTitle;
                legend?: ChartBaseLegend & {
                    backgroundColor?: string;
                };
                dialog?: {
                    show?: boolean;
                    backgroundColor?: string;
                    color?: string;
                    header?: {
                        backgroundColor?: string;
                        color?: string;
                    };
                    xyChart?: VueUiXyConfig;
                };
                areas?: {
                    height?: number;
                    rowHeight?: number;
                    strokeWidth?: number;
                    useCommonColor?: boolean;
                    useGradient?: boolean;
                    stroke?: {
                        useSerieColor?: boolean;
                        color?: string;
                    };
                    smooth?: boolean;
                    opacity?: number;
                    maxPoint?: {
                        show?: boolean;
                        adaptStrokeToBackground?: boolean;
                        stroke?: string;
                        strokeWidth?: number;
                        strokeDasharray?: number;
                    };
                };
                selector?: {
                    show?: boolean;
                    stroke?: string;
                    strokeWidth?: number;
                    strokeDasharray?: number;
                    labels?: {
                        fontSize?: number;
                        formatter?: Formatter;
                        rounding?: number;
                        color?: string;
                        showLast?: boolean;
                    };
                    dot?: {
                        radius?: number;
                        useDatapointColor?: boolean;
                        fill?: string;
                        stroke?: string;
                        strokeWidth?: number;
                    };
                };
                zeroLine?: {
                    show?: boolean;
                    strokeWidth?: number;
                    strokeDasharray?: number;
                    useSerieColor?: boolean;
                    stroke?: string;
                };
                xAxis?: {
                    labels?: {
                        prefix?: string;
                        suffix?: string;
                        rotation?: number;
                        autoRotate?: {
                            // v3
                            enable?: boolean; // v3
                            angle?: number; // v3
                        };
                        values?: Array<number | string>;
                        datetimeFormatter?: AxisDateFormatter;
                        color?: string;
                        fontSize?: number;
                        bold?: boolean;
                        showOnlyAtModulo?: boolean;
                        modulo?: number;
                        showOnlyFirstAndLast?: boolean;
                        offsetY?: number;
                    };
                };
                yAxis?: {
                    labels?: {
                        fontSize?: number;
                        bold?: boolean;
                        color?: string;
                        offsetX?: number;
                        offsetY?: number;
                        centered?: boolean;
                    };
                };
            };
        };
    };

    export type VueUiRidgelineFormattedDatasetItem = {
        datapoints: Array<{
            color: string;
            id: string;
            name: string;
            pathLength: number;
            plots: Array<{
                isMaxPoint: boolean;
                value: number;
                x: number;
                y: number;
                zero: number;
            }>;
            smoothPath: string;
            smoothPathRidge: string;
            straightPath: string;
            straightPathRidge: string;
            uid: string;
            values: Array<number | null>;
            zeroPath: string;
        }>;
        label: {
            x: number;
            y: number;
        };
        labelLen: number;
        name: string;
        uid: string;
    };

    export type VueUiRidgelineExpose = {
        getData(): Promise<VueUiRidgelineFormattedDatasetItem[]>;
        getImage(options?: { scale?: number }): GetImagePromise;
        generateCsv(): void;
        generateImage(): void;
        generateSvg(): void;
        generatePdf(): void;
        toggleAnnotator(): void;
        toggleTable(): void;
        toggleFullscreen(): void;
        showSeries(name: string): void;
        hideSeries(name: string): void;
    };

    export type VueUiRidgelineTimeLabelSlotProps = {
        content: string;
        fill: string;
        fontSize: number;
        show: boolean;
        textAnchor: 'start' | 'middle' | 'end';
        transform: string;
        x: number;
        y: number;
    };

    export type VueUiRidgelineSvgSlotProps = {
        svg: {
            drawingArea: {
                bottom: number;
                fullHeight: number;
                left: number;
                right: number;
                top: number;
                width: number;
            };
            height: number;
            isPrintingImg: boolean;
            isPrintingSvg: boolean;
            padding: {
                top: number;
                right: number;
                bottom: number;
                left: number;
            };
            width: number;
            data: VueUiRidgelineFormattedDatasetItem[];
        };
    };

    export type VueUiRidgelineLegendItem = {
        color: string;
        id: string;
        isSegregated: boolean;
        name: string;
        opacity: number;
        segregate: () => void;
        shape: Shape;
    };

    export type VueUiRidgelineLegendSlotProps = {
        legend: VueUiRidgelineLegendItem[];
    };

    export type VueUiRidgelineProps = {
        config?: VueUiRidgelineConfig;
        dataset: VueUiRidgelineDatasetItem[];
    };

    export type VueUiRidgelineEmitSelectLegend =
        VueUiRidgelineFormattedDatasetItem[];

    export type VueUiRidgelineEmitSelectDatapoint =
        VueUiRidgelineFormattedDatasetItem;

    export type VueUiRidgelineEmitSelectX = Array<{
        dp: {
            color: string;
            id: string;
            name: string;
            values: Array<number | null>;
        };
        selected: number;
    }>;

    export type VueUiRidgelineEmitCopyAlt = {
        source: string;
        config: VueUiRidgelineConfig;
        dataset: VueUiRidgelineFormattedDatasetItem[];
    };

    export type VueUiRidgelineEmits = {
        selectLegend: (payload: VueUiRidgelineEmitSelectLegend) => void;
        selectDatapoint: (payload: VueUiRidgelineEmitSelectDatapoint) => void;
        selectX: (payload: VueUiRidgelineEmitSelectX) => void;
        copyAlt: (payload: VueUiRidgelineEmitCopyAlt) => void;
    };

    const VueUiRidgelineBase: DefineComponent<
        VueUiRidgelineProps,
        {},
        {},
        {},
        {},
        {},
        {},
        VueUiRidgelineEmits
    >;

    export const VueUiRidgeline: typeof VueUiRidgelineBase & {
        new (): VueUiRidgelineExpose & {
            $slots: CommonAnnotatorSlots & {
                ['custom-menu-before']?: () => VNodeChild;
                ['custom-menu-after']?: () => VNodeChild;
                menuIcon?: (props: VueUiMenuIconSlotProps) => VNodeChild;
                optionTooltip?: () => VNodeChild;
                optionPdf?: () => VNodeChild;
                optionCsv?: () => VNodeChild;
                optionImg?: () => VNodeChild;
                optionSvg?: () => VNodeChild;
                optionTable?: () => VNodeChild;
                optionFullscreen?: (
                    props: VueUiOptionFullscreenSlotProps,
                ) => VNodeChild;
                optionAltCopy?: () => VNodeChild;
                optionAnnotator?: (
                    props: VueUiOptionAnnotatorSlotProps,
                ) => VNodeChild;
                pattern?: (
                    props: VueUiPatternSlotProps & { datapointIndex: number },
                ) => VNodeChild;
                ['time-label']?: (
                    props: VueUiRidgelineTimeLabelSlotProps,
                ) => VNodeChild;
                svg?: (props: VueUiRidgelineSvgSlotProps) => VNodeChild;
                'svg-underlayer'?: (
                    props: VueUiRidgelineSvgSlotProps,
                ) => VNodeChild;
                hint?: (
                    props: VueUiKeyboardNavigationHintSlotProps,
                ) => VNodeChild;
                watermark?: (props: VueUiWatermarkSlotProps) => VNodeChild;
                source?: () => VNodeChild;
                skeleton?: () => VNodeChild;
                legend?: (props: VueUiRidgelineLegendSlotProps) => VNodeChild;
            };
        };
    };

    export type VueUiChordDataset = {
        matrix: Array<Array<number | null>>;
        labels?: string[];
        colors?: string[];
    };

    export type VueUiChordDatapointArc = {
        color: string;
        endAngle: number;
        id: string;
        index: number;
        name: string;
        pattern: string;
        proportion: number;
        startAngle: number;
    };

    export type VueUiChordNode = {
        endAngle: number;
        groupColor: string;
        groupId: string;
        groupName: string;
        index: number;
        midAngle: number;
        midBaseX: number;
        midBaseY: number;
        pattern: string;
        startAngle: number;
        subIndex: number;
        value: number;
    };

    export type VueUiChordDatapointRibbon = {
        color: string;
        id: string;
        source: VueUiChordNode;
        target: VueUiChordNode;
    };

    export type VueUiChordConfig = {
        devHints?: DevHints;
        skeletonDataset?: VueUiBuiltInSkeletonDataset<VueUiChordDataset> | null;
        skeletonConfig?: VueUiBuiltInSkeletonConfig<VueUiChordConfig> | null;
        debug?: boolean; // v3
        loading?: boolean; // v3
        responsive?: boolean;
        a11y?: A11YConfig;
        events?: {
            datapointEnter?: VueUiChordEvent; // v3
            datapointLeave?: VueUiChordEvent; // v3
            datapointClick?: VueUiChordEvent; // v3
        };
        theme?: Theme;
        customPalette?: string[];
        enableRotation?: boolean;
        initialRotation?: number;
        useCssAnimation?: boolean;
        userOptions?: ChartUserOptions<VueUiChordDataset, VueUiChordConfig>;
        table?: {
            show?: boolean;
            useDialog?: boolean;
            responsiveBreakpoint?: number;
            th?: ChartTableCell;
            td?: ChartTableCell;
        };
        style?: {
            fontFamily?: string;
            chart?: {
                backgroundColor?: string;
                color?: string;
                legend?: ChartBaseLegend & {
                    backgroundColor?: string;
                    position?: 'bottom' | 'top';
                };
                title?: ChartTitle;
                arcs?: {
                    innerRadiusRatio?: number;
                    outerRadiusRatio?: number;
                    padAngle?: number;
                    stroke?: string;
                    strokeWidth?: number;
                    labels?: {
                        show?: boolean;
                        fontSize?: number;
                        bold?: boolean;
                        curved?: boolean;
                        adaptColorToBackground?: boolean;
                        color?: string;
                        offset?: number;
                        showPercentage?: boolean;
                        roundingPercentage?: number;
                    };
                };
                ribbons?: {
                    stroke?: string;
                    strokeWidth?: number;
                    underlayerOpacity?: number;
                    labels?: {
                        show?: boolean;
                        formatter?: Formatter;
                        prefix?: string;
                        suffix?: string;
                        rounding?: number;
                        fontSize?: number;
                        bold?: boolean;
                        useSerieColor?: boolean;
                        color?: string;
                        offset?: number;
                        minSeparationDeg?: number;
                        connector?: {
                            stroke?: string;
                            strokeWidth?: number;
                        };
                        marker?: {
                            show?: boolean;
                            radius?: number;
                            stroke?: string;
                            strokeWidth?: number;
                        };
                    };
                };
            };
        };
    };

    export type VueUiChordExpose = {
        getData(): Promise<{
            chords: Array<{
                id: string;
                source: Record<string, any>;
                target: Record<string, any>;
            }>;
            groups: Array<
                {
                    color: string;
                    index: number;
                    name: string;
                    proportion: number;
                } & Record<string, any>
            >;
        }>;
        getImage(options?: { scale?: number }): GetImagePromise;
        generatePdf(): void;
        generateSvg(): void;
        generateCsv(): void;
        generateImage(): void;
        toggleTable(): void;
        toggleAnnotator(): void;
        toggleFullscreen(): void;
    };

    export type VueUiChordSvgSlotProps = {
        svg: {
            height: number;
            isPrintingImg: boolean;
            isPrintingSvg: boolean;
            width: number;
        };
    };

    export type VueUiChordLegendItem = {
        color: string;
        id: string;
        name: string;
        opacity: number;
        pattern: string;
        patternIndex: number;
        select: () => void;
        shape: Shape;
    };

    export type VueUiChordLegendSlotProps = {
        legend: VueUiChordLegendItem[];
    };

    export type VueUiChordPatternSlotProps = {
        seriesIndex: number;
        patternId: string;
    };

    export type VueUiChordProps = {
        config?: VueUiChordConfig;
        dataset: VueUiChordDataset;
    };

    export type VueUiChordEmitSelectLegend = VueUiChordDatapointArc;
    export type VueUiChordEmitSelectGroup = VueUiChordDatapointArc;
    export type VueUiChordEmitSelectRibbon = VueUiChordDatapointRibbon;
    export type VueUiChordEmitCopyAlt = {
        config: VueUiChordConfig;
        dataset: VueUiChordDataset;
    };

    export type VueUiChordEmits = {
        selectLegend: (payload: VueUiChordEmitSelectLegend) => void;
        selectGroup: (payload: VueUiChordEmitSelectGroup) => void;
        selectRibbon: (payload: VueUiChordEmitSelectRibbon) => void;
        copyAlt: (payload: VueUiChordEmitCopyAlt) => void;
    };

    const VueUiChordBase: DefineComponent<
        VueUiChordProps,
        {},
        {},
        {},
        {},
        {},
        {},
        VueUiChordEmits
    >;

    export const VueUiChord: typeof VueUiChordBase & {
        new (): VueUiChordExpose & {
            $slots: CommonAnnotatorSlots & {
                ['custom-menu-before']?: () => VNodeChild;
                ['custom-menu-after']?: () => VNodeChild;
                menuIcon?: (props: VueUiMenuIconSlotProps) => VNodeChild;
                optionPdf?: () => VNodeChild;
                optionCsv?: () => VNodeChild;
                optionImg?: () => VNodeChild;
                optionSvg?: () => VNodeChild;
                optionTable?: () => VNodeChild;
                optionFullscreen?: (
                    props: VueUiOptionFullscreenSlotProps,
                ) => VNodeChild;
                optionAnnotator?: (
                    props: VueUiOptionAnnotatorSlotProps,
                ) => VNodeChild;
                optionAltCopy?: () => VNodeChild;
                ['chart-background']?: () => VNodeChild;
                svg?: (props: VueUiChordSvgSlotProps) => VNodeChild;
                'svg-underlayer'?: (
                    props: VueUiChordSvgSlotProps,
                ) => VNodeChild;
                watermark?: (props: VueUiWatermarkSlotProps) => VNodeChild;
                hint?: (
                    props: VueUiKeyboardNavigationHintSlotProps,
                ) => VNodeChild;
                legend?: (props: VueUiChordLegendSlotProps) => VNodeChild;
                pattern?: (props: VueUiChordPatternSlotProps) => VNodeChild;
                source?: () => VNodeChild;
                ['reset-action']?: (
                    props: VueUiResetActionSlotProps,
                ) => VNodeChild;
                skeleton?: () => VNodeChild;
            };
        };
    };

    export type VueUiDagNode = {
        [key: string]: any;
        id: string | number;
        label: string;
        backgroundColor?: string;
        color?: string;
    };

    export type VueUiDagEdge = {
        from: string;
        to: string;
        color?: string;
        animated?: boolean;
        dasharray?: `${VueUiConfigNumberString} ${VueUiConfigNumberString}`;
        animationDurationMs?: number;
        animationDirection?: 1 | -1;
    };

    export type VueUiDagDataset = {
        nodes: VueUiDagNode[];
        edges: VueUiDagEdge[];
    };

    export type VueUiDagConfig = {
        devHints?: DevHints;
        skeletonDataset?: VueUiBuiltInSkeletonDataset<VueUiDagDataset> | null;
        skeletonConfig?: VueUiBuiltInSkeletonConfig<VueUiDagConfig> | null;
        loading?: boolean;
        debug?: boolean;
        theme?: Theme;
        responsive?: boolean;
        userOptions?: ChartUserOptions<VueUiDagDataset, VueUiDagConfig>;
        a11y?: A11YConfig;
        style?: {
            fontFamily?: string;
            chart?: {
                width?: number | null;
                height?: number | null;
                backgroundColor?: string;
                color?: string;
                backgroundPattern?: {
                    show?: boolean;
                    spacingRatio?: number;
                    dotRadiusRatio?: number;
                    dotColor?: string;
                    opacity?: number;
                };
                layout?: {
                    rankDirection?: 'TB' | 'RL' | 'BT' | 'LR';
                    rankSeparation?: number;
                    nodeSeparation?: number;
                    edgeSeparation?: number;
                    nodeWidth?: number;
                    nodeHeight?: number;
                    curvedEdges?: boolean;
                    padding?: number;
                    arrowShape?: 'undirected' | 'normal' | 'vee';
                    align?: 'UL' | 'UR' | 'DL' | 'DR' | undefined;
                    arrowSize?: number;
                };
                nodes?: {
                    stroke?: string;
                    strokeWidth?: number;
                    borderRadius?: number;
                    backgroundColor?: string;
                    labels?: {
                        color?: string;
                        fontSize?: number;
                        bold?: boolean;
                    };
                    tooltip?: {
                        showOnClick?: boolean;
                        backgroundColor?: string;
                        color?: string;
                        maxWidth?: string;
                    };
                    selected?: {
                        stroke?: string | null;
                        strokeWidth?: number | null;
                        backgroundColor?: string | null;
                        labelColor?: string | null;
                        downstreamEdges?: {
                            stroke?: string | null;
                            animated?: boolean | null;
                        };
                        upstreamEdges?: {
                            stroke?: string | null;
                            animated?: boolean | null;
                        };
                    };
                };
                edges?: {
                    stroke?: string;
                    strokeWidth?: number;
                    animations?: {
                        dasharray?: `${VueUiConfigNumberString} ${VueUiConfigNumberString}`;
                        animationDurationMs?: number;
                    };
                };
                midpoints?: {
                    show?: boolean;
                    radius?: number;
                    stroke?: string;
                    fill?: string;
                    strokeWidth?: number;
                    tooltip?: {
                        maxWidth?: string;
                        backgroundColor?: string;
                        color?: string;
                    };
                    selectedEdge?: {
                        stroke?: string | null;
                        animated?: boolean | null;
                    };
                };
                controls?: ChartZoomControls;
                zoom?: {
                    active?: boolean;
                };
                title?: ChartTitle;
            };
        };
    };

    export type VueUiDagFocusOnNodeOptions = {
        smooth?: boolean;
        duration?: number;
        zoomReset?: boolean;
        zoom?: number;
    };

    export type VueUiDagExpose = {
        getData(): Promise<{
            arrowShape: 'undirected' | 'normal' | 'vee';
            arrowSize: number;
            edges: Array<{
                [key: string]: any;
                from: string;
                to: string;
                id: string;
            }>;
            nodes: Array<{
                [key: string]: any;
                id: string;
            }>;
            viewBox: string;
        }>;
        getImage(options?: { scale?: number }): GetImagePromise;
        generatePdf(): void;
        generateSvg(): void;
        generateImage(): void;
        toggleAnnotator(): void;
        toggleFullscreen(): void;
        zoomIn(): void;
        zoomOut(): void;
        resetZoom(): void;
        switchDirection(): void;
        focusOnNode(
            nodeId: number | string,
            options?: VueUiDagFocusOnNodeOptions,
        ): Promise<boolean>;
    };

    export type VueUiDagOptionZoomSlotProps = {
        toggleZoom: () => void;
        isZoomLocked: boolean;
    };

    export type VueUiDagBackgroundPatternSlotProps = {
        x: number;
        y: number;
        color: string;
    };

    export type VueUiDagPositionedNode = {
        height: number;
        id: string | number;
        label: string;
        original: VueUiDagNode;
        width: number;
        x: number;
        y: number;
    };

    export type VueUiDagNodeSlotProps = {
        node: VueUiDagPositionedNode;
        orientation: 'TB' | 'RL' | 'BT' | 'LR';
    };

    export type VueUiDagPositionedEdge = {
        animated: boolean;
        from: string;
        id: string;
        markerEnd: string;
        midpoint: { x: number; y: number };
        original: {
            arrowShape: 'undirected' | 'normal' | 'vee';
            from: string;
            minlen: number;
            points: Array<{ x: number; y: number }>;
            to: string;
            weight: number;
        };
        pathData: string;
        points: Array<{ x: number; y: number }>;
        to: string;
    };

    export type VueUiDagLayoutData = {
        arrowShape: 'undirected' | 'normal' | 'vee';
        arrowSize: number;
        edges: VueUiDagPositionedEdge[];
        nodes: VueUiDagPositionedNode[];
        viewBox: string;
    };

    export type VueUiDagFreeNodeLabelSlotProps = {
        layoutData: VueUiDagLayoutData;
        node: VueUiDagPositionedNode;
        orientation: 'TB' | 'RL' | 'BT' | 'LR';
    };

    export type VueUiDagSvgSlotProps = {
        svg: {
            data: VueUiDagLayoutData;
            drawingArea: {
                height: number;
                width: number;
                x: number;
                y: number;
            };
            isPrintingImg: boolean;
            isPrintingSvg: boolean;
            orientation: 'TB' | 'RL' | 'BT' | 'LR';
        };
    };

    export type VueUiDagTooltipMidpointSlotProps = {
        edge: VueUiDagPositionedEdge;
        layoutData: VueUiDagLayoutData;
    };

    export type VueUiDagTooltipNodeSlotProps = {
        node: VueUiDagPositionedNode;
        layoutData: VueUiDagLayoutData;
    };

    export type VueUiDagProps = {
        config?: VueUiDagConfig;
        dataset: VueUiDagDataset;
    };

    export type VueUiDagEmitOnNodeClick = VueUiDagPositionedNode;
    export type VueUiDagEmitOnMidpointEnter = VueUiDagPositionedEdge;
    export type VueUiDagEmitCopyAlt = {
        config: VueUiDagConfig;
        dataset: {
            edges: Array<{ from: string; to: string }>;
            nodes: Array<{ id: string; label: string }>;
        };
    };
    export type VueUiDagEmitRotate = 'TB' | 'RL' | 'BT' | 'LR';

    export type VueUiDagEmits = {
        onMidpointEnter: (payload: VueUiDagEmitOnMidpointEnter) => void;
        onMidpointLeave: () => void;
        copyAlt: (payload: VueUiDagEmitCopyAlt) => void;
        rotate: (payload: VueUiDagEmitRotate) => void;
    };

    const VueUiDagBase: DefineComponent<
        VueUiDagProps,
        {},
        {},
        {},
        {},
        {},
        {},
        VueUiDagEmits
    >;

    export const VueUiDag: typeof VueUiDagBase & {
        new (): VueUiDagExpose & {
            $slots: CommonAnnotatorSlots & {
                ['custom-menu-before']?: () => VNodeChild;
                ['custom-menu-after']?: () => VNodeChild;
                menuIcon?: (props: VueUiMenuIconSlotProps) => VNodeChild;
                optionPdf?: () => VNodeChild;
                optionImg?: () => VNodeChild;
                optionSvg?: () => VNodeChild;
                optionFullscreen?: (
                    props: VueUiOptionFullscreenSlotProps,
                ) => VNodeChild;
                optionAnnotator?: (
                    props: VueUiOptionAnnotatorSlotProps,
                ) => VNodeChild;
                optionZoom?: (props: VueUiDagOptionZoomSlotProps) => VNodeChild;
                optionAltCopy?: () => VNodeChild;
                ['background-pattern']?: (
                    props: VueUiDagBackgroundPatternSlotProps,
                ) => VNodeChild;
                node?: (props: VueUiDagNodeSlotProps) => VNodeChild;
                ['node-label']?: (props: VueUiDagNodeSlotProps) => VNodeChild;
                ['free-node-label']?: (
                    props: VueUiDagFreeNodeLabelSlotProps,
                ) => VNodeChild;
                svg?: (props: VueUiDagSvgSlotProps) => VNodeChild;
                'svg-underlayer'?: (props: VueUiDagSvgSlotProps) => VNodeChild;
                hint?: (
                    props: VueUiKeyboardNavigationHintSlotProps,
                ) => VNodeChild;
                watermark?: (props: VueUiWatermarkSlotProps) => VNodeChild;
                ['tooltip-midpoint']?: (
                    props: VueUiDagTooltipMidpointSlotProps,
                ) => VNodeChild;
                ['tooltip-node']?: (
                    props: VueUiDagTooltipNodeSlotProps,
                ) => VNodeChild;
                source?: () => VNodeChild;
                skeleton?: () => VNodeChild;
            };
        };
    };

    export type GeoJsonPosition =
        | [longitude: number, latitude: number]
        | [number, number, number];

    export type GeoJsonPoint = {
        type: 'Point';
        coordinates: GeoJsonPosition;
    };

    export type GeoJsonMultiPoint = {
        type: 'MultiPoint';
        coordinates: GeoJsonPosition[];
    };

    export type GeoJsonLineString = {
        type: 'LineString';
        coordinates: GeoJsonPosition[];
    };

    export type GeoJsonMultiLineString = {
        type: 'MultiLineString';
        coordinates: GeoJsonPosition[][];
    };

    export type GeoJsonPolygon = {
        type: 'Polygon';
        coordinates: GeoJsonPosition[][];
    };

    export type GeoJsonMultiPolygon = {
        type: 'MultiPolygon';
        coordinates: GeoJsonPosition[][][];
    };

    export type GeoJsonGeometryCollection = {
        type: 'GeometryCollection';
        geometries: GeoJsonGeometry[];
    };

    export type GeoJsonGeometry =
        | GeoJsonPoint
        | GeoJsonMultiPoint
        | GeoJsonLineString
        | GeoJsonMultiLineString
        | GeoJsonPolygon
        | GeoJsonMultiPolygon
        | GeoJsonGeometryCollection;

    export type GeoJsonFeature<
        Properties extends Record<string, unknown> = Record<string, unknown>,
    > = {
        type: 'Feature';
        geometry: GeoJsonGeometry | null;
        properties?: Properties | null;
        id?: string | number;
    };

    export type VueUiGeoTerritory<
        Properties extends Record<string, unknown> = Record<string, unknown>,
    > = {
        uid: string;
        path: string;
        name: string;
        properties: Properties;
        geometry: GeoJsonGeometry;
        feature: GeoJsonFeature;
    };

    export type GeoJsonFeatureCollection<
        Properties extends Record<string, unknown> = Record<string, unknown>,
    > = {
        type: 'FeatureCollection';
        features: Array<GeoJsonFeature<Properties>>;
    };

    export type VueUiGeoMapGeoJson =
        | GeoJsonFeatureCollection
        | GeoJsonFeature
        | GeoJsonGeometryCollection
        | GeoJsonGeometry
        | Array<GeoJsonFeature>;

    export type VueUiGeoDatasetItem = {
        [key: string]: unknown;
        name: string;
        coordinates: [longitude: number, latitude: number];
        description?: string;
        color?: string;
        radius?: number;
    };

    export type VueUiGeoDatapoint = {
        [key: string]: unknown;
        color: string;
        coordinates: [x: number, y: number];
        description: string;
        fill: string;
        hoverRadiusRatio: number;
        index: number;
        name: string;
        radius: number;
        original: VueUiGeoDatasetItem;
        uid: string;
        x: number;
        y: number;
    };

    export type VueUiGeoConfig = {
        devHints?: DevHints;
        skeletonDataset?: VueUiBuiltInSkeletonDataset<
            VueUiGeoDatasetItem[]
        > | null;
        skeletonConfig?: VueUiBuiltInSkeletonConfig<VueUiGeoConfig> | null;
        loading?: boolean;
        debug?: boolean;
        responsive?: boolean;
        theme?: Theme;
        a11y?: A11YConfig;
        projection?:
            | 'aitoff'
            | 'azimuthalEquidistant'
            | 'bonne'
            | 'equirectangular'
            | 'gallPeters'
            | 'globe'
            | 'hammer'
            | 'mercator'
            | 'mollweide'
            | 'robinson'
            | 'sinusoidal'
            | 'vanDerGrinten'
            | 'winkelTripel';
        userOptions?: ChartUserOptions<VueUiGeoDatasetItem[], VueUiGeoConfig>;
        map?: {
            geoJson?: VueUiGeoMapGeoJson;
            center?: [x: number, y: number];
            fitPadding?: number;
        };
        events?: {
            datapointClick?: VueUiGeoPointEvent;
            datapointEnter?: VueUiGeoPointEvent;
            datapointLeave?: VueUiGeoPointEvent;
            territoryEnter?: VueUiGeoTerritoryEvent;
            territoryLeave?: VueUiGeoTerritoryEvent;
            territoryClick?: VueUiGeoTerritoryEvent;
        };
        style?: {
            fontFamily?: string;
            chart?: {
                dimensions?: {
                    width?: number | null;
                    height?: number | null;
                };
                backgroundColor?: string;
                color?: string;
                territory?: {
                    fill?: string;
                    stroke?: string;
                    strokeWidth?: number;
                    hover?: {
                        enabledWhenEmpty?: boolean;
                        fill?: string;
                        stroke?: string;
                        strokeWidth?: number;
                    };
                };
                points?: {
                    radius?: number;
                    stroke?: string;
                    strokeWidth?: number;
                    fill?: string;
                    hoverRadiusRatio?: number;
                    labels?: {
                        show?: boolean;
                        fontSizeRatio?: number;
                        color?: string;
                        offsetY?: number;
                    };
                };
                controls?: ChartZoomControls;
                title?: ChartTitle;
                tooltip?: ChartTooltip & {
                    customFormat?:
                        | null
                        | ((
                              params:
                                  | VueUiGeoTooltipSlotProps
                                  | {
                                        datapoint: VueUiGeoTerritory;
                                        config: VueUiGeoConfig;
                                    },
                          ) => string);
                };
                zoom?: {
                    active?: boolean;
                };
            };
        };
    };

    export type FocusLocationOptions = {
        animated?: boolean;
    };

    export type VueUiGeoExpose = {
        getImage(options?: { scale?: number }): GetImagePromise;
        generatePdf(): void;
        generateImage(): void;
        generateSvg(): void;
        toggleAnnotator(): void;
        toggleFullscreen(): void;
        zoomIn(): void;
        zoomOut(): void;
        resetZoom(): void;
        focusLocation(
            coordinates: [longitude: number, latitude: number],
            options?: FocusLocationOptions,
        ): Promise<void>;
    };

    export type VueUiGeoOptionZoomSlotProps = {
        toggleZoom: () => void;
        isZoomLocked: boolean;
    };

    export type VueUiGeoDatapointSlotProps = {
        highlighted: boolean;
        onPointClick: (point: VueUiGeoDatapoint) => void;
        onPointEnter: (point: VueUiGeoDatapoint) => void;
        onPointLeave: () => void;
        point: VueUiGeoDatapoint;
    };

    export type VueUiGeoSvgSlotProps = {
        svg: {
            data: {
                areaPaths: Array<Record<string, unknown>>;
                geoJsonPoints: Array<any>;
                linePaths: Array<any>;
                projectedPoints: VueUiGeoDatapoint[];
            };
            width: number;
            height: number;
            drawingArea: string;
            isPrintingImg: boolean;
            isPrintingSvg: boolean;
            x: number;
            y: number;
        };
    };

    export type VueUiGeoTooltipSlotProps = {
        datapoint: VueUiGeoDatapoint;
        config: VueUiGeoConfig;
        series: VueUiGeoDatapoint[];
        seriesIndex: number;
    };

    export type VueUiGeoProps = {
        config?: VueUiGeoConfig;
        dataset?: VueUiGeoDatasetItem[];
    };

    export type VueUiGeoEmitCopyAlt = {
        config: VueUiGeoConfig;
        dataset: VueUiGeoDatasetItem[];
    };

    export type VueUiGeoEmits = {
        copyAlt: (payload: VueUiGeoEmitCopyAlt) => void;
    };

    const VueUiGeoBase: DefineComponent<
        VueUiGeoProps,
        {},
        {},
        {},
        {},
        {},
        {},
        VueUiGeoEmits
    >;

    export const VueUiGeo: typeof VueUiGeoBase & {
        new (): VueUiGeoExpose & {
            $slots: CommonAnnotatorSlots & {
                ['custom-menu-before']?: () => VNodeChild;
                ['custom-menu-after']?: () => VNodeChild;
                menuIcon?: (props: VueUiMenuIconSlotProps) => VNodeChild;
                optionTooltip?: () => VNodeChild;
                optionPdf?: () => VNodeChild;
                optionImg?: () => VNodeChild;
                optionSvg?: () => VNodeChild;
                optionFullscreen?: (
                    props: VueUiOptionFullscreenSlotProps,
                ) => VNodeChild;
                optionAnnotator?: (
                    props: VueUiOptionAnnotatorSlotProps,
                ) => VNodeChild;
                optionAltCopy?: () => VNodeChild;
                optionZoom?: (props: VueUiGeoOptionZoomSlotProps) => VNodeChild;
                datapoint?: (props: VueUiGeoDatapointSlotProps) => VNodeChild;
                svg?: (props: VueUiGeoSvgSlotProps) => VNodeChild;
                'svg-underlayer'?: (props: VueUiGeoSvgSlotProps) => VNodeChild;
                hint?: (
                    props: VueUiKeyboardNavigationHintSlotProps,
                ) => VNodeChild;
                watermark?: (props: VueUiWatermarkSlotProps) => VNodeChild;
                ['tooltip-before']?: (
                    props: VueUiGeoTooltipSlotProps,
                ) => VNodeChild;
                tooltip?: (props: VueUiGeoTooltipSlotProps) => VNodeChild;
                ['tooltip-after']?: (
                    props: VueUiGeoTooltipSlotProps,
                ) => VNodeChild;
                source?: () => VNodeChild;
                skeleton?: () => VNodeChild;
            };
        };
    };

    export type VueUiBumpDatasetItem = {
        [key: string]: any;
        name: string;
        values: Array<number | null>;
        color?: string;
    };

    export type VueUiBumpDatapoint = {
        [key: string]: any;
        color: string;
        displayValue: string;
        id: string;
        labelColor: string;
        name: string;
        pointIndex: string;
        rank: number;
        value: number;
        x: number;
        y: number;
    };

    export type VueUiBumpSeries = VueUiBumpDatasetItem & {
        absoluteIndex: number;
        coordinates: VueUiBumpDatapoint[];
        id: string;
        path: string;
        positions: number[];
        color: string;
    };

    export type VueUiBumpConfig = {
        devHints?: DevHints;
        skeletonDataset?: VueUiBuiltInSkeletonDataset<
            VueUiBumpDatasetItem[]
        > | null;
        skeletonConfig?: VueUiBuiltInSkeletonConfig<VueUiBumpConfig> | null;
        loading?: boolean;
        debug?: boolean;
        responsive?: boolean;
        theme?: Theme;
        customPalette?: string[];
        useCssAnimation?: boolean;
        a11y?: A11YConfig;
        events?: {
            datapointEnter?: VueUiBumpEvent;
            datapointLeave?: VueUiBumpEvent;
            datapointClick?: VueUiBumpEvent;
        };
        userOptions?: ChartUserOptions<VueUiBumpSeries[], VueUiBumpConfig>;
        table?: {
            show?: boolean;
            useDialog?: boolean;
            responsiveBreakpoint?: number;
            columnNames?: {
                series?: string;
                period?: string;
                values?: string;
                ranking?: string;
            };
            th: ChartTableCell;
            td: ChartTableCell & {
                roundingValue?: number;
            };
        };
        style?: {
            fontFamily?: string;
            chart?: {
                backgroundColor?: string;
                color?: string;
                width?: number;
                height?: number;
                layout?: {
                    timeLabels?: {
                        show?: boolean;
                        values?: Array<string | number>;
                        datetimeFormatter?: AxisDateFormatter;
                        offsetY?: number;
                        rotation?: number;
                        autoRotate?: {
                            enable?: boolean;
                            angle?: number;
                        };
                        fontSize?: number;
                        color?: string;
                        bold?: boolean;
                        showOnlyFirstAndLast?: boolean;
                        showOnlyAtModulo?: boolean;
                        modulo?: number;
                    };
                    lines?: {
                        smooth?: boolean;
                        strokeWidth?: number;
                        coatingColor?: string;
                    };
                    plots?: {
                        stroke?: string;
                        strokeWidth?: number;
                        radius?: number;
                        labels?: {
                            color?: 'auto' | string;
                            show?: boolean;
                            bold?: boolean;
                            displayedValue?: 'value' | 'rank';
                            fontSize?: number;
                            prefix?: string;
                            suffix?: string;
                            rounding?: number;
                            formatter?: Formatter;
                        };
                    };
                    nameLabels?: {
                        fontSize?: number;
                        color?: string;
                        useSerieColor?: boolean;
                        bold?: boolean;
                        offsetX?: number;
                        leftLabels?: {
                            show?: boolean;
                        };
                        rightLabels?: {
                            show?: boolean;
                        };
                    };
                };
                title?: ChartTitle;
                padding?: ChartPadding;
            };
        };
    };

    export type VueUiBumpFormattedDataset = {
        [key: string]: any;
        absoluteIndex: number;
        color: string;
        coordinates: Array<{
            color: string;
            displayValue: string;
            id: string;
            labelColor: string;
            name: string;
            rank: number;
            value: number | null;
            x: number;
            y: number;
        }>;
        id: string;
        name: string;
        path: string;
        positions: Array<number | null>;
        values: Array<number | null>;
    };

    export type VueUiBumpExpose = {
        getData(): Promise<Array<VueUiBumpFormattedDataset>>;
        getImage(options?: { scale?: number }): GetImagePromise;
        generateCsv(): void;
        generateSvg(): void;
        generateImage(): void;
        generatePdf(): void;
        toggleAnnotator(): void;
        toggleTable(): void;
        toggleFullscreen(): void;
    };

    export type VueUiBumpProps = {
        config?: VueUiBumpConfig;
        dataset: VueUiBumpDatasetItem[];
    };

    export type VueUiBumpTimeLabelSlotProps = {
        absoluteIndex: number;
        content: string;
        fill: string;
        fontSize: number;
        show: boolean;
        textAnchor: 'start' | 'middle' | 'end';
        transform: string;
        x: number;
        y: number;
    };

    export type VueUiBumpSvgSlotProps = {
        svg: {
            data: VueUiBumpSeries[];
            drawingArea: {
                bottom: number;
                chartHeight: number;
                chartWidth: number;
                height: number;
                left: number;
                right: number;
                svgHeight: number;
                top: number;
                unitH: number;
                unitW: number;
                width: number;
            };
            isPrintingImg: boolean;
            isPrintingSvg: boolean;
        };
    };

    export type VueUiBumpEmitCopyAlt = {
        dataset: VueUiBumpFormattedDataset[];
        config: VueUiBumpConfig;
    };

    export type VueUiBumpEmits = {
        copyAlt: (payload: VueUiBumpEmitCopyAlt) => void;
    };

    const VueUiBumpBase: DefineComponent<
        VueUiBumpProps,
        {},
        {},
        {},
        {},
        {},
        {},
        VueUiBumpEmits
    >;

    export const VueUiBump: typeof VueUiBumpBase & {
        new (): VueUiBumpExpose & {
            $slots: CommonAnnotatorSlots & {
                ['custom-menu-before']?: () => VNodeChild;
                ['custom-menu-after']?: () => VNodeChild;
                menuIcon?: (props: VueUiMenuIconSlotProps) => VNodeChild;
                optionPdf?: () => VNodeChild;
                optionCsv?: () => VNodeChild;
                optionImg?: () => VNodeChild;
                optionSvg?: () => VNodeChild;
                optionTable?: () => VNodeChild;
                optionFullscreen?: (
                    props: VueUiOptionFullscreenSlotProps,
                ) => VNodeChild;
                optionAnnotator?: (
                    props: VueUiOptionAnnotatorSlotProps,
                ) => VNodeChild;
                optionAltCopy?: () => VNodeChild;
                ['chart-background']?: () => VNodeChild;
                ['time-label']?: (
                    props: VueUiBumpTimeLabelSlotProps,
                ) => VNodeChild;
                svg?: (props: VueUiBumpSvgSlotProps) => VNodeChild;
                'svg-underlayer'?: (props: VueUiBumpSvgSlotProps) => VNodeChild;
                hint?: (
                    props: VueUiKeyboardNavigationHintSlotProps,
                ) => VNodeChild;
                watermark?: (props: VueUiWatermarkSlotProps) => VNodeChild;
                source?: () => VNodeChild;
                skeleton?: () => VNodeChild;
            };
        };
    };

    export type VueUiHillDatasetItem = {
        [key: string]: any;
        id?: string;
        color?: string;
        label?: string;
        muted?: boolean;
        disabled?: boolean;
    };

    export type VueUiHillFormattedDatasetItem = VueUiHillDatasetItem & {
        labelSide: string;
        name: string;
        position: number;
        color: string;
        status: 'todo' | 'left' | 'top' | 'right' | 'done';
    };

    export type VueUiHillExtendedDatasetItem = {
        [key: string]: any;
        __index: number;
        color: string;
        datasetIndex: number;
        disabled: boolean;
        id: string;
        isPromotedFromStackOverflow: boolean;
        isStackOverflowHidden: boolean;
        label: string;
        labelSide: string;
        labelX: number;
        muted: boolean;
        name: string;
        position: number;
        proportion: number;
        proportionStart: number;
        stackDisplayIndex: number;
        stackId: string;
        stackSize: number;
        status: 'todo' | 'left' | 'top' | 'right' | 'done';
        textAnchor: 'start' | 'middle' | 'end';
        x: number;
        y: number;
    };

    export type VueUiHillEvents = {
        edit?: null | ((data: VueUiHillFormattedDatasetItem[]) => void);
        save?: null | ((data: VueUiHillFormattedDatasetItem[]) => void);
        cancel?: null | ((data: VueUiHillFormattedDatasetItem[]) => void);
        change?:
            | null
            | (({
                  datapoint,
                  dataset,
              }: {
                  datapoint: VueUiHillFormattedDatasetItem;
                  dataset: VueUiHillFormattedDatasetItem[];
              }) => void);
        dragStart?: null | ((data: VueUiHillFormattedDatasetItem[]) => void);
        dragEnd?: null | ((data: VueUiHillFormattedDatasetItem[]) => void);
        datapointEnter?:
            | null
            | (({
                  datapoint,
                  index,
              }: {
                  datapoint: VueUiHillFormattedDatasetItem;
                  index: number;
              }) => void);
        datapointLeave?:
            | null
            | (({
                  datapoint,
                  index,
              }: {
                  datapoint: VueUiHillFormattedDatasetItem;
                  index: number;
              }) => void);
        selectDatapoint?:
            | null
            | (({
                  datapoint,
                  index,
              }: {
                  datapoint: VueUiHillFormattedDatasetItem;
                  index: number;
              }) => void);
    };

    export type VueUiHillConfig = {
        devHints?: DevHints;
        loading?: boolean;
        readonly?: boolean;
        editing?: boolean;
        theme?: Theme;
        customPalette?: string[];
        transitions?: ChartTransitions;
        userOptions?: ChartUserOptions<
            VueUiHillFormattedDatasetItem[],
            VueUiHillConfig
        >;
        a11y?: A11YConfig & {
            translations?: A11YConfig['translations'] & { topOfHill?: string };
        };
        events?: VueUiHillEvents;
        interaction?: {
            keyboardStep?: number;
            peakTolerance?: number;
        };
        style?: {
            fontFamily?: string;
            chart?: {
                backgroundColor?: string;
                color?: string;
                width?: number;
                height?: number;
                title?: ChartTitle;
                toolbar?: {
                    show?: boolean;
                    status?: {
                        lastUpdated?: string;
                        editInstruction?: string;
                        color?: string;
                        fontSize?: number;
                        bold?: boolean;
                        lineHeight?: number;
                    };
                    buttons?: {
                        translations?: {
                            edit?: string;
                            cancel?: string;
                            save?: string;
                        };
                    };
                };
                layout?: {
                    hill?: {
                        geometry?: {
                            horizontalPaddingRatio?: number;
                            topPaddingRatio?: number;
                            bottomPaddingRatio?: number;
                            curvature?: number;
                        };
                        baseline?: {
                            show?: boolean;
                            stroke?: string;
                            strokeWidth?: number;
                            strokeDasharray: string | number;
                        };
                        midline?: {
                            show?: boolean;
                            stroke?: string;
                            strokeWidth?: number;
                            strokeDasharray?: string | number;
                        };
                        curve?: {
                            stroke?: string;
                            strokeWidth?: number;
                            strokeDasharray?: string | number;
                        };
                    };
                    plots?: {
                        radius?: number;
                        hitRadius?: number;
                        stroke?: string;
                        strokeWidth?: number;
                        mutedOpacity?: number;
                        disabledOpacity?: number;
                        shadow?: {
                            show?: boolean;
                            color?: string;
                            offsetX?: number;
                            offsetY?: number;
                            blur?: number;
                        };
                        stacking?: {
                            show?: boolean;
                            overlapThresholdRatio?: number;
                            gap: number | null;
                            overflow?: {
                                show?: boolean;
                                transitionDuration?: number;
                                marker?: {
                                    radius?: number;
                                    stroke?: string;
                                    strokeWidth?: number;
                                    labelColor?: string;
                                    labelOffsetY?: number;
                                    fontSize?: number;
                                    bold?: boolean;
                                    fill?: string;
                                };
                                menu?: {
                                    width?: number;
                                    maxHeight?: number;
                                    backgroundColor?: string;
                                    color?: string;
                                    borderColor?: string;
                                    borderRadius?: number;
                                    title?: string;
                                };
                            };
                        };
                        dragMarker?: {
                            show?: boolean;
                            strokeWidth?: number;
                            crossPath?: string;
                            positionIndicator?: {
                                show?: boolean;
                                useSerieColor?: boolean;
                                color?: string;
                                strokeWidth?: number;
                                strokeDasharray?: string | number;
                                circle?: {
                                    show?: boolean;
                                    radius?: number;
                                    stroke?: string;
                                    strokeWidth?: number;
                                };
                                value?: {
                                    show?: boolean;
                                    offsetY?: number;
                                    fontSize?: number;
                                    useSerieColor?: boolean;
                                    color?: string;
                                    formatter?: Formatter;
                                    rounding?: number;
                                };
                            };
                        };
                    };
                    labels?: {
                        item?: {
                            ellipsisThresholdChars?: number;
                            show?: boolean;
                            color?: string;
                            useSerieColor?: boolean;
                            fontSize?: number;
                            bold?: boolean;
                            offsetX?: number;
                            offsetY?: number;
                            autoSideThreshold?: number;
                            stroke?: string;
                            strokeWidth?: number;
                        };
                        phases?: {
                            show?: boolean;
                            color?: string;
                            fontSize?: number;
                            bold?: boolean;
                            letterSpacing?: string;
                            offsetY?: number;
                            left?: {
                                text?: string;
                            };
                            right?: {
                                text?: string;
                            };
                        };
                    };
                    stackbar?: {
                        show?: boolean;
                        paddingTop?: number;
                        paddingBottom?: number;
                        height?: number;
                        stroke?: string;
                        strokeWidth?: number;
                        gutterColor?: string;
                        label?: {
                            show?: boolean;
                            color?: string;
                            fontSize?: number;
                            formatter: Formatter;
                        };
                    };
                };
            };
        };
    };

    export type VueUiHillProps = {
        config?: VueUiHillConfig;
        dataset: VueUiHillDatasetItem[];
    };

    export type VueUiHillEmitCopyAlt = {
        config: VueUiHillConfig;
        dataset: VueUiHillFormattedDatasetItem[];
    };

    export type VueUiHillEmitChange = {
        datapoint: VueUiHillFormattedDatasetItem;
        dataset: VueUiHillFormattedDatasetItem[];
    };

    export type VueUiHillEmitDatapointEnter = {
        datapoint: VueUiHillFormattedDatasetItem;
        index: number;
    };

    export type VueUiHillEmitDatapointLeave = {
        datapoint: VueUiHillFormattedDatasetItem;
        index: number;
    };

    export type VueUiHillEmitSelectDatapoint = {
        datapoint: VueUiHillFormattedDatasetItem;
        index: number;
    };

    export type VueUiHillEmits = {
        edit: (data: VueUiHillFormattedDatasetItem[]) => void;
        save: (data: VueUiHillFormattedDatasetItem[]) => void;
        cancel: (data: VueUiHillFormattedDatasetItem[]) => void;
        change: (data: VueUiHillEmitChange) => void;
        dragStart: (datapoint: VueUiHillFormattedDatasetItem) => void;
        dragEnd: (datapoint: VueUiHillFormattedDatasetItem) => void;
        datapointEnter: (data: VueUiHillEmitDatapointEnter) => void;
        datapointLeave: (data: VueUiHillEmitDatapointLeave) => void;
        selectDatapoint: (data: VueUiHillEmitSelectDatapoint) => void;
        copyAlt: (payload: VueUiHillEmitCopyAlt) => void;
    };

    export type VueUiHillExpose = {
        isEditing: boolean;
        generatePdf(): void;
        generateCsv(): void;
        generateSvg(): void;
        generateImage(): void;
        toggleAnnotator(): void;
        toggleFullscreen(): void;
        getImage(options?: { scale?: number }): GetImagePromise;
        getData(): Promise<Array<VueUiHillExtendedDatasetItem>>;
        save(): void;
        cancel(): void;
        copyAlt(): void;
    };

    const VueUiHillBase: DefineComponent<
        VueUiHillProps,
        {},
        {},
        {},
        {},
        {},
        {},
        VueUiHillEmits
    >;

    export type VueUiHillSvgSlotProps = {
        svg: {
            datapoints: VueUiHillExtendedDatasetItem[];
            drawingArea: {
                baseY: number;
                centerX: number;
                endX: number;
                left: Array<{ x: number; y: number }>;
                peakY: number;
                right: Array<{ x: number; y: number }>;
                startX: number;
                width: number;
            };
            isEditing: boolean;
            isPrintingImg: boolean;
            isPrintingSvg: boolean;
        };
    };

    export type VueUiHillAnalysisSlotProps = {
        data: VueUiHillExtendedDatasetItem[];
    };

    export const VueUiHill: typeof VueUiHillBase & {
        new (): VueUiHillExpose & {
            $slots: CommonAnnotatorSlots & {
                ['hill-edit']?: () => VNodeChild;
                ['hill-save']?: () => VNodeChild;
                ['hill-cancel']?: () => VNodeChild;
                ['custom-menu-before']?: () => VNodeChild;
                ['custom-menu-after']?: () => VNodeChild;
                ['chart-background']?: () => VNodeChild;
                svg?: (props: VueUiHillSvgSlotProps) => VNodeChild;
                'svg-underlayer'?: (props: VueUiHillSvgSlotProps) => VNodeChild;
                analysis?: (props: VueUiHillAnalysisSlotProps) => VNodeChild;
                menuIcon?: (props: VueUiMenuIconSlotProps) => VNodeChild;
                optionPdf?: () => VNodeChild;
                optionCsv?: () => VNodeChild;
                optionImg?: () => VNodeChild;
                optionSvg?: () => VNodeChild;
                optionFullscreen?: (
                    props: VueUiOptionFullscreenSlotProps,
                ) => VNodeChild;
                optionAltCopy?: () => VNodeChild;
                optionAnnotator?: (
                    props: VueUiOptionAnnotatorSlotProps,
                ) => VNodeChild;
                loading?: () => VNodeChild;
                watermark?: (props: VueUiWatermarkSlotProps) => VNodeChild;
            };
        };
    };

    export type VueUiLabelConfig = {
        theme?: Theme;
        a11y?: {
            translations?: {
                keyboardNavigation?: string;
            };
        };
        title?: {
            text?: string;
            color?: string;
            fontSize?: number;
            lineHeight?: number;
            bold?: boolean;
            textAlign?: 'left' | 'center' | 'right';
            gap?: number;
            marker?: {
                color?: string | null;
                shape?: Shape;
                beforeText?: boolean;
                size?: number;
                offsetY?: number;
            };
        };
        content?: {
            text?: string;
            color?: string;
            fontSize?: number;
            lineHeight?: number;
            bold?: boolean;
            textAlign?: 'left' | 'center' | 'right';
        };
        position?: 'auto' | 'top' | 'right' | 'bottom' | 'left';
        link?: {
            show?: boolean;
            stroke?: string;
            strokeWidth?: number;
            strokeDasharray?: string | number;
            length?: number;
            targetPlot: {
                show?: boolean;
                radius?: number;
                stroke?: string;
                strokeWidth?: number;
            };
        };
        box?: {
            show?: boolean;
            backgroundColor?: string;
            borderColor?: string;
            borderWidth?: number;
            borderRadius?: number;
            padding?: ChartPadding;
            maxWidth?: number;
        };
        drag?: {
            enable?: boolean;
            handlePosition?: 'top' | 'right' | 'bottom' | 'left';
            handleWidth?: number;
            showSeparator?: boolean;
            iconColor?: string;
            iconOpacity?: number;
            iconSize?: number;
        };
        overflow?: boolean;
        overlap?: boolean;
        collisionGap?: number;
    };

    export type VueUiLabelDataset = {
        [key: string]: any;
        id?: number | string;
        x: number;
        y: number;
        position?: {
            x: number | null;
            y: number | null;
        };
    };

    export type VueUiLabelProps = {
        config?: VueUiLabelConfig;
        dataset: VueUiLabelDataset;
    };

    export type VueUiLabelEmitDragStart = {
        dataset: VueUiLabelDataset;
        offset: { x: number; y: number };
        rect: {
            x: number;
            y: number;
            height: number;
            width: number;
        };
    };
    export type VueUiLabelEmitDrag = VueUiLabelEmitDragStart;
    export type VueUiLabelEmitDragEnd = VueUiLabelDataset;

    export type VueUiLabelEmits = {
        dragStart: (payload: VueUiLabelEmitDragStart) => void;
        drag: (payload: VueUiLabelEmitDrag) => void;
        dragEnd: (payload: VueUiLabelEmitDragEnd) => void;
        mouseenter: (payload: VueUiLabelDataset) => void;
        mouseleave: (payload: VueUiLabelDataset) => void;
        click: (payload: VueUiLabelDataset) => void;
        focus: (payload: VueUiLabelDataset) => void;
        blur: (payload: VueUiLabelDataset) => void;
    };

    const VueUiLabelBase: DefineComponent<
        VueUiLabelProps,
        {},
        {},
        {},
        {},
        {},
        {},
        VueUiLabelEmits
    >;

    export type VueUiLabelSlotProps = {
        box: {
            height: number;
            width: number;
            rx: number;
            x: number;
            y: number;
        };
        config: VueUiLabelConfig;
        dataset: VueUiLabelDataset;
    };

    export type VueUiLabelExpose = {
        reorder(): void;
    };

    export const VueUiLabel: typeof VueUiLabelBase & {
        new (): VueUiLabelExpose & {
            $slots: {
                after: (props: VueUiLabelSlotProps) => VNodeChild;
                before: (props: VueUiLabelSlotProps) => VNodeChild;
                title: (props: VueUiLabelSlotProps) => VNodeChild;
                content: (props: VueUiLabelSlotProps) => VNodeChild;
            };
        };
    };

    export type VueDataUiConfig =
        | VueUiGraphConfig
        | VueUiHillConfig
        | VueUi3dBarConfig
        | VueUiAgePyramidConfig
        | VueUiAnnotatorConfig
        | VueUiCandlestickConfig
        | VueUiChestnutConfig
        | VueUiDashboardConfig
        | VueUiDigitsConfig
        | VueUiDonutConfig
        | VueUiDonutEvolutionConfig
        | VueUiGaugeConfig
        | VueUiHeatmapConfig
        | VueUiMiniLoaderConfig
        | VueUiMoleculeConfig
        | VueUiMoodRadarConfig
        | VueUiOnionConfig
        | VueUiQuadrantConfig
        | VueUiRadarConfig
        | VueUiRatingConfig
        | VueUiRelationCircleConfig
        | VueUiRingsConfig
        | VueUiScatterConfig
        | VueUiSkeletonConfig
        | VueUiSmileyConfig
        | VueUiSparkHistogramConfig
        | VueUiSparkStackbarConfig
        | VueUiSparkbarConfig
        | VueUiSparklineConfig
        | VueUiTableConfig
        | VueUiTableSparklineConfig
        | VueUiThermometerConfig
        | VueUiTiremarksConfig
        | VueUiVerticalBarConfig
        | VueUiHorizontalBarConfig
        | VueUiWaffleConfig
        | VueUiWheelConfig
        | VueUiXyConfig
        | VueUiNestedDonutsConfig
        | VueUiGalaxyConfig
        | VueUiKpiConfig
        | VueUiSunburstConfig
        | VueUiTreemapConfig
        | VueUiTableHeatmapConfig
        | VueUiAccordionConfig
        | VueUiQuickChartConfig
        | VueUiCursorConfig
        | VueUiSparkTrendConfig
        | VueUiStripPlotConfig
        | VueUiDumbbellConfig
        | VueUiWordCloudConfig
        | VueUiXyCanvasConfig
        | VueUiFlowConfig
        | VueUiParallelCoordinatePlotConfig
        | VueUiTimerConfig
        | VueUiCarouselTableConfig
        | VueUiGizmoConfig
        | VueUiStackbarConfig
        | VueUiBulletConfig
        | VueUiFunnelConfig
        | VueUiHistoryPlotConfig
        | VueUiCirclePackConfig
        | VueUiWorldConfig
        | VueUiRidgelineConfig
        | VueUiChordConfig
        | VueUiStacklineConfig
        | VueUiDagConfig
        | VueUiGeoConfig
        | VueUiBumpConfig
        | VueUiLabelConfig;

    export type VueDataUiConfigKey =
        | 'vue_ui_hill'
        | 'vue_ui_3d_bar'
        | 'vue_ui_age_pyramid'
        | 'vue_ui_annotator'
        | 'vue_ui_candlestick'
        | 'vue_ui_chestnut'
        | 'vue_ui_dashboard'
        | 'vue_ui_digits'
        | 'vue_ui_donut'
        | 'vue_ui_donut_evolution'
        | 'vue_ui_gauge'
        | 'vue_ui_heatmap'
        | 'vue_ui_label'
        | 'vue_ui_mini_loader'
        | 'vue_ui_molecule'
        | 'vue_ui_mood_radar'
        | 'vue_ui_onion'
        | 'vue_ui_quadrant'
        | 'vue_ui_radar'
        | 'vue_ui_rating'
        | 'vue_ui_relation_circle'
        | 'vue_ui_rings'
        | 'vue_ui_scatter'
        | 'vue_ui_skeleton'
        | 'vue_ui_smiley'
        | 'vue_ui_sparkhistogram'
        | 'vue_ui_sparkstackbar'
        | 'vue_ui_sparkbar'
        | 'vue_ui_sparkline'
        | 'vue_ui_table'
        | 'vue_ui_table_sparkline'
        | 'vue_ui_thermometer'
        | 'vue_ui_tiremarks'
        | 'vue_ui_vertical_bar'
        | 'vue_ui_horizontal_bar'
        | 'vue_ui_waffle'
        | 'vue_ui_wheel'
        | 'vue_ui_xy'
        | 'vue_ui_nested_donuts'
        | 'vue_ui_graph'
        | 'vue_ui_galaxy'
        | 'vue_ui_kpi'
        | 'vue_ui_sunburst'
        | 'vue_ui_treemap'
        | 'vue_ui_table_heatmap'
        | 'vue_ui_accordion'
        | 'vue_ui_quick_chart'
        | 'vue_ui_cursor'
        | 'vue_ui_spark_trend'
        | 'vue_ui_strip_plot'
        | 'vue_ui_dumbbell'
        | 'vue_ui_word_cloud'
        | 'vue_ui_xy_canvas'
        | 'vue_ui_flow'
        | 'vue_ui_parallel_coordinate_plot'
        | 'vue_ui_timer'
        | 'vue_ui_carousel_table'
        | 'vue_ui_gizmo'
        | 'vue_ui_stackbar'
        | 'vue_ui_bullet'
        | 'vue_ui_funnel'
        | 'vue_ui_history_plot'
        | 'vue_ui_circle_pack'
        | 'vue_ui_world'
        | 'vue_ui_ridgeline'
        | 'vue_ui_chord'
        | 'vue_ui_stackline'
        | 'vue_ui_dag'
        | 'vue_ui_geo'
        | 'vue_ui_bump'
        | 'vue_ui_sparkgauge';

    export type VueDataUiWordCloudTransformCallback =
        | ((word: string) => string)
        | null;

    export type Point = {
        [key: string]: any;
        x: number;
        y: number;
    };

    export const VueUiPatternSeed: DefineComponent<{
        id: string;
        seed: string | number;
        foregroundColor?: string;
        backgroundColor?: string;
        maxSize?: number;
        minSize?: number;
        disambiguator?: string | number;
    }>;

    //--------------------------------------------------------------------------------------------//

    /**
     * SSR types
    //--------------------------------------------------------------------------------------------//

    



    //--------------------------------------------------------------------------------------------//

    /**
     * UTILITY FUNCTION TYPES
     *
     * IMPORTANT: these types are duplicated in utils.d.ts
     * They are kept in vue-data-ui.d.ts for the legacy import from "vue-data-ui" to work.
     * If we ever ship a v4 these types can be forcefully removed from vue-data-ui.ts, with
     * a breaking change.
     */

    //--------------------------------------------------------------------------------------------
    export type VueUiXyAdditionalSvgContentContext = {
        width: number;
        height: number;
        drawingArea: {
            top: number;
            right: number;
            bottom: number;
            left: number;
            width: number;
            height: number;
            scaleLabelX?: number;
            rightScaleLabelX?: number;
            scaleLabelsOffset?: number;
            yAxisLabelWidth?: number;
            individualOffsetX?: number;
        };
        scale: {
            min: number;
            max: number;
            tickSize: number;
            ticks: number[];
        };
        config: VueUiXyConfig;
        series: Array<
            VueUiXyDatasetItem & {
                color: string;
                type: 'line' | 'bar' | 'plot';
                plots: Array<{
                    x: number;
                    y: number | null;
                    value: number | null;
                    index: number;
                    label: string;
                    __barLabelX?: number;
                }>;
            }
        >;
    };

    export type VueUiXyAdditionalSvgContent =
        | string
        | ((
              context: VueUiXyAdditionalSvgContentContext,
          ) => string | null | undefined);

    export type RenderStaticVueUiXyState = {
        dataset: VueUiXyDatasetItem[];
        config?: VueUiXyConfig;
        width?: number;
        height?: number;
        svgTitle?: string;
        additionalSvgContent?: VueUiXyAdditionalSvgContent;
    };

    /**
     * Generates a static SVG representation of a VueUiXy chart.
     *
     * This function is designed for server-side rendering and returns a complete
     * SVG string that can be embedded directly into HTML, saved to a file, or
     * converted to other formats such as PNG or PDF.
     *
     * The input state accepts the same dataset and configuration options as the
     * VueUiXy component, along with optional rendering dimensions and custom SVG
     * injections via `additionalSvgContent`.
     *
     * @example
     * ```ts
     * import { createStaticVueUiXy } from 'vue-data-ui';
     *
     * const svg = await createStaticVueUiXy({
     *   dataset: [
     *     {
     *       name: 'Sales',
     *       type: 'line',
     *       series: [12, 18, 25, 21, 30]
     *     }
     *   ],
     *   config: {
     *     chart: {
     *       title: {
     *         text: 'Monthly Sales'
     *       }
     *     }
     *   },
     * });
     *
     * console.log(svg);
     * ```
     *
     * @example
     * ```ts
     * const svg = await createStaticVueUiXy({
     *   dataset,
     *   config,
     *   additionalSvgContent: ({ series }) => {
     *     return series.map((serie) => {
     *       const lastPlot = serie.plots.at(-1);
     *
     *       if (!lastPlot || lastPlot.value === null) {
     *         return '';
     *       }
     *
     *       return `
     *         <text
     *           x="${lastPlot.x + 8}"
     *           y="${lastPlot.y}"
     *           fill="${serie.color}"
     *           font-size="14"
     *         >
     *           ${lastPlot.value}
     *         </text>
     *       `;
     *     }).join('');
     *   }
     * });
     * ```
     *
     * @param state - Chart rendering state containing the dataset, configuration,
     * dimensions, and optional rendering metadata.
     * @returns A promise resolving to the generated SVG markup.
     */
    export function createStaticVueUiXy(
        state: RenderStaticVueUiXyState,
    ): Promise<string>;

    /**
     * Configuration options for cumulative functions
     */
    export type CumulativeConfig = {
        /**
         * If `true`, invalid inputs are kept (and echoed) in the output.
         * Defaults to `true`.
         */
        keepInvalid?: boolean;
        /**
         * If `true`, invalid inputs are treated as zero when computing the statistic.
         * Defaults to `false`.
         */
        convertInvalidToZero?: boolean;
    };

    /**
     * Vue Data UI utility
     * ---
     * Compute the cumulative median of a sequence, optionally echoing or zero-filling invalid inputs.
     * ---
     * @example
     * ```js
     * // Simple usage
     * const arr = [1, 2, 3, 4, 5];
     * const medians = getCumulativeMedian({ values: arr });
     *
     * // Ignore invalid values entirely
     * const arrWithInvalid = [1, null, 2, Infinity, undefined];
     * const mediansNoInvalid = getCumulativeMedian({
     *   values: arrWithInvalid,
     *   config: { keepInvalid: false }
     * });
     *
     * // Convert invalid values to zero
     * const mediansZeroed = getCumulativeMedian({
     *   values: arrWithInvalid,
     *   config: { convertInvalidToZero: true }
     * });
     * ```
     *
     * @param {Object} params
     * @param {Array<number|*>} params.values
     *   The input sequence. Can include numbers or any “invalid” placeholders.
     * @param {CumulativeConfig} [params.config]
     *   Configuration flags to control handling of invalid inputs.
     * @returns {Array<number|*>}
     *   An array where each slot is either the cumulative median up to that point,
     *   or the original invalid value if `keepInvalid` is `true`.
     */
    export function getCumulativeMedian<T = unknown>(params: {
        values: Array<number | T>;
        config?: CumulativeConfig;
    }): Array<number | T>;

    /**
     * Vue Data UI utility
     * ---
     * Compute the cumulative average of a sequence, optionally echoing or zero-filling invalid inputs.
     * ---
     * @example
     * ```js
     * // Simple usage
     * const arr = [1, 2, 3, 4, 5];
     * const average = getCumulativeAverage({ values: arr });
     *
     * // Ignore invalid values entirely
     * const arrWithInvalid = [1, null, 2, Infinity, undefined];
     * const averageNoInvalid = getCumulativeAverage({
     *   values: arrWithInvalid,
     *   config: { keepInvalid: false }
     * });
     *
     * // Convert invalid values to zero
     * const averageZeroed = getCumulativeAverage({
     *   values: arrWithInvalid,
     *   config: { convertInvalidToZero: true }
     * });
     * ```
     *
     * @param {Object} params
     * @param {Array<number|*>} params.values
     *   The input sequence. Can include numbers or any “invalid” placeholders.
     * @param {CumulativeConfig} [params.config]
     *   Configuration flags to control handling of invalid inputs.
     * @returns {Array<number|*>}
     *   An array where each slot is either the cumulative average up to that point,
     *   or the original invalid value if `keepInvalid` is `true`.
     */
    export function getCumulativeAverage<T = unknown>(params: {
        values: Array<number | T>;
        config?: CumulativeConfig;
    }): Array<number | T>;

    /**
     * Recursively makes all properties in T optional.
     * - Leaves functions as-is
     * - Handles arrays by making their item type DeepPartial
     */
    export type DeepPartial<T> = T extends Function
        ? T
        : T extends Array<infer U>
          ? Array<DeepPartial<U>>
          : T extends object
            ? { [K in keyof T]?: DeepPartial<T[K]> }
            : T;

    /**
     * Vue Data UI utility
     * ---
     * Merge a partial config with a full default config
     * ---
     * @example
     * const defaultConfig = getVueDataUiConfig('vue_ui_xy');
     * const merged = mergeConfigs({
     *      defaultConfig,
     *      userConfig: {
     *          chart: {
     *              backgroundColor: '#FF0000'
     *          }
     *      }
     * })
     */
    export function mergeConfigs<T extends Record<string, any>>({
        defaultConfig,
        userConfig,
    }: {
        defaultConfig: T;
        userConfig: DeepPartial<T>;
    }): T;

    /**
     * Vue Data UI utility
     * ---
     * Generate a straight line path to include in the d attribute of a svg path element
     * ___
     * @example
     * const path = createStraightPath([{x: 1, y: 1}, { x: 2, y: 1.2}])
     *
     * @param points - An array of point objects
     */
    export const createStraightPath: (points: Point[]) => string;

    /**
     * Vue Data UI utility
     * ---
     * Generate a spline path to include in the d attribute of a svg path element
     * ___
     * @example
     * const path = createSmoothPath([{x: 1, y: 1}, { x: 2, y: 1.2}, { x: 3, y: 0.2 }])
     *
     * @param points - An array of point objects
     */
    export const createSmoothPath: (points: Point[]) => string;

    /**
     * Vue Data UI utility
     * ---
     * Create a dataset for VueUiWordCloud from a string
     * ___
     * @example
     * const dataset = createWordCloudDatasetFromPlainText('Lorem Ipsum Dolor', (w) => w.toUpperCase())
     *
     * @param text - The text from which the dataset will be generated
     * @param callback - Optional transform callback to format each word of the dataset
     */
    export const createWordCloudDatasetFromPlainText: (
        text: string,
        callback?: VueDataUiWordCloudTransformCallback,
    ) => VueUiWordCloudDatasetItem[];

    export type VueDataUiAbbreviatePayload = {
        source: string;
        length?: number;
    };

    /**
     * Vue Data UI utility
     * ---
     * Abbreviate a string to a given length
     * ___
     * @example
     * const label = abbreviate({
     *  source: 'Lorem Ipsum Dolor',
     *  length: 3
     * })
     *
     * @param source - The string to abbreviate
     * @param length - The number of letters to return (defaults to 3)
     */
    export const abbreviate: (payload: VueDataUiAbbreviatePayload) => string;

    /**
     * Vue Data UI utility
     * ---
     * Get the color palette for a given theme
     * ___
     * @example
     * const palette = getPalette("hack");
     *
     * @param theme - The theme for which the palette is requested (e.g., "hack" | "zen", | "concrete")
     */
    export const getPalette: (theme: Theme) => string[];

    export type VueDataUiGetConfigOptions = {
        colorBackground?: string;
        colorTextPrimary?: string;
        colorTextSecondary?: string;
        colorGrid?: string;
        colorBorder?: string;
    };

    /**
     * Vue Data UI utility
     * ---
     * Get the default config for a given component
     * ___
     * @typeParam T - The config type for the component
     * @param key - Component key in snake_case (e.g. `"vue_ui_xy"`).
     * @param options - Optional general color settings
     * @returns The default configuration of type `T`.
     * @example
     * ```ts
     * const defaultConfig = getVueDataUiConfig<VueUiXyConfig>("vue_ui_xy");
     * ```
     */
    export const getVueDataUiConfig: <T>(
        key: VueDataUiConfigKey,
        options?: VueDataUiGetConfigOptions,
    ) => T;

    /**
     * Vue Data UI utility
     * ---
     * Lightens a color by a specified strength.
     * ___
     * @example
     * const color = lightenColor("#FF0000", 0.25);
     * const color = lightenColor("#FF000080", 0.25);
     * const color = lightenColor("rgb(255,0,0)", 0.25);
     * const color = lightenColor("rgb(255,0,0,0.5)", 0.25);
     * const color = lightenColor("red", 0.25);
     *
     * @param color - The input color. Can be hexadecimal (e.g., "#FF0000", or "#FF000080" with alpha channel), RGB or RGBA, or a named color.
     * @param strength - The strength to lighten the color, typically a value between 0 and 1.
     * @returns The lightened color in hexadecimal format.
     */
    export const lightenColor: (color: string, strength: number) => string;

    /**
     * Vue Data UI utility
     * ---
     * Darkens a color by a specified strength.
     * ___
     * @example
     * const color = darkenColor("#FF0000", 0.25);
     * const color = darkenColor("#FF000080", 0.25);
     * const color = darkenColor("rgb(255,0,0)", 0.25);
     * const color = darkenColor("rgb(255,0,0,0.5)", 0.25);
     * const color = darkenColor("red", 0.25);
     *
     * @param color - The input color. Can be hexadecimal (e.g., "#FF0000", or "#FF000080" with alpha channel), or RGB or RGBA.
     * @param strength - The strength to darken the color, typically a value between 0 and 1.
     * @returns The darkened color in hexadecimal format.
     */
    export const darkenColor: (color: string, strength: number) => string;

    /**
     * Vue Data UI utility
     * ---
     * Shifts hue for a given color, by a given strength.
     * ___
     * @example
     * const color = shiftColorHue("#FF0000", 0.25);
     * const color = shiftColorHue("#FF000080", 0.25);
     * const color = shiftColorHue("rgb(255,0,0)", 0.25);
     * const color = shiftColorHue("rgb(255,0,0,0.5)", 0.25);
     * const color = shiftColorHue("red", 0.25);
     *
     * @param color - The input color. Can be hexadecimal (e.g., "#FF0000", or "#FF000080" with alpha channel), or RGB or RGBA.
     * @param strength - The strength to darken the color, typically a value between 0 and 1.
     * @returns The shifted color in hexadecimal format.
     */
    export const shiftColorHue: (color: string, strength: number) => string;

    export type FormatSmallValueArgs = {
        value: number;
        maxDecimals?: number;
        fallbackFormatter?: (value: number) => string;
        removeTrailingZero?: boolean;
    };

    /**
     * Vue Data UI utility
     * ---
     * Formats numeric values with a controlled number of decimal places,
     * applying maxDecimals for all values when no fallbackFormatter is given,
     * or calling the fallbackFormatter for values ≥ 1 if provided.
     * ___
     * @example
     * // Zero value
     * formatSmallValue({ value: 0 }); // "0"
     *
     * // Values < 1 use minimal decimals
     * formatSmallValue({ value: 0.9 }); // "0.9"
     * formatSmallValue({ value: 0.0042 }); // "0.0042"
     * formatSmallValue({ value: 0.00420001 }); // "0.0042"
     *
     * // Retain trailing zeros
     * formatSmallValue({ value: 0.9, removeTrailingZero: false }); // "0.90"
     *
     * // Values ≥ 1 without fallback apply maxDecimals
     * formatSmallValue({ value: 1.61803, maxDecimals: 3 }); // "1.618"
     *
     * // Values ≥ 1 with fallbackFormatter
     * formatSmallValue({ value: 2.5, fallbackFormatter: v => v.toFixed(1) }); // "2.5"
     *
     * // Negative values
     * formatSmallValue({ value: -0.056 }); // "-0.056"
     *
     * @param {FormatSmallValueArgs} options - Configuration object for formatting.
     * @param {number} options.value                 - The numeric value to format.
     * @param {number} [options.maxDecimals=4]       - Maximum decimal places to use.
     * @param {(value: number) => string} [options.fallbackFormatter] - Formatter for values ≥ 1.
     * @param {boolean} [options.removeTrailingZero=true] - Whether to strip unnecessary trailing zeros.
     * @returns {string} The formatted number as a string.
     */
    export const formatSmallValue: ({
        value,
        maxDecimals,
        fallbackFormatter,
        removeTrailingZero,
    }: FormatSmallValueArgs) => string;

    export type CreateTSpansArgs = {
        content: string;
        fontSize: number;
        fill: string;
        maxWords: number;
        x: number;
        y: number;
    };

    /**
     * Vue Data UI utility
     * ---
     * Creates TSpan elements from a string to break text into multiple lines.
     * The output should be placed with `v-html` inside an SVG `<text>` element.
     * ___
     * @example
     * const textContent = createTSpans({
     *   content: "This is an example of multiline text",
     *   fontSize: 16,
     *   fill: "#1A1A1A",
     *   maxWords: 3, // Will create lines of 3 words max
     *   x: 10,
     *   y: 20
     * });
     *
     * // Usage: <text :x="10" :y="20" fill="#1A1A1A" :font-size="16" v-html="textContent"/>
     *
     * @param {Object} args - The arguments object.
     * @param {string} args.content - The text content to be split into lines.
     * @param {number} args.fontSize - The font size used to determine line spacing.
     * @param {string} args.fill - The fill color for the text.
     * @param {number} args.maxWords - Maximum number of words per line.
     * @param {number} args.x - The x-coordinate for each `tspan` element.
     * @param {number} args.y - The starting y-coordinate for the first `tspan`.
     *
     * @returns {string} A string containing the HTML content to be placed with `v-html` inside an SVG `<text>` element.
     */
    export const createTSpans: ({
        content,
        fontSize,
        fill,
        maxWords,
        x,
        y,
    }: CreateTSpansArgs) => string;

    /**
     * Vue Data UI composable
     * ---
     * Flattens a reactive config object into computed refs for every leaf property.
     *
     * @template T extends object
     * @param configRef  A Vue `Ref` holding your object.
     * @param options    Optional settings: `delimiter` (default `"."`) and `skipArrays` (default `true`).
     * @returns         An object with flatten config as refs
     *
     * ___
     * @example
     *
     * ```js
     *   import { useObjectBindings } from "vue-data-ui";
     *
     *   const config = ref({
     *     customPalette: ["#CCCCCC", "#1A1A1A"],
     *     style: {
     *       chart: {
     *         backgroundColor: "#FFFFFF",
     *         color: "#1A1A1A",
     *       },
     *     },
     *   });
     *
     *   const bindings = useObjectBindings(config);
     * ```
     *
     * Then in your template:
     * ```html
     *   <template>
     *     <div>
     *       <input type="color" v-model="bindings['style.chart.backgroundColor']" />
     *     </div>
     *   </template>
     * ```
     */
    export function useObjectBindings(
        configRef: Ref<Record<string, any>>,
        options?: {
            delimiter?: string;
            skipArrays?: boolean;
        },
    ): Record<string, Ref<any>>;

    /**
     * Vue Data UI utility
     * ---
     * Applies a two-stage data correction pipeline to a numeric time series.
     * ---
     *
     * The correction is performed in sequence:
     *
     * 1. Bidirectional Moving Average:
     *    Reduces local noise by blending trailing (left-anchored) and leading
     *    (right-anchored) averages. This ensures smooth transitions from both
     *    fixed endpoints while preserving the first and last values.
     *
     * 2. Forward-Backward Exponential Smoothing (Zero-Phase):
     *    Further smooths the signal without introducing phase lag. A forward
     *    and backward exponential pass are blended to preserve trend timing
     *    and avoid temporal shift artifacts.
     *
     * This utility is designed for visual data refinement,
     * where smoothness is required without distorting boundary values
     * or shifting peaks and transitions.
     *
     * @param {Array<{ value: number | null }>} data
     *   The ordered dataset to correct. Each item must contain a numeric `value`.
     *
     * @param {{ averageWindow: number, smoothingTau: number }} settings
     *   Configuration object:
     *   - `averageWindow`: Half-window size for the moving average.
     *     `0` disables the moving average stage.
     *   - `smoothingTau`: Time constant controlling smoothing strength.
     *     `0` disables the smoothing stage. Higher values produce smoother output.
     *
     * @returns {Array<{ value: number | null }>}
     *   A new array with corrected values. The original input array is not mutated.
     */
    export function applyDataCorrection(
        data: Array<{ value: number | null }>,
        settings: {
            averageWindow: number;
            smoothingTau: number;
        },
    ): Array<{ value: number | null }>;

    //--------------------------------------------------------------------------------------------//

    /**
     * COMPOSABLE TYPES
     *
     * IMPORTANT: these types are duplicated in composables.d.ts
     * They are kept in vue-data-ui.d.ts for the legacy import from "vue-data-ui" to work.
     * If we ever ship a v4 these types can be forcefully removed from vue-data-ui.ts, with
     * a breaking change.
     */

    //--------------------------------------------------------------------------------------------

    export type TooltipPositionTargetElement =
        | Element
        | {
              readonly $el?: unknown;
          };

    export type TooltipPositionTargetValue =
        | TooltipPositionTargetElement
        | null
        | undefined;

    /**
     * Structurally compatible with Ref, ShallowRef, ComputedRef and useTemplateRef.
     *
     * This deliberately does not extend Vue's Ref type because Ref contains a
     * private unique-symbol brand that can become incompatible when multiple Vue
     * type resolutions are present.
     */
    export type TooltipPositionTargetRef<T = TooltipPositionTargetValue> = {
        readonly value: T;
    };

    export type TooltipPositionTarget<T = TooltipPositionTargetValue> =
        | T
        | TooltipPositionTargetRef<T>
        | (() => T);

    /**
     * Vue Data UI composable
     * ---
     * Returns a dynamic tooltip position based on the mouse position inside a chart element.
     * ---
     * This value can be passed to vue-data-ui component configurations using the
     * `tooltip.position` attribute.
     *
     * @param chartRef - A Vue ref, shallow ref, computed ref, readonly template ref,
     * getter, raw Element, Vue component instance, or object exposing `$el`.
     * @returns A computed tooltip position: `"center"` when the mouse is outside the element,
     * `"left"` when the mouse is on the right side of the element, otherwise `"right"`.
     */
    export function useTooltipPosition<T>(
        chartRef: TooltipPositionTarget<T>,
    ): ComputedRef<TooltipPosition>;

    /** A plain value, Vue ref, computed ref, template ref, or getter. */
    export type ParentSizeValue<T> = T | { readonly value: T } | (() => T);

    export type ParentSizeOptions = {
        /** Multiplier applied after adding offsets. Defaults to 1. */
        scale?: ParentSizeValue<number>;
        /** Width adjustment before scaling. Defaults to 0. */
        offsetWidth?: ParentSizeValue<number>;
        /** Height adjustment before scaling. Defaults to 0. */
        offsetHeight?: ParentSizeValue<number>;
        /** Maximum final width after offsets and scaling. Defaults to viewport width. */
        maxWidth?: ParentSizeValue<number>;
        /** Maximum final height after offsets and scaling. Defaults to viewport height. */
        maxHeight?: ParentSizeValue<number>;
        /** Track parent resizes. Defaults to true. */
        observe?: ParentSizeValue<boolean>;
    };

    export type ParentSize = {
        height: ComputedRef<number | undefined>;
        width: ComputedRef<number | undefined>;
        stop: () => void;
    };

    /**
     * Vue Data UI composable
     * ---
     * Returns dynamic parent dimensions, calculated as `(size + offset) * scale`
     * and capped at the maximum width and height (viewport dimensions by default).
     * ---
     * These values can be passed to vue-data-ui component configurations using the
     * `chart.width` and `chart.height` attributes.
     *
     * Call during setup with a template ref to measure after mounting and disconnect
     * automatically on scope disposal. Outside an active Vue scope or component
     * lifecycle hook, call `stop()` manually.
     *
     * @param element - A Vue ref, shallow ref, computed ref, readonly template ref,
     * getter, raw HTMLElement, null, or undefined. Its parent is measured.
     * @param options - Scale (default: 1), width and height offsets (default: 0),
     * resize observation (default: true), and maximum width and height (default: viewport).
     * Each option accepts a value, ref, or getter. Invalid or negative maximums fall back
     * to viewport dimensions. During SSR, no viewport limit is applied.
     * @returns Computed `width` and `height` values, or undefined dimensions when no
     * parent exists, and a `stop` function to stop tracking changes.
     */
    export function useParentSize(
        element: ParentSizeValue<HTMLElement | null | undefined>,
        options?: ParentSizeOptions,
    ): ParentSize;
}
