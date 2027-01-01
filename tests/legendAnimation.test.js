import { flushPromises, mount } from '@vue/test-utils';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import VueUiDonut from '../src/components/vue-ui-donut.vue';
import VueUiNestedDonuts from '../src/components/vue-ui-nested-donuts.vue';
import VueUiQuadrant from '../src/components/vue-ui-quadrant.vue';
import VueUiQuickChart from '../src/components/vue-ui-quick-chart.vue';
import VueUiWaffle from '../src/components/vue-ui-waffle.vue';

const captured = vi.hoisted(() => ({ read: null, values: [] }));
vi.mock('../src/chartImage', () => ({
    createChartImageGetter: () => async () => {
        captured.values.push(captured.read());
        return 'image';
    },
}));

let wrapper, frames, frameId, now, reduced;
beforeEach(() => {
    frames = new Map();
    frameId = 0;
    now = 1000;
    reduced = false;
    captured.values = [];
    vi.spyOn(performance, 'now').mockImplementation(() => now);
    vi.stubGlobal('matchMedia', () => ({
        matches: reduced,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
    }));
    vi.stubGlobal('requestAnimationFrame', (callback) => {
        frames.set(++frameId, callback);
        return frameId;
    });
    vi.stubGlobal('cancelAnimationFrame', (id) => frames.delete(id));
    vi.stubGlobal(
        'ResizeObserver',
        class {
            observe() {}
            unobserve() {}
            disconnect() {}
        },
    );
});
afterEach(() => {
    wrapper?.unmount();
    wrapper = null;
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
});

// Runs the frames of a given lapse of time, on a screen with a given rate
async function play(ms, rate = 60) {
    const end = now + ms;
    while (now < end) {
        now = Math.min(end, now + 1000 / rate);
        const callbacks = [...frames.values()];
        frames.clear();
        callbacks.forEach((callback) => callback(now));
    }
    await flushPromises();
}

const values = { A: 10, B: 20, C: 30 };
const series = () =>
    Object.entries(values).map(([name, value]) => ({ name, values: [value] }));

const toObject = (items) =>
    Object.fromEntries(items.map(({ name, value }) => [name, value]));

const charts = {
    donut: {
        component: VueUiDonut,
        dataset: series,
        config: {
            sorted: false,
            autoSize: false,
            startAnimation: { show: false },
        },
        drawn: (state) => toObject(state.donutSet),
        toggle: (state, i) => state.legendSet[i].segregate(),
        toggleAll: (state) => state.toggleLegend(),
    },
    'nested donuts': {
        component: VueUiNestedDonuts,
        dataset: () => [{ name: 'Ring', series: series() }],
        config: { startAnimation: { show: false } },
        drawn: (state) => toObject(state.mutableDataset[0].series),
        toggle: (state, i) => state.segregateDonut(state.legendSets[0][i]),
        toggleAll: (state) => state.toggleLegend(state.legendSets[0]),
    },
    'quick chart': {
        component: VueUiQuickChart,
        dataset: () =>
            Object.entries(values).map(([NAME, VALUE]) => ({ NAME, VALUE })),
        config: {},
        drawn: (state) => toObject(state.donut.dataset),
        toggle: (state, i) => state.segregateDonut(state.donut.legend[i]),
        toggleAll: (state) => state.toggleLegend(),
    },
};

async function mountChart({ component, dataset, config }) {
    wrapper = mount(
        { ...component, render: () => null },
        { props: { dataset: dataset(), config } },
    );
    await flushPromises();
    return wrapper.vm.$.setupState;
}
const emitted = () => wrapper.emitted('selectLegend') ?? [];
const names = (payload) => {
    const items = payload[0]?.series ? payload[0].series : payload;
    return items.map(({ name }) => name).sort();
};

