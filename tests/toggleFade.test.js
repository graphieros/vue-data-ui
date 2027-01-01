import { flushPromises, mount } from '@vue/test-utils';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import VueUiHorizontalBar from '../src/components/vue-ui-horizontal-bar.vue';
import VueUiOnion from '../src/components/vue-ui-onion.vue';
import VueUiParallelCoordinatePlot from '../src/components/vue-ui-parallel-coordinate-plot.vue';
import VueUiRings from '../src/components/vue-ui-rings.vue';

const captured = vi.hoisted(() => ({ read: null, value: null }));
vi.mock('../src/chartImage', () => ({
    createChartImageGetter: () => async () => {
        captured.value = captured.read();
    },
}));

let wrapper, animations, reduced;
beforeEach(() => {
    animations = [];
    reduced = false;
    vi.stubGlobal('matchMedia', () => ({
        matches: reduced,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
    }));
    vi.stubGlobal(
        'ResizeObserver',
        class {
            observe() {}
            unobserve() {}
            disconnect() {}
        },
    );
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({
        measureText: (text) => ({ width: String(text).length * 7 }),
    });
    SVGElement.prototype.getBBox = () => ({ x: 0, y: 0, width: 9, height: 9 });
    // jsdom has no Web Animations
    Element.prototype.animate = function (keyframes, options) {
        const animation = {
            element: this,
            keyframes,
            options,
            cancel: vi.fn(),
            onfinish: null,
        };
        animations.push(animation);
        return animation;
    };
});
afterEach(async () => {
    await vi.dynamicImportSettled();
    wrapper?.unmount();
    wrapper = null;
    delete Element.prototype.animate;
    delete SVGElement.prototype.getBBox;
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
});

const colors = { A: '#ff0000', B: '#00ff00', C: '#0000ff' };
const items = (values) =>
    Object.keys(colors).map((name, i) => ({
        name,
        color: colors[name],
        ...values(i),
    }));
const charts = {
    onion: {
        component: VueUiOnion,
        dataset: items((i) => ({ percentage: 80 - i * 20 })),
        config: { useStartAnimation: false },
        selector: '[data-cy="onion-track"]',
        duration: 200,
    },
    rings: {
        component: VueUiRings,
        dataset: items((i) => ({ values: [30 - i * 10] })),
        config: {},
        selector: '[data-cy="ring"]',
        duration: 120,
    },
    'horizontal bar': {
        component: VueUiHorizontalBar,
        dataset: items((i) => ({ value: 30 - i * 10 })),
        config: {},
        selector: '[data-cy="datapoint-bar"]',
        duration: 200,
    },
};
const noPause = { transitions: { pauseOnLoad: false } };

async function mountChart({ component, dataset, config }, extra = noPause) {
    wrapper = mount(component, {
        props: { dataset, config: { ...config, ...extra } },
        attachTo: document.body,
    });
    await flushPromises();
}
const ghosts = () => [
    ...wrapper.element.querySelectorAll(
        'svg [aria-hidden="true"][style*="pointer-events: none"]',
    ),
];

test.each(Object.entries(charts))(
    '%s: a hidden item fades out, and the others keep their element',
    async (_, chart) => {
        await mountChart(chart);
        const all = () => wrapper.findAll(chart.selector);
        const before = all().map(({ element }) => element);
        expect(before).toHaveLength(3);
        expect(animations).toHaveLength(0);

        wrapper.vm.hideSeries('A');
        await flushPromises();
        expect(all().map(({ element }) => element)).toEqual(before.slice(1));
        expect(ghosts().length).toBeGreaterThan(0);
        expect(animations.map(({ element }) => element)).toEqual(ghosts());
        for (const { element, keyframes, options } of animations) {
            expect(keyframes.at(-1)).toEqual({ opacity: 0 });
            expect(options.duration).toBe(chart.duration);
            expect(element.outerHTML).not.toMatch(/ id=| data-cy=/);
        }
        animations.forEach((animation) => animation.onfinish());
        expect(ghosts()).toHaveLength(0);

        animations.length = 0;
        wrapper.vm.showSeries('A');
        await flushPromises();
        expect(all()).toHaveLength(3);
        expect(ghosts()).toHaveLength(0);
        expect(animations.length).toBeGreaterThan(0);
        for (const { keyframes } of animations) {
            expect(keyframes[0]).toEqual({ opacity: 0 });
        }
    },
);

