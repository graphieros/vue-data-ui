import { mount, flushPromises } from '@vue/test-utils';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { buildDisplayedTimeLabels } from '../src/lib';
import { distributeTimeLabels } from '../src/timeLabelOverlap';
import { useConfig } from '../src/useConfig';
import VueUiXy from '../src/components/vue-ui-xy.vue';
import VueUiStackbar from '../src/components/vue-ui-stackbar.vue';
import VueUiStackline from '../src/components/vue-ui-stackline.vue';
import VueUiCandlestick from '../src/components/vue-ui-candlestick.vue';
import { createVueUiXyState } from '../src/svg/vue-ui-xy/create';
import { renderVueUiXySvg } from '../src/svg/vue-ui-xy/render';

const days = (n) => Array.from({ length: n }, (_, i) => String(i + 1));

function run({
    texts,
    modulo = null,
    start = 0,
    slot = 30,
    charWidth = 6,
    ...rest
}) {
    const labels = buildDisplayedTimeLabels(
        false,
        modulo !== null,
        modulo ?? 1,
        texts,
        texts,
        start,
        null,
        texts.length,
    );
    const result = distributeTimeLabels({
        labels,
        texts,
        getPosition: (i) => i * slot,
        measureText: (text) => text.length * charWidth,
        fontSize: 10,
        minGap: 8,
        keepEnds: true,
        ...rest,
    });
    expect(result).toHaveLength(texts.length);
    return result.flatMap((label, i) => (label.text ? [i] : []));
}

describe('distributeTimeLabels', () => {
    test('spreads modulo labels evenly between the pinned ends', () => {
        expect(run({ texts: days(30), modulo: 4 }).map((i) => i + 1)).toEqual([
            1, 5, 9, 13, 18, 22, 26, 30,
        ]);
    });

    test('keeps every label when they all fit', () => {
        expect(run({ texts: days(10) })).toHaveLength(10);
    });

    test('prefers a regular step over the densest selection', () => {
        // 5 labels would fit, with gaps of 2 and 3 ticks.
        expect(run({ texts: days(10), slot: 15 })).toEqual([0, 3, 6, 9]);
    });

    test.each([0, 1])(
        'uses a constant step whenever the range allows it (start=%s)',
        (start) => {
            // 28 intervals: the zoom offset must not break the step of 2.
            expect(run({ texts: days(29), modulo: 2, start })).toEqual(
                Array.from({ length: 15 }, (_, i) => i * 2),
            );
        },
    );

    test('never exceeds the density of the modulo', () => {
        expect(
            run({ texts: days(100), modulo: 25, slot: 100 }).length,
        ).toBeLessThanOrEqual(5);
    });

    test.each([20, 47, 100, 365, 2000])(
        'never overlaps long labels (%s ticks)',
        (n) => {
            const texts = Array.from({ length: n }, (_, i) => `2024-01-${i}`);
            const slot = 800 / n;
            const indices = run({ texts, slot });
            expect(indices[0]).toBe(0);
            expect(indices.at(-1)).toBe(n - 1);
            expect(indices.length).toBeGreaterThan(3);
            const gaps = indices.slice(1).map((v, i) => v - indices[i]);
            expect(Math.max(...gaps) - Math.min(...gaps)).toBeLessThanOrEqual(
                1,
            );
            indices.slice(1).forEach((v, i) => {
                const width =
                    ((texts[v].length + texts[indices[i]].length) * 6) / 2;
                expect((v - indices[i]) * slot).toBeGreaterThanOrEqual(
                    width + 8 - 1e-6,
                );
            });
        },
    );

    test('does not repeat identical adjacent texts', () => {
        const texts = ['Jan', 'Feb', 'Mar', 'Apr'].flatMap((m) =>
            Array(30).fill(m),
        );
        const shown = run({ texts, modulo: 1, slot: 10 }).map((i) => texts[i]);
        expect(new Set(shown).size).toBe(shown.length);
        expect(shown[0]).toBe('Jan');
        expect(shown.at(-1)).toBe('Apr');
    });

    test('uses the footprint of rotated labels', () => {
        const texts = Array.from({ length: 40 }, () => '').map(
            (_, i) => `long label ${i}`,
        );
        const flat = run({ texts });
        const rotated = run({ texts, rotation: -45 });
        expect(rotated.length).toBeGreaterThan(flat.length);
        expect(run({ texts, rotation: 45 }).length).toBeGreaterThan(
            flat.length,
        );
    });

    test('measures the widest line of multiline labels', () => {
        const wide = days(12).map((d) => `${d}\nSeptember 2024`);
        const flat = days(12).map((d) => `${d} September 2024`);
        expect(run({ texts: wide }).length).toBeGreaterThanOrEqual(
            run({ texts: flat }).length,
        );
        expect(run({ texts: wide }).length).toBeLessThan(12);
    });

    test('uses the line height along a vertical axis', () => {
        const texts = days(20).map((d) => `very long category name ${d}`);
        expect(run({ texts, isVertical: true })).toHaveLength(20);
        expect(run({ texts, isVertical: true, slot: 10 }).length).toBeLessThan(
            20,
        );
    });

    test('handles tiny inputs and tiny charts', () => {
        expect(run({ texts: [] })).toEqual([]);
        expect(run({ texts: ['a'] })).toEqual([0]);
        expect(run({ texts: ['a', 'b'] })).toEqual([0, 1]);
        expect(run({ texts: ['a', 'b'], slot: 1 })).toEqual([0]);
        expect(run({ texts: days(30), slot: 0 })).toEqual([0]);
        expect(run({ texts: ['', '', ''] })).toEqual([]);
    });

    test('keeps a constant modulo step when ends are not pinned', () => {
        const options = { texts: days(30), modulo: 4, keepEnds: false };
        expect(run(options)).toEqual([0, 4, 8, 12, 16, 20, 24, 28]);
        expect(run({ ...options, slot: 4 })).toEqual([0, 8, 16, 24]);
        // Zoomed range: absolute multiples of the modulo are preserved.
        expect(run({ ...options, start: 3 })[0]).toBe(1);
    });
});