describe.each(Object.entries(charts))('%s', (_, chart) => {
    const { drawn, toggle, toggleAll } = chart;

    test.each([60, 120])('hides a series in 500 ms at %i Hz', async (rate) => {
        const state = await mountChart(chart);
        toggle(state, 0);
        await play(250, rate);
        // Ease-out: 1/8 of the way is left at half the duration
        expect(drawn(state).A).toBeCloseTo(1.25, 1);
        await play(200, rate);
        expect(drawn(state)).toHaveProperty('A');
        expect(emitted()).toHaveLength(0);
        await play(70, rate);
        expect(drawn(state)).toEqual({ B: 20, C: 30 });
        expect(emitted()).toHaveLength(1);
        expect(names(emitted()[0][0])).toEqual(['B', 'C']);
        expect(frames.size).toBe(0);
    });

    test('reverses a running animation from its current value', async () => {
        const state = await mountChart(chart);
        toggle(state, 0);
        await play(100);
        const { A } = drawn(state);
        expect(A).toBeLessThan(10);
        toggle(state, 0);
        expect(drawn(state).A).toBeCloseTo(A);
        await play(50);
        expect(drawn(state).A).toBeGreaterThan(A);
        await play(1000);
        expect(drawn(state)).toEqual(values);
        expect(state.segregated).toEqual([]);
        expect(emitted()).toHaveLength(1);
    });

    test('shows all the hidden series together, with their values', async () => {
        const state = await mountChart(chart);
        toggle(state, 0);
        toggle(state, 1);
        await play(600);
        expect(drawn(state)).toEqual({ C: 30 });
        const count = emitted().length;

        toggleAll(state);
        // The event is sent at once, with the final values
        expect(emitted()).toHaveLength(count + 1);
        expect(names(emitted().at(-1)[0])).toEqual(['A', 'B', 'C']);
        await play(100);
        const { A, B, C } = drawn(state);
        expect(A).toBeGreaterThan(0);
        expect(A).toBeLessThan(10);
        expect(B / A).toBeCloseTo(2);
        expect(C).toBe(30);
        await play(500);
        expect(drawn(state)).toEqual(values);
        expect(emitted()).toHaveLength(count + 1);
    });

    test('hides all, then shows all, at once', async () => {
        const state = await mountChart(chart);
        toggleAll(state);
        expect(drawn(state)).toEqual({});
        toggleAll(state);
        expect(drawn(state)).toEqual(values);
        expect(emitted()).toHaveLength(2);
    });

    test('keeps one series when several are hidden at the same time', async () => {
        const state = await mountChart(chart);
        [0, 1, 2].forEach((i) => toggle(state, i));
        await play(1000);
        expect(drawn(state)).toEqual({ C: 30 });
    });

    test('does not animate with reduced motion', async () => {
        reduced = true;
        const state = await mountChart(chart);
        toggle(state, 0);
        expect(drawn(state)).toEqual({ B: 20, C: 30 });
        expect(emitted()).toHaveLength(1);
        toggleAll(state);
        expect(drawn(state)).toEqual(values);
        expect(emitted()).toHaveLength(2);
    });

    test('works where matchMedia is missing', async () => {
        vi.stubGlobal('matchMedia', undefined);
        const state = await mountChart(chart);
        toggle(state, 0);
        await play(600);
        expect(drawn(state)).toEqual({ B: 20, C: 30 });
    });

    test('exports the final state of a running animation', async () => {
        const state = await mountChart(chart);
        captured.read = () => drawn(state);
        toggle(state, 0);
        await play(100);
        expect(await wrapper.vm.getImage()).toBe('image');
        expect(captured.values).toEqual([{ B: 20, C: 30 }]);
        expect(emitted()).toHaveLength(1);
        await play(1000);
        expect(emitted()).toHaveLength(1);
    });

    test('stops when the dataset changes or the chart unmounts', async () => {
        const state = await mountChart(chart);
        toggle(state, 0);
        await play(100);
        const stale = [...frames.values()];
        await wrapper.setProps({ dataset: chart.dataset().reverse() });
        await flushPromises();
        const before = drawn(state);
        stale.forEach((callback) => callback(now + 5000));
        expect(drawn(state)).toEqual(before);

        toggle(state, 1);
        const events = emitted();
        const count = events.length;
        const queued = [...frames.values()];
        wrapper.unmount();
        queued.forEach((callback) => callback(now + 5000));
        expect(events).toHaveLength(count);
        wrapper = null;
    });
});