test.each(Object.entries(charts))(
    '%s: a quick second toggle, or unmounting, leaves nothing behind',
    async (_, chart) => {
        await mountChart(chart);
        wrapper.vm.hideSeries('A');
        await flushPromises();
        const first = ghosts();
        wrapper.vm.showSeries('A');
        await flushPromises();
        expect(ghosts()).toHaveLength(0);
        expect(first.every((ghost) => !ghost.isConnected)).toBe(true);
        expect(wrapper.findAll(chart.selector)).toHaveLength(3);

        wrapper.vm.hideSeries('B');
        await flushPromises();
        const running = animations.at(-1);
        wrapper.unmount();
        expect(running.cancel).toHaveBeenCalled();
        wrapper = null;
    },
);

test.each(Object.entries(charts))(
    '%s: exports have no fading item, even right after a toggle',
    async (_, chart) => {
        await mountChart(chart);
        captured.read = () => ghosts().length;
        wrapper.vm.hideSeries('A');
        await wrapper.vm.getImage();
        expect(captured.value).toBe(0);
        wrapper.vm.hideSeries('B');
        await flushPromises();
        expect(ghosts().length).toBeGreaterThan(0);
        await wrapper.vm.getImage();
        expect(captured.value).toBe(0);
    },
);

test.each(Object.entries(charts))(
    '%s: no fade with reduced motion or without transitions',
    async (_, chart) => {
        await mountChart(chart, { transitions: { enable: false } });
        wrapper.vm.hideSeries('A');
        await flushPromises();
        expect(animations).toHaveLength(0);
        expect(wrapper.findAll(chart.selector)).toHaveLength(2);
        wrapper.unmount();

        reduced = true;
        await mountChart(chart);
        wrapper.vm.hideSeries('A');
        await flushPromises();
        expect(animations).toHaveLength(0);
        expect(ghosts()).toHaveLength(0);
    },
);

test('rings: no fade with many rings', async () => {
    await mountChart({
        ...charts.rings,
        dataset: Array.from({ length: 13 }, (_, i) => ({
            name: i ? `S${i}` : 'A',
            values: [i + 1],
        })),
    });
    wrapper.vm.hideSeries('A');
    await flushPromises();
    expect(animations).toHaveLength(0);
    expect(wrapper.findAll('[data-cy="ring"]')).toHaveLength(12);
});

test('rings: a ring keeps its own gradient when another one is hidden', async () => {
    await mountChart(charts.rings);
    const fills = () =>
        wrapper.findAll('[data-cy="ring"]').map((el) => el.attributes('fill'));
    const before = fills();
    wrapper.vm.hideSeries('A');
    await flushPromises();
    expect(fills()).toEqual(before.slice(1));
    for (const fill of before) {
        const id = fill.match(/#(.+)\)/)[1];
        expect(document.getElementById(id)).not.toBeNull();
    }
});

test('parallel coordinates: the others keep their element, even with duplicate ids', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    await mountChart({
        component: VueUiParallelCoordinatePlot,
        dataset: items((i) => ({
            id: 'same',
            series: [{ id: 'same', name: 'x', values: [i, 3 - i, i * 2] }],
        })),
        config: {},
    });
    const all = () =>
        wrapper
            .findAll('[data-cy="datapoint-line"]')
            .map(({ element }) => element);
    expect(all()).toHaveLength(3);
    expect(warn.mock.calls.flat().join()).not.toContain('Duplicate keys');
    wrapper.unmount();

    await mountChart({
        component: VueUiParallelCoordinatePlot,
        dataset: items((i) => ({
            series: [{ name: 'x', values: [i, 3 - i, i * 2] }],
        })),
        config: {},
    });
    const before = all();
    wrapper.vm.hideSeries('A');
    await flushPromises();
    expect(all()).toEqual(before.slice(1));
});
