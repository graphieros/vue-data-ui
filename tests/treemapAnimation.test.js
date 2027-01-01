import { flushPromises, mount } from '@vue/test-utils';
import { nextTick } from 'vue';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import img from '../src/img';
import VueUiTreemap from '../src/components/vue-ui-treemap.vue';

vi.mock('../src/img', () => ({ default: vi.fn() }));

const createDataset = () => [
    {
        id: 'a',
        name: 'A',
        value: 30,
        children: [
            { id: 'a1', name: 'A1', value: 10 },
            { id: 'a2', name: 'A2', value: 20 },
        ],
    },
    { id: 'b', name: 'B', value: 70 },
];
const animated = { transitions: { pauseOnLoad: false } };

let wrapper;
let frame;
beforeEach(() => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
    let callbacks = [];
    vi.stubGlobal(
        'requestAnimationFrame',
        vi.fn((callback) => callbacks.push(callback)),
    );
    vi.stubGlobal('cancelAnimationFrame', vi.fn());
    frame = async (time) => {
        const pending = callbacks;
        callbacks = [];
        pending.forEach((callback) => callback(time));
        await nextTick();
    };
});
afterEach(() => {
    wrapper?.unmount();
    wrapper = null;
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
});

async function mountChart(config = animated, slots = {}) {
    wrapper = mount(VueUiTreemap, {
        props: { dataset: createDataset(), config },
        slots,
        attachTo: document.body,
    });
    await flushPromises();
}
const ids = () => wrapper.vm.getData().map((rect) => rect.id);
const rects = () => wrapper.findAll('[data-cy="datapoint-rect"]');
const drawn = () =>
    rects().map((rect) =>
        ['x', 'y', 'width', 'height'].map((key) =>
            Number(rect.attributes(key)),
        ),
    );
const sorted = (list) => list.map(String).sort();

test('hiding a series animates the rects, while the data updates at once', async () => {
    await mountChart();
    const initial = drawn();
    wrapper.vm.hideSeries('A');
    await nextTick();
    expect(ids()).toEqual(['b']);
    expect(sorted(drawn())).toEqual(sorted(initial));

    await frame(1000);
    await frame(1100);
    expect(rects()).toHaveLength(4);
    expect(sorted(drawn())).not.toEqual(sorted(initial));
    expect(rects()[0].classes()).not.toContain('vue-data-ui-transition');

    await frame(1500);
    expect(rects()).toHaveLength(1);
    expect(rects()[0].classes()).toContain('vue-data-ui-transition');
});

test('drilling animates down and up, and clips the chart meanwhile', async () => {
    await mountChart();
    const initial = drawn();
    const { setupState } = wrapper.vm.$;
    await rects()[ids().indexOf('a')].trigger('click');
    expect(ids()).toEqual(['a', 'a2', 'a1']);
    expect(rects()).toHaveLength(4);
    expect(setupState.animation.clip).toBe(true);
    await frame(1000);
    await frame(1500);
    expect(rects()).toHaveLength(3);
    expect(setupState.animation).toBeNull();

    await rects()[0].trigger('click');
    expect(rects()).toHaveLength(4);
    await frame(2000);
    await frame(2500);
    expect(drawn()).toEqual(initial);
});

test('labels follow their rect', async () => {
    await mountChart();
    wrapper.vm.hideSeries('A');
    await nextTick();
    await frame(1000);
    await frame(1100);
    const items = wrapper.vm.$.setupState.animation.items;
    const { rect } = items.find((item) => item.rect.id === 'b');
    expect(wrapper.html()).toContain(`translate(${rect.x0}, ${rect.y0}) scale`);
});

test('the formatter is not called on each frame', async () => {
    const formatter = vi.fn(({ value }) => `v${value}`);
    await mountChart({
        ...animated,
        style: { chart: { layout: { labels: { formatter } } } },
    });
    wrapper.vm.hideSeries('A');
    await nextTick();
    await frame(1000);
    formatter.mockClear();
    await frame(1100);
    await frame(1200);
    expect(formatter).not.toHaveBeenCalled();
});

test('the rect slot follows the animation', async () => {
    const rect = vi.fn(() => null);
    await mountChart(animated, { rect });
    wrapper.vm.hideSeries('A');
    await nextTick();
    expect(wrapper.findAll('foreignObject')).toHaveLength(4);
    for (const [props] of rect.mock.calls) {
        expect(Number.isFinite(props.fontSize)).toBe(true);
    }
    await frame(1000);
    await frame(1500);
    expect(wrapper.findAll('foreignObject')).toHaveLength(1);
});

test('a resize adjusts the running animation, a new dataset ends it', async () => {
    await mountChart();
    wrapper.vm.hideSeries('A');
    await nextTick();
    await frame(1000);
    await frame(1100);
    const { setupState } = wrapper.vm.$;
    setupState.chartDimensions = { width: 400, height: 200 };
    await nextTick();
    expect(setupState.animation).not.toBeNull();
    await frame(1200);
    expect(rects()).toHaveLength(4);

    await wrapper.setProps({ dataset: [{ id: 'c', name: 'C', value: 1 }] });
    await nextTick();
    expect(setupState.animation).toBeNull();
    expect(rects()).toHaveLength(1);
});

test('updates at once without transitions or with reduced motion', async () => {
    await mountChart({ transitions: { enable: false } });
    wrapper.vm.hideSeries('A');
    await nextTick();
    expect(rects()).toHaveLength(1);
    wrapper.unmount();

    vi.stubGlobal('matchMedia', () => ({ matches: true }));
    await mountChart();
    wrapper.vm.hideSeries('A');
    await nextTick();
    expect(rects()).toHaveLength(1);
});

test('exports wait for the final layout, even right after a change', async () => {
    let seen;
    img.mockImplementation(async () => {
        seen = rects().length;
        return {};
    });
    await mountChart(animated);
    wrapper.vm.hideSeries('A');
    await wrapper.vm.getImage();
    expect(seen).toBe(1);
});

test('datapointLeave reports the datapoint and index of datapointEnter', async () => {
    const datapointEnter = vi.fn();
    const datapointLeave = vi.fn();
    await mountChart({
        ...animated,
        events: { datapointEnter, datapointLeave },
    });
    await rects()[ids().indexOf('a')].trigger('mouseenter');
    wrapper.vm.hideSeries('A');
    await nextTick();
    // Leaving rects are drawn first
    const hovered = rects()[0];
    await frame(1000);
    await frame(1100);
    await hovered.trigger('mouseleave');
    expect(datapointLeave.mock.calls).toEqual(datapointEnter.mock.calls);
    expect(datapointLeave.mock.calls[0][0].seriesIndex).toBe(1);
});

test('CSS transitions are off for everything animated frame by frame', async () => {
    await mountChart();
    const count = () =>
        wrapper.findAll('[data-cy="treemap-svg"] .vue-data-ui-transition')
            .length;
    expect(count()).toBeGreaterThan(0);
    wrapper.vm.hideSeries('A');
    await nextTick();
    expect(count()).toBe(0);
});