test('donut: hiding a series twice through the API hides it once', async () => {
    const state = await mountChart(charts.donut);
    wrapper.vm.hideSeries('A');
    wrapper.vm.hideSeries('A');
    await play(1000);
    expect(state.segregated).toHaveLength(1);
    expect(emitted()).toHaveLength(1);
});

function stubPathMeasures() {
    // jsdom cannot measure paths
    const { createElementNS } = document;
    vi.spyOn(document, 'createElementNS').mockImplementation((...args) =>
        Object.assign(createElementNS.apply(document, args), {
            getTotalLength: () => 100,
            getPointAtLength: (x) => ({ x, y: x }),
        }),
    );
}

test('donut: series grow back after all of them were hidden', async () => {
    const { toggle, toggleAll, drawn } = charts.donut;
    const state = await mountChart(charts.donut);
    toggleAll(state);
    expect(drawn(state)).toEqual({});
    toggle(state, 0);
    expect(drawn(state)).toEqual({ A: 10 });
    expect(state.isAnimating).toBe(false);
    expect(emitted()).toHaveLength(2);

    toggleAll(state);
    await play(16);
    expect(drawn(state).B).toBeLessThan(5);
    await play(600);
    expect(drawn(state)).toEqual(values);

    toggleAll(state);
    toggleAll(state);
    expect(drawn(state)).toEqual(values);
});

test('donut: the marker line fades along with its label', async () => {
    stubPathMeasures();
    const { component, dataset, config } = charts.donut;
    wrapper = mount(component, {
        props: { dataset: dataset(), config },
        attachTo: document.body,
    });
    await flushPromises();
    const state = wrapper.vm.$.setupState;
    const opacities = () => {
        const lines = wrapper.findAll('[data-cy="donut-arc"]');
        const dots = wrapper.findAll('[data-cy="donut-label-marker"]');
        const labels = dots.map(({ element }) => element.parentNode.parentNode);
        expect(lines).toHaveLength(labels.length);
        return lines.map(({ element }, i) => [
            Number(element.getAttribute('opacity')),
            Number(labels[i].getAttribute('opacity')),
        ]);
    };
    expect(opacities().flat()).toEqual([1, 1, 1, 1, 1, 1]);

    for (const show of [false, true]) {
        state.legendSet[0].segregate();
        const seen = [];
        for (let i = 0; i < 40; i += 1) {
            await play(16);
            for (const [line, label] of opacities()) {
                expect(line).toBe(label);
                seen.push(line);
            }
        }
        expect(seen.some((opacity) => opacity > 0 && opacity < 1)).toBe(true);
        expect(opacities()).toHaveLength(show ? 3 : 2);
    }
});

test('donut: labels leave the aligned ones when their arc is no longer small', async () => {
    stubPathMeasures();
    const { component, config } = charts.donut;
    wrapper = mount(component, {
        props: {
            dataset: Object.entries({
                A: 60,
                B: 20,
                C: 6,
                D: 5,
                E: 5,
                F: 4,
            }).map(([name, value]) => ({ name, values: [value] })),
            config,
        },
        attachTo: document.body,
    });
    await flushPromises();
    const state = wrapper.vm.$.setupState;
    const aligned = () =>
        Object.keys(state.smallArcLayoutsClassic).map(
            (i) => state.noGhostDonut[i].name,
        );
    const label = (name) => {
        const arc = state.noGhostDonut.find((item) => item.name === name);
        return {
            isAligned: aligned().includes(name),
            opacity: state.getLabelOpacity(arc),
        };
    };
    const initial = aligned();
    expect(initial.length).toBeGreaterThan(0);
    expect(initial).not.toContain('B');

    for (const show of [false, true]) {
        state.legendSet[0].segregate();
        let previous = label(initial[0]);
        let moves = 0;
        for (let i = 0; i < 130; i += 1) {
            await play(4, 250);
            const current = label(initial[0]);
            if (current.isAligned !== previous.isAligned) {
                moves += 1;
                // The label is not visible when it moves
                expect(previous.opacity).toBeLessThan(0.2);
                expect(current.opacity).toBeLessThan(0.2);
            }
            previous = current;
            expect(label('B').opacity).toBe(1);
        }
        expect(moves).toBe(1);
        expect(aligned()).toEqual(show ? initial : []);
        expect(previous.opacity).toBe(1);
    }
});

