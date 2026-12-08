import { computed, nextTick, useTemplateRef } from 'vue';
import { expect, waitFor } from 'storybook/test';
import VueUiStackbar from '../../src/components/vue-ui-stackbar.vue';
import { useTooltipPosition } from '../../src/useTooltipPosition';

// Issue #418: when a chart extends below the browser window, the tooltip must flip
// above the pointer instead of being clipped by the bottom of the window.
// Hover bars near the bottom edge of the window to check it manually.

const OFFSET_Y = 24;

// 7 series × 12 datapoints, as in the issue
const dataset = Array.from({ length: 7 }, (_, s) => ({
    name: `Series ${s + 1}`,
    series: Array.from({ length: 12 }, (_, i) => 10 + ((s * 7 + i * 13) % 25)),
}));

function buildConfig(position) {
    return {
        responsive: false,
        useCssAnimation: false,
        userOptions: { show: false },
        table: { show: false },
        style: {
            chart: {
                // Taller than the window, so the chart's bottom edge is below it
                height: Math.round(window.innerHeight + 400),
                width: 800,
                tooltip: {
                    smooth: false,
                    offsetY: OFFSET_Y,
                    ...(position ? { position } : {}),
                },
            },
        },
    };
}

function render(withComposable) {
    return () => ({
        components: { VueUiStackbar },
        setup() {
            const chartRef = useTemplateRef('chartRef');
            const position = withComposable
                ? useTooltipPosition(chartRef)
                : null;
            const config = computed(() => buildConfig(position?.value));
            return { dataset, config, position };
        },
        template: `
            <div>
                <p v-if="position" data-testid="position">useTooltipPosition: {{ position }}</p>
                <VueUiStackbar ref="chartRef" :dataset="dataset" :config="config" />
            </div>
        `,
    });
}

const frames = async (count = 3) => {
    await nextTick();
    for (let i = 0; i < count; i++) await new Promise(requestAnimationFrame);
};

// Events are dispatched directly so the page is never scrolled: the reproduction
// requires the page to stay at scroll position 0 with the chart overflowing below.
async function hover(canvasElement, trapIndex, clientY) {
    const trap = canvasElement.querySelectorAll('[data-cy="tooltip-trap"]')[
        trapIndex
    ];
    const rect = trap.getBoundingClientRect();
    const clientX = Math.round(rect.left + rect.width / 2);
    const move = () =>
        window.dispatchEvent(
            new MouseEvent('mousemove', { clientX, clientY, bubbles: true }),
        );
    move();
    trap.dispatchEvent(new MouseEvent('mouseenter', { clientX, clientY }));
    await waitFor(() =>
        expect(document.querySelector('[data-cy="tooltip"]')).toBeTruthy(),
    );
    // Move once the tooltip is shown, so it tracks the pointer from here
    await waitFor(async () => {
        move();
        await frames();
        const { left, width } = document
            .querySelector('[data-cy="tooltip"]')
            .getBoundingClientRect();
        expect(width).toBeGreaterThan(0);
        expect(left + width).toBeGreaterThan(0);
        expect(left).toBeLessThan(window.innerWidth);
        expect(
            document.querySelector('[data-cy="tooltip"]').style.transform,
        ).not.toBe('translate3d(0px, 24px, 0px)');
    });
    return { clientX, clientY };
}

async function tooltipRect() {
    let rect;
    await waitFor(() => {
        const element = document.querySelector('[data-cy="tooltip"]');
        expect(element).toBeTruthy();
        rect = element.getBoundingClientRect();
        expect(rect.height).toBeGreaterThan(0);
    });
    await frames();
    return document
        .querySelector('[data-cy="tooltip"]')
        .getBoundingClientRect();
}

async function assertViewportFlip(canvasElement) {
    await waitFor(() =>
        expect(
            canvasElement.querySelectorAll('[data-cy="tooltip-trap"]').length,
        ).toBe(12),
    );
    expect(
        canvasElement
            .querySelector('[data-cy="tooltip-trap"]')
            .closest('svg')
            .getBoundingClientRect().bottom,
    ).toBeGreaterThan(window.innerHeight);

    // Plenty of room below: the tooltip opens below the pointer (unchanged behaviour)
    const high = await hover(canvasElement, 2, 150);
    let rect = await tooltipRect();
    expect(Math.round(rect.top)).toBe(high.clientY + OFFSET_Y);

    // Near the bottom of the window: the tooltip flips above and stays visible
    const low = await hover(canvasElement, 9, window.innerHeight - 20);
    rect = await tooltipRect();
    // Guard: the scenario only makes sense if the tooltip fits above the pointer
    expect(low.clientY - OFFSET_Y - rect.height).toBeGreaterThanOrEqual(0);
    await waitFor(async () => {
        rect = await tooltipRect();
        expect(rect.bottom).toBeLessThanOrEqual(window.innerHeight);
        expect(Math.round(rect.bottom)).toBeLessThanOrEqual(
            low.clientY - OFFSET_Y + 1,
        );
    });
    return { high, low, rect };
}

export default {
    title: 'Internal/Tooltip/Viewport',
    parameters: { layout: 'fullscreen' },
};

export const ChartTallerThanWindow = {
    name: 'flips above when the chart overflows the window (#418)',
    render: render(false),
    play: async ({ canvasElement }) => {
        await assertViewportFlip(canvasElement);
    },
};

export const WithUseTooltipPosition = {
    name: 'flips above with useTooltipPosition (horizontal side preserved)',
    render: render(true),
    play: async ({ canvasElement }) => {
        const { low, rect } = await assertViewportFlip(canvasElement);
        // Trap 9 is on the right half of the chart: the composable returns 'left',
        // so the tooltip stays on the left side of the pointer.
        await waitFor(() =>
            expect(
                canvasElement.querySelector('[data-testid="position"]'),
            ).toHaveTextContent('useTooltipPosition: left'),
        );
        expect(Math.round(rect.right)).toBeLessThanOrEqual(low.clientX + 1);
    },
};
