import { flushPromises, mount } from '@vue/test-utils';
import { nextTick } from 'vue';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import img from '../src/img';
import A11yDataTable from '../src/atoms/A11yDataTable.vue';
import UserOptions from '../src/atoms/UserOptions.vue';
import VueDataUi from '../src/components/vue-data-ui.vue';
import VueUiSunburst from '../src/components/vue-ui-sunburst.vue';

vi.mock('../src/img', () => ({ default: vi.fn() }));

const createDataset = () => [
    {
        id: 'a',
        name: 'A',
        value: 30,
        children: [
            {
                id: 'a1',
                name: 'A1',
                value: 10,
                children: [{ id: 'a1x', name: 'A1x', value: 10 }],
            },
            { id: 'a2', name: 'A2', value: 20 },
        ],
    },
    { id: 'b', name: 'B', value: 70 },
];

let wrapper;
let observers;
beforeEach(() => {
    observers = [];
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
    vi.stubGlobal(
        'ResizeObserver',
        class {
            constructor() {
                observers.push(this);
            }
            observe = vi.fn();
            disconnect = vi.fn();
        },
    );
    vi.stubGlobal(
        'requestAnimationFrame',
        vi.fn(() => 123),
    );
    vi.stubGlobal('cancelAnimationFrame', vi.fn());
});
afterEach(() => {
    wrapper?.unmount();
    wrapper = null;
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
});

async function mountChart(config = {}, dataset = createDataset(), slots = {}) {
    wrapper = mount(VueUiSunburst, {
        props: { dataset, config },
        slots,
        attachTo: document.body,
    });
    await flushPromises();
    return wrapper;
}
const layout = (value) => ({ style: { chart: { layout: value } } });
const ids = () => wrapper.vm.getData().map((arc) => arc.id);
const arcAt = (id) =>
    wrapper.findAll('[data-cy="sunburst-arc"]')[ids().indexOf(id)];
const svg = () => wrapper.find('[data-cy="sunburst-svg"]');
const text = (cy) => wrapper.find(`[data-cy="${cy}"]`).text();

test('renders one arc per node, the total, and leaves the dataset untouched', async () => {
    const dataset = createDataset();
    await mountChart({}, dataset);
    expect(ids()).toEqual(['b', 'a', 'a2', 'a1', 'a1x']);
    expect(wrapper.findAll('[data-cy="sunburst-arc"]')).toHaveLength(5);
    expect(text('sunburst-center-name')).toBe('Total');
    expect(text('sunburst-center-value')).toBe('100');
    expect(dataset).toEqual(createDataset());
});

test('descendants get lighter, and a custom color is inherited', async () => {
    const dataset = createDataset();
    dataset[0].color = '#000000';
    dataset[0].children[1].color = '#ff0000';
    await mountChart(layout({ arcs: { lightenRatio: 0.2 } }), dataset);
    const color = (id) => wrapper.vm.getData().find((a) => a.id === id).color;
    expect(color('a').slice(0, 7)).toBe('#000000');
    expect(color('a1').slice(0, 7)).toBe('#333333');
    expect(color('a1x').slice(0, 7)).toBe('#666666');
    expect(color('a2').slice(0, 7).toLowerCase()).toBe('#ff0000');
});

test('drills down, then up from the center and the breadcrumbs', async () => {
    await mountChart();
    await arcAt('a').trigger('click');
    expect(ids()).toEqual(['a2', 'a1', 'a1x']);
    expect(text('sunburst-center-name')).toBe('A');
    expect(wrapper.emitted('selectDatapoint')[0][0].id).toBe('a');

    await arcAt('a1').trigger('click');
    expect(ids()).toEqual(['a1x']);
    const crumbs = () => wrapper.findAll('.vue-ui-sunburst-crumb');
    expect(crumbs()).toHaveLength(3);

    await wrapper.find('[data-cy="sunburst-center"]').trigger('click');
    expect(ids()).toEqual(['a2', 'a1', 'a1x']);
    expect(wrapper.emitted('selectDatapoint').at(-1)[0].id).toBe('a');

    await crumbs()[0].trigger('click');
    expect(ids()).toHaveLength(5);
    expect(wrapper.emitted('selectDatapoint').at(-1)).toEqual([undefined]);
    expect(
        wrapper.find('.vue-ui-sunburst-breadcrumbs').element.style.visibility,
    ).toBe('hidden');

    const count = wrapper.emitted('selectDatapoint').length;
    await wrapper.find('[data-cy="sunburst-center"]').trigger('click');
    wrapper.vm.resetDrill();
    expect(wrapper.emitted('selectDatapoint')).toHaveLength(count);
});

