import { interpolateColorHex } from './lib';

const MIN_SIZE = 0.0001;

function pickBounds({ x0, y0, x1, y1 }) {
    return { x0, y0, x1, y1 };
}

// Move bounds as if the source box was stretched onto the target box
function projectBounds(bounds, source, target) {
    const project = (value, start, end) => {
        const size = Math.max(MIN_SIZE, source[end] - source[start]);
        const ratio = (target[end] - target[start]) / size;
        return target[start] + (value - source[start]) * ratio;
    };
    return {
        x0: project(bounds.x0, 'x0', 'x1'),
        y0: project(bounds.y0, 'y0', 'y1'),
        x1: project(bounds.x1, 'x0', 'x1'),
        y1: project(bounds.y1, 'y0', 'y1'),
    };
}

function getCenter({ x0, y0, x1, y1 }) {
    const x = (x0 + x1) / 2;
    const y = (y0 + y1) / 2;
    return { x0: x, y0: y, x1: x, y1: y };
}

// The outermost ancestor which is missing from the other side of the transition
function getMissingAncestor(rect, rectsById, otherIds) {
    let ancestor = rect;
    let parent = rectsById.get(rect.parentId);
    while (parent && !otherIds.has(parent.id)) {
        ancestor = parent;
        parent = rectsById.get(parent.parentId);
    }
    return ancestor;
}

/**
 * Prepare the move from one treemap layout to another.
 *
 * With an anchor (the drilled node), rects missing from one of the layouts
 * follow it, like a zoom. Otherwise they collapse to, or grow from, the center
 * of their branch.
 *
 * @param {object} options
 * @param {{rect: object, seriesIndex: number, fontSize?: number, label?: object}[]} options.from - Items on screen.
 * @param {{rect: object, seriesIndex: number, fontSize?: number, label?: object}[]} options.to - Final items.
 * @param {string|null} [options.anchorId=null] - Node present in both layouts.
 * @returns {object[]} Items with start and end states, leaving items first to be drawn under the others.
 */
export function createRectTransition({ from, to, anchorId = null }) {
    const fromById = new Map(from.map(({ rect }) => [rect.id, rect]));
    const toById = new Map(to.map(({ rect }) => [rect.id, rect]));
    const previousItems = new Map(from.map((item) => [item.rect.id, item]));
    const anchorFrom = fromById.get(anchorId);
    const anchorTo = toById.get(anchorId);
    const hasAnchor = Boolean(anchorFrom && anchorTo);

    function getOutsideBounds(rect, rectsById, otherIds, source, target) {
        if (hasAnchor) return projectBounds(rect, source, target);
        const branch = getMissingAncestor(rect, rectsById, otherIds);
        return projectBounds(rect, branch, getCenter(branch));
    }

    const leaving = from
        .filter(({ rect }) => !toById.has(rect.id))
        .map((item) => ({
            ...item,
            start: { ...pickBounds(item.rect), color: item.rect.color },
            end: {
                ...getOutsideBounds(
                    item.rect,
                    fromById,
                    toById,
                    anchorFrom,
                    anchorTo,
                ),
                color: item.rect.color,
            },
            startFontSize: item.fontSize,
            // The others move over a collapsing branch: its labels would show through
            startLabelOpacity: item.labelOpacity ?? 1,
            endLabelOpacity: hasAnchor ? 1 : 0,
        }));

    const staying = to.map((item) => {
        const previous = previousItems.get(item.rect.id);
        const bounds = previous
            ? pickBounds(previous.rect)
            : getOutsideBounds(
                  item.rect,
                  toById,
                  fromById,
                  anchorTo,
                  anchorFrom,
              );
        return {
            ...item,
            start: {
                ...bounds,
                color: previous?.rect.color ?? item.rect.color,
            },
            end: { ...pickBounds(item.rect), color: item.rect.color },
            startFontSize: previous?.fontSize ?? item.fontSize,
            startLabelOpacity: previous
                ? (previous.labelOpacity ?? 1)
                : hasAnchor
                  ? 1
                  : 0,
            endLabelOpacity: 1,
        };
    });

    return [...leaving, ...staying];
}

/**
 * @param {object[]} transition - From createRectTransition.
 * @param {number} progress - From 0 to 1.
 * @returns {object[]} Items to draw, usable as the start of another transition.
 */
export function interpolateRectTransition(transition, progress) {
    const mix = (a, b) => a + (b - a) * progress;
    return transition.map((item) => {
        const { rect, seriesIndex, label, fontSize, start, end } = item;
        // Gone before the rects cross, back once they are settled
        const labelProgress =
            item.endLabelOpacity < item.startLabelOpacity
                ? Math.min(1, progress * 4)
                : Math.max(0, progress * 2 - 1);
        return {
            seriesIndex,
            label,
            fontSize:
                fontSize === undefined
                    ? undefined
                    : mix(item.startFontSize ?? fontSize, fontSize),
            // An item taken from an interrupted transition has another fontSize
            labelFontSize: label?.lines[0]?.fontSize ?? fontSize,
            labelOpacity:
                item.startLabelOpacity +
                (item.endLabelOpacity - item.startLabelOpacity) * labelProgress,
            rect: {
                ...rect,
                x0: mix(start.x0, end.x0),
                y0: mix(start.y0, end.y0),
                x1: mix(start.x1, end.x1),
                y1: mix(start.y1, end.y1),
                color:
                    start.color === end.color || !start.color || !end.color
                        ? end.color
                        : interpolateColorHex(
                              start.color,
                              end.color,
                              0,
                              1,
                              progress,
                          ),
            },
        };
    });
}