const values = Array.from({ length: 30 }, (_, i) => `D${i + 1}`);
const today = [1, 5, 9, 13, 17, 21, 25, 29, 30];
const even = [1, 5, 9, 13, 18, 22, 26, 30];
const timeLabels = { values, showOnlyAtModulo: true, modulo: 4 };
const stackConfig = (labels) => ({
    style: { chart: { grid: { x: { timeLabels: labels } } } },
});
const xyConfig = (labels) => ({
    chart: { grid: { labels: { xAxisLabels: labels } } },
});
const series = [{ name: 'A', type: 'line', series: Array(30).fill(1) }];

const charts = {
    VueUiXy: {
        component: VueUiXy,
        dataset: series,
        config: xyConfig,
        read: (s) => s.gridLabels.xAxisLabels,
    },
    VueUiStackbar: {
        component: VueUiStackbar,
        dataset: series,
        config: stackConfig,
        read: (s) => s.cfgTimeLabels,
    },
    VueUiStackline: {
        component: VueUiStackline,
        dataset: series,
        config: stackConfig,
        read: (s) => s.cfgTimeLabels,
    },
    VueUiCandlestick: {
        component: VueUiCandlestick,
        dataset: values.map((_, i) => [`D${i + 1}`, 10, 20, 5, 15, 100]),
        config: (labels) => ({
            style: { layout: { grid: { xAxis: { dataLabels: labels } } } },
        }),
        read: (s) => s.gridCfg.xAxis.dataLabels,
    },
};

