import { ref } from 'vue';

/**
 * Positions a tooltip relative to pointer coordinates, shifting it at chart edges.
 * @param {object} options - Measured elements and pointer position.
 * @param {HTMLElement | null} options.tooltip - Tooltip element to measure.
 * @param {Element | null} options.chart - Chart bounding the placement.
 * @param {{x: number, y: number}} options.clientPosition - Viewport pointer coordinates.
 * @param {'center' | 'left' | 'right'} [options.positionPreference='center'] - Preferred horizontal placement.
 * @param {number} [options.defaultOffsetY=24] - Vertical gap in CSS pixels. A negative value with a 'left' or 'right' position keeps the tooltip beside the pointer: it is then clamped inside the chart bottom and viewport instead of flipped.
 * @param {number} [options.defaultOffsetX=0] - Horizontal gap in CSS pixels.
 * @param {boolean} [options.blockShiftY=false] - Prevent flipping above the pointer (and clamping).
 * @param {{top: number, bottom: number} | null} [options.viewport=null] - Visible area in the same coordinate space; when provided, the tooltip also flips above the pointer if it would overflow the viewport bottom and fits above.
 * @returns {{top: number, left: number}} Viewport coordinates in CSS pixels.
 */
export function calcTooltipPosition({
    tooltip,
    chart,
    clientPosition,
    positionPreference = 'center',
    defaultOffsetY = 24,
    defaultOffsetX = 0,
    blockShiftY = false,
    viewport = null,
}) {
    const offsetX = ref(defaultOffsetX);
    const offsetY = ref(defaultOffsetY);

    if (tooltip && chart) {
        const { width, height } = tooltip.getBoundingClientRect();
        const { right, left, bottom } = chart.getBoundingClientRect();

        if (positionPreference === 'center') {
            if (clientPosition.x + width / 2 > right) {
                offsetX.value = -width + (right - clientPosition.x);
            } else if (clientPosition.x - width / 2 < left) {
                offsetX.value = -width + (width - (clientPosition.x - left));
            } else {
                offsetX.value = -width / 2;
            }
        }

        if (positionPreference === 'right') {
            if (clientPosition.x + width + defaultOffsetX > right) {
                offsetX.value = -width + (right - clientPosition.x);
            } else {
                offsetX.value = defaultOffsetX;
            }
        }

        if (positionPreference === 'left') {
            if (clientPosition.x - width - defaultOffsetX < left) {
                offsetX.value = left - clientPosition.x;
            } else {
                offsetX.value = -width - defaultOffsetX;
            }
        }

        if (
            !blockShiftY &&
            defaultOffsetY < 0 &&
            positionPreference !== 'center'
        ) {
            // A negative offset on a side position places the tooltip beside the pointer:
            // flipping would push it down, so it is kept inside the chart bottom and the viewport instead
            let top = clientPosition.y + defaultOffsetY;
            top = Math.min(top, bottom - height);
            if (viewport) {
                top = Math.max(
                    viewport.top,
                    Math.min(top, viewport.bottom - height),
                );
            }
            offsetY.value = top - clientPosition.y;
        } else {
            // The gap must stay above the pointer when flipped, even for a negative offset
            const flipGap = Math.abs(defaultOffsetY);
            if (clientPosition.y + height > bottom && !blockShiftY) {
                offsetY.value = -height - flipGap;
            } else if (
                viewport &&
                !blockShiftY &&
                clientPosition.y + defaultOffsetY + height > viewport.bottom &&
                clientPosition.y - flipGap - height >= viewport.top
            ) {
                // The chart may extend beyond the viewport: flip above when the tooltip would be clipped below and fits above
                offsetY.value = -height - flipGap;
            }
        }
    }

    return {
        top: clientPosition.y + offsetY.value,
        left: clientPosition.x + offsetX.value,
    };
}