test('reserves the height of the breadcrumbs until drilled', async () => {
    await mountChart({}, createDataset(), {
        'breadcrumb-label': ({ crumb }) => `[${crumb.label}]`,
    });
    const nav = () => wrapper.find('.vue-ui-sunburst-breadcrumbs');
    const { element } = nav();
    expect(element.style.visibility).toBe('hidden');
    expect(nav().attributes('aria-hidden')).toBe('true');
    expect(nav().text()).toContain('[A]');

    await arcAt('a').trigger('click');
    expect(nav().element).toBe(element);
    expect(element.style.visibility).toBe('visible');
    expect(nav().attributes('aria-hidden')).toBeUndefined();
    expect(wrapper.findAll('.vue-ui-sunburst-crumb')).toHaveLength(2);
});

test('reserves no breadcrumbs height when nothing can be drilled', async () => {
    await mountChart({}, [{ id: 'b', name: 'B', value: 70 }]);
    expect(wrapper.find('.vue-ui-sunburst-breadcrumbs').exists()).toBe(false);
});

test('a leaf emits without drilling', async () => {
    const datapointClick = vi.fn();
    await mountChart({ events: { datapointClick } });
    await arcAt('b').trigger('click');
    expect(ids()).toHaveLength(5);
    expect(wrapper.emitted('selectDatapoint')[0][0].id).toBe('b');
    expect(datapointClick.mock.calls[0][0]).toMatchObject({
        datapoint: { id: 'b' },
        seriesIndex: 0,
    });
});

test('maxDepth hides deep levels until drilled', async () => {
    await mountChart(layout({ maxDepth: 1 }));
    expect(ids()).toEqual(['b', 'a']);
    await arcAt('a').trigger('click');
    expect(ids()).toEqual(['a2', 'a1']);
});

test('series visibility updates the angles, and hiding the drilled one resets the drill', async () => {
    await mountChart();
    await arcAt('a').trigger('click');
    wrapper.vm.hideSeries('A');
    await nextTick();
    expect(ids()).toEqual(['b']);
    expect(wrapper.vm.getData()[0].totalProportion).toBeCloseTo(1);
    expect(wrapper.emitted('selectLegend')[0][0].map((n) => n.id)).toEqual([
        'b',
    ]);

    // The last visible series cannot be hidden, unknown names are ignored
    wrapper.vm.hideSeries('B');
    wrapper.vm.hideSeries('nope');
    await nextTick();
    expect(ids()).toEqual(['b']);

    wrapper.vm.showSeries('A');
    await nextTick();
    expect(ids()).toHaveLength(5);
});

test('legend items toggle their series', async () => {
    await mountChart();
    const item = () => wrapper.find('[data-cy="legend-item-0"]');
    expect(item().text()).toBe('B: 70 (70%)');
    await item().trigger('click');
    await nextTick();
    expect(ids()).not.toContain('b');
    expect(item().text()).toBe('B: 70 (- %)');
});

test('hovering highlights the lineage and fires the events', async () => {
    const datapointEnter = vi.fn();
    const datapointLeave = vi.fn();
    await mountChart({ events: { datapointEnter, datapointLeave } });
    await arcAt('a1x').trigger('mouseenter');
    const opacity = (id) => arcAt(id).element.style.opacity;
    expect(['a1x', 'a1', 'a'].map(opacity)).toEqual(['1', '1', '1']);
    expect(['a2', 'b'].map(opacity)).toEqual(['0.4', '0.4']);
    await arcAt('a1x').trigger('mouseleave');
    expect(opacity('b')).toBe('1');
    expect(datapointEnter).toHaveBeenCalledTimes(1);
    expect(datapointLeave).toHaveBeenCalledTimes(1);
});

test('custom tooltip formatter is used, and invalid output falls back', async () => {
    const customFormat = vi.fn(() => 'custom');
    await mountChart({ style: { chart: { tooltip: { customFormat } } } });
    const state = wrapper.vm.$.setupState;
    await arcAt('a').trigger('mouseenter');
    expect(customFormat).toHaveBeenCalledTimes(1);
    expect(state.tooltipContent).toBe('custom');
    customFormat.mockReturnValue(null);
    await arcAt('a').trigger('mouseenter');
    expect(state.tooltipContent).toContain('30');
    expect(state.tooltipContent).toContain('(30%)');
});