test('quick chart: the donut markers fade along with their labels', async () => {
    stubPathMeasures();
    const { component, config } = charts['quick chart'];
    wrapper = mount(component, {
        props: {
            // At 5%, C is never above the share where the others start to fade
            dataset: [
                { NAME: 'A', VALUE: 60 },
                { NAME: 'B', VALUE: 35 },
                { NAME: 'C', VALUE: 5 },
            ],
            config,
        },
        attachTo: document.body,
    });
    await flushPromises();
    const state = wrapper.vm.$.setupState;
    const parts = ['markers', 'marker-circle', 'label-value', 'label-name'];
    const opacities = () => {
        const [lines, ...others] = parts.map((part) =>
            wrapper
                .findAll(`[data-cy="datapoint-donut-${part}"]`)
                .map(({ element }) => Number(element.getAttribute('opacity'))),
        );
        others.forEach((other) => expect(other).toEqual(lines));
        return lines;
    };
    expect(opacities()).toEqual([1, 1, 1]);

    for (const index of [0, 2]) {
        for (const show of [false, true]) {
            state.segregateDonut(state.donut.legend[index]);
            const seen = [];
            for (let i = 0; i < 40; i += 1) {
                await play(16);
                const all = opacities();
                if (all.length === 3) seen.push(all[index]);
            }
            // A large arc grows past the fading range in a single frame
            const isFading = !(show && index === 0);
            expect(seen.some((opacity) => opacity > 0 && opacity < 1)).toBe(
                isFading,
            );
            // No jump between two frames, including the last one
            seen.slice(1).forEach((opacity, i) =>
                expect(Math.abs(opacity - seen[i])).toBeLessThan(0.45),
            );
            expect(opacities()).toEqual(show ? [1, 1, 1] : [1, 1]);
        }
    }
});

test('waffle: toggles last 500 ms at any frame rate, and exports settle', async () => {
    const chart = {
        component: VueUiWaffle,
        dataset: series,
        config: { useAnimation: true },
    };
    for (const rate of [60, 120]) {
        const state = await mountChart(chart);
        captured.read = () => state.waffleSet.map(({ name }) => name);
        wrapper.vm.hideSeries('A');
        await play(450, rate);
        expect(state.isAnimating).toBe(true);
        await play(70, rate);
        expect(state.isAnimating).toBe(false);
        expect(state.segregated).toHaveLength(1);
        wrapper.vm.hideSeries('B');
        await play(50, rate);
        captured.values = [];
        await wrapper.vm.getImage();
        expect(captured.values).toEqual([['C']]);
        wrapper.unmount();
    }
    wrapper = null;
});

test.each([60, 120])(
    'quadrant: the zoom lasts as long at %i Hz, and eases in and out',
    async (rate) => {
        const state = await mountChart({
            component: VueUiQuadrant,
            dataset: () => [{ name: 'A', series: [{ name: 'a', x: 1, y: 1 }] }],
            config: { zoomEnabled: true, zoomAnimationFrames: 30 },
        });
        const { width } = state.mutableSvg;
        const target = state.svg.width / 2 + state.svg.left;
        const progress = () =>
            (width - state.mutableSvg.width) / (width - target);
        state.selectQuadrantSide('TL');
        await play(125, rate);
        expect(progress()).toBeCloseTo(0.0625, 1);
        await play(125, rate);
        expect(progress()).toBeCloseTo(0.5, 1);
        await play(200, rate);
        expect(state.isAnimating).toBe(true);
        await play(70, rate);
        expect(state.isAnimating).toBe(false);
        expect(state.mutableSvg.width).toBe(target);
    },
);

test('quadrant: the zoom is instant with reduced motion', async () => {
    reduced = true;
    const state = await mountChart({
        component: VueUiQuadrant,
        dataset: () => [{ name: 'A', series: [{ name: 'a', x: 1, y: 1 }] }],
        config: { zoomEnabled: true },
    });
    state.selectQuadrantSide('TL');
    expect(state.isAnimating).toBe(false);
    expect(state.mutableSvg.width).toBe(state.svg.width / 2 + state.svg.left);
});
