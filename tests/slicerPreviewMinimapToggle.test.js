import { mount } from '@vue/test-utils';
import { nextTick } from 'vue';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import SlicerPreview from '../src/atoms/SlicerPreview.vue';

let observers;

beforeEach(() => {
    observers = [];
    vi.stubGlobal(
        'ResizeObserver',
        class {
            constructor(callback) {
                this.callback = callback;
                this.target = null;
                observers.push(this);
            }
            observe(target) {
                this.target = target;
                this.callback([]);
            }
            unobserve() {}
            disconnect() {
                this.target = null;
            }
        },
    );
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue({
        x: 0,
        y: 0,
        top: 0,
        left: 0,
        right: 700,
        bottom: 92,
        width: 700,
        height: 92,
    });
});

afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
});

const minimaps = [
    { name: 'Series', type: 'line', series: [1, 5, 10], isVisible: true },
];

function mountSlicer(allMinimaps) {
    return mount(SlicerPreview, {
        props: {
            min: 0,
            max: 3,
            start: 0,
            end: 3,
            timeLabels: [],
            allMinimaps,
        },
    });
}

const viewBox = (wrapper) =>
    wrapper.find('[data-cy="slicer-minimap-svg"]').attributes('viewBox');

const activeObservers = () => observers.filter(({ target }) => target);

test('sizes a minimap that is present on mount', async () => {
    const wrapper = mountSlicer(minimaps);
    await nextTick();
    expect(viewBox(wrapper)).toBe('0 0 700 45');
    wrapper.unmount();
    expect(activeObservers()).toHaveLength(0);
});

test('sizes a minimap that is enabled after mount', async () => {
    const wrapper = mountSlicer([]);
    expect(activeObservers()).toHaveLength(0);

    await wrapper.setProps({ allMinimaps: minimaps });
    await nextTick();
    expect(viewBox(wrapper)).toBe('0 0 700 45');
    expect(activeObservers()).toHaveLength(1);

    await wrapper.setProps({ allMinimaps: [] });
    expect(activeObservers()).toHaveLength(0);

    await wrapper.setProps({ allMinimaps: minimaps });
    expect(activeObservers()).toHaveLength(1);

    wrapper.unmount();
    expect(activeObservers()).toHaveLength(0);
});