test('keyboard moves between siblings and levels, drills and clears', async () => {
    await mountChart();
    svg().element.focus();
    const state = wrapper.vm.$.setupState;
    const press = async (key) => {
        await svg().trigger('keydown', { key });
        return state.selectedId;
    };
    expect(await press('ArrowRight')).toBe('b');
    expect(await press('ArrowRight')).toBe('a');
    expect(await press('ArrowRight')).toBe('b');
    expect(await press('ArrowDown')).toBe('b');
    expect(await press('ArrowLeft')).toBe('a');
    expect(await press('ArrowDown')).toBe('a2');
    expect(await press('ArrowUp')).toBe('a');
    expect(state.isTooltip).toBe(true);
    expect(await press('Escape')).toBeNull();
    expect(state.isTooltip).toBe(false);
    await press('ArrowLeft');
    await press('ArrowRight');
    expect(await press('Enter')).toBeNull();
    expect(ids()).toEqual(['a2', 'a1', 'a1x']);
});

test('csv contains every node of the view, including empty ones', async () => {
    const dataset = [...createDataset(), { name: 'Empty', value: 0 }];
    await mountChart({}, dataset);
    const callback = vi.fn();
    wrapper.vm.generateCsv(callback);
    await nextTick();
    const rows = callback.mock.calls[0][0].split('\n').slice(2);
    expect(rows[0]).toBe('Series,Value,Percentage');
    expect(rows).toHaveLength(7);
    expect(rows.at(-1)).toBe('Empty,0,0');
});

test('dataset and config updates keep the drill when the node still exists', async () => {
    await mountChart();
    await arcAt('a').trigger('click');
    const dataset = createDataset();
    dataset[0].children[0].value = 5;
    await wrapper.setProps({ dataset });
    expect(ids()).toEqual(['a2', 'a1', 'a1x']);
    await wrapper.setProps({ config: layout({ sorted: false }) });
    expect(ids()).toEqual(['a1', 'a1x', 'a2']);
    await wrapper.setProps({ dataset: [{ name: 'New', value: 1 }] });
    await nextTick();
    expect(wrapper.vm.getData().map((a) => a.name)).toEqual(['New']);
});

test('hidden series stay hidden through a loading phase', async () => {
    await mountChart();
    wrapper.vm.hideSeries('B');
    await wrapper.setProps({ config: { loading: true } });
    await nextTick();
    expect(wrapper.vm.getData()[0].name).toBe('_');
    await wrapper.setProps({ config: { loading: false } });
    await nextTick();
    expect(ids()).not.toContain('b');
});

test('an empty dataset shows the skeleton', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    await mountChart({}, []);
    expect(wrapper.vm.getData()[0].name).toBe('_');
    expect(wrapper.findAll('[data-cy="sunburst-label"]')).toHaveLength(0);
});

test('center slot receives the drill state and actions', async () => {
    const center = vi.fn(() => null);
    await mountChart({}, createDataset(), { center });
    expect(center.mock.lastCall[0]).toMatchObject({
        name: 'Total',
        value: 100,
        isDrilled: false,
        datapoint: null,
    });
    await arcAt('a').trigger('click');
    expect(center.mock.lastCall[0]).toMatchObject({ name: 'A', value: 30 });
    center.mock.lastCall[0].drillUp();
    await nextTick();
    expect(ids()).toHaveLength(5);
});

test.each(['dark', 'zen', 'hack', 'concrete', 'celebration'])(
    'theme %s applies to the arcs and the center',
    async (theme) => {
        await mountChart({ theme });
        const { chart } = wrapper.vm.$.setupState.FINAL_CONFIG.style;
        expect(chart.layout.arcs.stroke).toBe(chart.backgroundColor);
        expect(chart.layout.center.value.color).toBe(chart.title.color);
    },
);

test('responsive mode observes the parent and cleans up', async () => {
    await mountChart({ responsive: true });
    expect(observers.length).toBeGreaterThan(0);
    wrapper.unmount();
    wrapper = null;
    expect(cancelAnimationFrame).toHaveBeenCalledWith(123);
    expect(observers.some((o) => o.disconnect.mock.calls.length > 0)).toBe(
        true,
    );
});

function stubFrames() {
    let callbacks = [];
    vi.stubGlobal(
        'requestAnimationFrame',
        vi.fn((callback) => callbacks.push(callback)),
    );
    return async (time) => {
        const pending = callbacks;
        callbacks = [];
        pending.forEach((callback) => callback(time));
        await nextTick();
    };
}
const animated = { transitions: { pauseOnLoad: false } };
const paths = () =>
    wrapper
        .findAll('[data-cy="sunburst-arc"]')
        .map((path) => path.attributes('d'));