describe.each(Object.entries(charts))('%s avoidOverlap', (_, chart) => {
    beforeEach(() => {
        vi.stubGlobal(
            'ResizeObserver',
            class {
                observe() {}
                disconnect() {}
                unobserve() {}
            },
        );
        vi.stubGlobal(
            'requestAnimationFrame',
            vi.fn(() => 1),
        );
        vi.stubGlobal('cancelAnimationFrame', vi.fn());
        vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(
            null,
        );
    });
    afterEach(() => {
        vi.restoreAllMocks();
        vi.unstubAllGlobals();
    });

    async function withChart(labels, check) {
        const wrapper = mount(
            { ...chart.component, render: () => null },
            {
                props: {
                    dataset: chart.dataset,
                    config: chart.config({ ...timeLabels, ...labels }),
                },
            },
        );
        try {
            await flushPromises();
            await check(wrapper.vm.$.setupState, wrapper);
        } finally {
            wrapper.unmount();
        }
    }
    const shown = (s) =>
        s.displayedTimeLabels.flatMap((l, i) => (l.text ? [i + 1] : []));

    test('is off by default', () =>
        withChart({}, (s) => {
            expect(chart.read(s).avoidOverlap).toEqual({
                enable: false,
                minGap: 8,
            });
            expect(shown(s)).toEqual(today);
        }));

    test('distributes labels evenly when enabled', () =>
        withChart({ avoidOverlap: { enable: true } }, (s) => {
            expect(chart.read(s).avoidOverlap.minGap).toBe(8);
            expect(shown(s)).toEqual(even);
            expect(s.displayedTimeLabels).toHaveLength(30);
        }));

    test('minGap reduces the density', () =>
        withChart({ avoidOverlap: { enable: true, minGap: 200 } }, (s) => {
            const labels = shown(s);
            expect(labels.length).toBeLessThan(even.length);
            expect(labels[0]).toBe(1);
            expect(labels.at(-1)).toBe(30);
        }));

    test('showOnlyFirstAndLast takes precedence', () =>
        withChart(
            { showOnlyFirstAndLast: true, avoidOverlap: { enable: true } },
            (s) => expect(shown(s)).toEqual([1, 30]),
        ));
});

test.each([
    [false, values],
    [true, values.map((v, i) => (even.includes(i + 1) ? v : ''))],
])(
    'candlestick labels without a datetime formatter (avoidOverlap=%s)',
    async (enable, expected) => {
        vi.stubGlobal(
            'ResizeObserver',
            class {
                observe() {}
                disconnect() {}
                unobserve() {}
            },
        );
        const { component, dataset, config } = charts.VueUiCandlestick;
        const wrapper = mount(
            { ...component, render: () => null },
            {
                props: {
                    dataset,
                    config: config({ ...timeLabels, avoidOverlap: { enable } }),
                },
            },
        );
        try {
            await flushPromises();
            expect(wrapper.vm.$.setupState.displayedXLabels).toEqual(expected);
        } finally {
            wrapper.unmount();
            vi.unstubAllGlobals();
        }
    },
);

test('stackline CSV keeps labels hidden for lack of space', async () => {
    vi.stubGlobal(
        'ResizeObserver',
        class {
            observe() {}
            disconnect() {}
            unobserve() {}
        },
    );
    const read = async (enable) => {
        const wrapper = mount(
            { ...VueUiStackline, render: () => null },
            {
                props: {
                    dataset: series,
                    config: stackConfig({
                        values,
                        avoidOverlap: { enable, minGap: 200 },
                    }),
                },
            },
        );
        await flushPromises();
        const rows = wrapper.vm.$.setupState.tableCsv.body.map((r) => r[0]);
        wrapper.unmount();
        return rows;
    };
    expect(await read(true)).toEqual(values);
    expect(await read(true)).toEqual(await read(false));
    vi.unstubAllGlobals();
});

describe('VueUiXy SVG renderer avoidOverlap', () => {
    async function render(labels) {
        const svg = await renderVueUiXySvg(
            createVueUiXyState({
                dataset: series,
                config: xyConfig({ ...timeLabels, ...labels }),
            }),
        );
        const tags = svg.match(/<text[^>]*data-cy="time-label"[^>]*>[^<]*/g);
        return {
            days: tags.map((tag) => Number(tag.match(/>D(\d+)/)[1])),
            rotation: Number(tags[0].match(/rotate\(([^)]+)\)/)[1]),
        };
    }

    test('is off by default', async () => {
        expect(await render({})).toEqual({ days: today, rotation: -30 });
    });

    test('distributes horizontal labels when enabled', async () => {
        expect(await render({ avoidOverlap: { enable: true } })).toEqual({
            days: even,
            rotation: 0,
        });
    });

    test('respects an explicit rotation', async () => {
        const result = await render({
            rotation: -45,
            avoidOverlap: { enable: true },
        });
        expect(result.rotation).toBe(-45);
    });
});

test('default configs do not share the avoidOverlap object', () => {
    const config = useConfig();
    expect(
        config.vue_ui_stackbar.style.chart.grid.x.timeLabels.avoidOverlap,
    ).not.toBe(
        config.vue_ui_stackline.style.chart.grid.x.timeLabels.avoidOverlap,
    );
});