test('arcs animate when hiding a series, while the data updates at once', async () => {
    const frame = stubFrames();
    await mountChart(animated);
    const initial = paths();
    wrapper.vm.hideSeries('A');
    await nextTick();
    expect(ids()).toEqual(['b']);
    expect(paths()).toEqual(initial);

    await frame(1000);
    await frame(1100);
    expect(paths()).toHaveLength(5);
    expect(paths()).not.toEqual(initial);

    await frame(1500);
    expect(paths()).toEqual([wrapper.vm.getData()[0].path]);
});

test('an interrupted animation continues from the arcs on screen', async () => {
    const frame = stubFrames();
    await mountChart(animated);
    const initial = paths();
    wrapper.vm.hideSeries('A');
    await frame(1000);
    await frame(1100);
    const interrupted = paths();
    wrapper.vm.showSeries('A');
    await nextTick();
    expect(paths()).toEqual(interrupted);
    await frame(2000);
    await frame(2500);
    expect(paths()).toEqual(initial);
});

test('arcs update at once without transitions or with reduced motion', async () => {
    stubFrames();
    await mountChart({ transitions: { enable: false } });
    wrapper.vm.hideSeries('A');
    await nextTick();
    expect(paths()).toHaveLength(1);
    wrapper.unmount();

    vi.stubGlobal('matchMedia', () => ({ matches: true }));
    await mountChart(animated);
    wrapper.vm.hideSeries('A');
    await nextTick();
    expect(paths()).toHaveLength(1);
});

test('another layout change ends the animation', async () => {
    stubFrames();
    await mountChart(animated);
    wrapper.vm.hideSeries('A');
    await nextTick();
    expect(paths()).toHaveLength(5);
    await wrapper.setProps({
        config: { ...animated, ...layout({ startAngle: 90 }) },
    });
    expect(paths()).toHaveLength(1);
});

test('drilling down and up animates between both views', async () => {
    const frame = stubFrames();
    await mountChart(animated);
    const initial = paths();
    await arcAt('a').trigger('click');
    expect(ids()).toEqual(['a2', 'a1', 'a1x']);
    expect(paths()).toEqual(initial);
    await frame(1000);
    await frame(1100);
    expect(paths()).toHaveLength(5);
    await frame(1500);
    const drilled = paths();
    expect(drilled).toEqual(wrapper.vm.getData().map((arc) => arc.path));

    await wrapper.find('[data-cy="sunburst-center"]').trigger('click');
    // Same view, the arcs coming back having no surface yet
    expect(paths()).toHaveLength(3);
    await frame(2000);
    await frame(2100);
    expect(paths()).toHaveLength(5);
    await frame(2500);
    expect(paths()).toEqual(initial);
});

test('hiding the drilled branch animates back to the whole dataset', async () => {
    const frame = stubFrames();
    await mountChart(animated);
    await arcAt('a').trigger('click');
    await frame(1000);
    await frame(1500);
    wrapper.vm.hideSeries('A');
    await nextTick();
    expect(paths()).toHaveLength(3);
    await frame(2000);
    await frame(2500);
    expect(paths()).toEqual([wrapper.vm.getData()[0].path]);
});

test('a resize does not interrupt the animation, a new dataset does', async () => {
    const frame = stubFrames();
    await mountChart(animated);
    await arcAt('a').trigger('click');
    await frame(1000);
    await frame(1100);
    const before = paths();
    wrapper.vm.$.setupState.chartDimensions = { width: 300, height: 300 };
    await nextTick();
    expect(paths()).toHaveLength(5);
    expect(paths()).not.toEqual(before);

    await wrapper.setProps({ dataset: createDataset() });
    expect(paths()).toHaveLength(3);
});

test('exports wait for the final layout, even right after a change', async () => {
    stubFrames();
    let seen;
    img.mockImplementation(async () => {
        seen = paths().length;
        return {};
    });
    await mountChart(animated);
    wrapper.vm.hideSeries('A');
    await wrapper.vm.getImage();
    expect(seen).toBe(1);
});

test('datapointLeave reports the datapoint and index of datapointEnter', async () => {
    const frame = stubFrames();
    const datapointEnter = vi.fn();
    const datapointLeave = vi.fn();
    await mountChart({
        ...animated,
        events: { datapointEnter, datapointLeave },
    });
    const hovered = arcAt('a');
    await hovered.trigger('mouseenter');
    await hovered.trigger('click');
    await frame(1000);
    await frame(1100);
    await hovered.trigger('mouseleave');
    expect(datapointLeave.mock.calls).toEqual(datapointEnter.mock.calls);
    expect(datapointLeave.mock.calls[0][0].seriesIndex).toBe(1);
});

test('datapointLeave is fired once when a click removes the hovered arc', async () => {
    const datapointEnter = vi.fn();
    const datapointLeave = vi.fn();
    await mountChart({
        transitions: { enable: false },
        events: { datapointEnter, datapointLeave },
    });
    const hovered = arcAt('a');
    await hovered.trigger('mouseenter');
    await hovered.trigger('click');
    expect(hovered.element.isConnected).toBe(false);
    expect(datapointLeave.mock.calls).toEqual(datapointEnter.mock.calls);
});

test('the keyboard leaves an arc before it enters the next one', async () => {
    const calls = [];
    const log =
        (type) =>
        ({ datapoint }) =>
            calls.push(`${type} ${datapoint.id}`);
    await mountChart({
        events: { datapointEnter: log('enter'), datapointLeave: log('leave') },
    });
    svg().element.focus();
    for (const key of ['ArrowRight', 'ArrowRight', 'Escape']) {
        await svg().trigger('keydown', { key });
    }
    expect(calls).toEqual(['enter b', 'leave b', 'enter a', 'leave a']);
});

test('the tooltip follows the dataset, and closes with its arc', async () => {
    const datapointEnter = vi.fn();
    const datapointLeave = vi.fn();
    await mountChart({ events: { datapointEnter, datapointLeave } });
    const state = wrapper.vm.$.setupState;
    await arcAt('b').trigger('mouseenter');
    expect(state.tooltipContent).toContain('70');

    const dataset = createDataset();
    dataset[1].value = 55;
    await wrapper.setProps({ dataset });
    expect(state.isTooltip).toBe(true);
    expect(state.tooltipContent).toContain('55');
    expect(state.tooltipContent).not.toContain('70');
    expect(datapointEnter).toHaveBeenCalledTimes(1);
    expect(datapointLeave).not.toHaveBeenCalled();

    await wrapper.setProps({ dataset: [createDataset()[0]] });
    expect(state.isTooltip).toBe(false);
    expect(datapointLeave).toHaveBeenCalledTimes(1);
});

test('the pdf callback waits for the final layout', async () => {
    stubFrames();
    let seen;
    img.mockImplementation(async () => {
        // As the real one does, before it captures
        await new Promise((resolve) => setTimeout(resolve, 50));
        seen = paths().length;
        return {};
    });
    const pdf = vi.fn();
    await mountChart({ ...animated, userOptions: { callbacks: { pdf } } });
    wrapper.vm.hideSeries('A');
    await nextTick();
    expect(paths().length).toBeGreaterThan(1);
    wrapper.findComponent(UserOptions).vm.$.setupState.generatePdf();
    await vi.waitFor(() => expect(pdf).toHaveBeenCalledTimes(1));
    expect(seen).toBe(1);
});

test('label formatters never receive an invalid index', async () => {
    const frame = stubFrames();
    const formatter = vi.fn(({ value }) => value);
    await mountChart({
        ...animated,
        ...layout({ labels: { showValue: true, formatter } }),
    });
    await arcAt('a').trigger('click');
    await frame(1000);
    await frame(1100);
    const indexes = formatter.mock.calls
        .map(([{ config }]) => config?.seriesIndex)
        .filter((index) => index !== undefined);
    expect(indexes.length).toBeGreaterThan(0);
    expect(Math.min(...indexes)).toBe(0);
});

test('the accessible table lists the arcs of the view', async () => {
    await mountChart({ a11y: { includeTable: true } });
    const { head, body } = wrapper.findComponent(A11yDataTable).props();
    expect(head).toEqual(['Series', 'Value', 'Percentage']);
    expect(body).toHaveLength(5);
});

test('resetDrill is available through the universal component', async () => {
    wrapper = mount(VueDataUi, {
        props: { component: 'VueUiSunburst', dataset: createDataset() },
        attachTo: document.body,
    });
    const count = () => wrapper.findAll('[data-cy="sunburst-arc"]').length;
    await vi.waitFor(() => expect(count()).toBe(5));
    await wrapper.findAll('[data-cy="sunburst-arc"]')[1].trigger('click');
    expect(count()).toBe(3);
    wrapper.vm.resetDrill();
    await nextTick();
    expect(count()).toBe(5);
});
