const LINE_HEIGHT = 1.3;
// Ratios between the widest and the narrowest gap, in ticks.
const IMPERCEPTIBLE_GAP_RATIO = 1.1;
const ACCEPTABLE_GAP_RATIO = 1.25;

/** `showOnlyFirstAndLast` is an explicit selection and takes precedence. */
export function shouldAvoidTimeLabelOverlap(cfg) {
    return !!cfg?.avoidOverlap?.enable && !cfg.showOnlyFirstAndLast;
}

function hasText(text) {
    return text !== null && text !== undefined && text !== '';
}

function getLines(text) {
    return String(text).split('\n');
}

/** Smallest distance between the anchors of two neighbouring labels. */
function createSpacing({ texts, fontSize, rotation, isVertical, measureText }) {
    const widths = new Map();
    const radians = (rotation * Math.PI) / 180;
    const cos = Math.abs(Math.cos(radians));
    const sin = Math.abs(Math.sin(radians));

    const heightOf = (index) =>
        getLines(texts[index]).length * fontSize * LINE_HEIGHT;

    function widthOf(index) {
        const text = texts[index];
        if (!widths.has(text)) {
            widths.set(text, Math.max(...getLines(text).map(measureText)));
        }
        return widths.get(text);
    }

    return (a, b) => {
        const height = (heightOf(a) + heightOf(b)) / 2;
        if (isVertical) return height;
        // Horizontal labels are centered on their tick.
        if (!rotation) return (widthOf(a) + widthOf(b)) / 2;
        // Rotated labels are parallel, and hang from their end or their start.
        const width = rotation > 0 ? widthOf(a) : widthOf(b);
        const projection = width * cos + height * sin;
        return sin ? Math.min(projection, height / sin) : projection;
    };
}

function pickEvenly(candidates, count) {
    if (count <= 1) return candidates.slice(0, 1);
    const last = candidates.length - 1;
    return Array.from(
        { length: count },
        (_, i) => candidates[Math.round((i * last) / (count - 1))],
    );
}

/** Lower is more regular. Equal ranks are settled by density. */
function getIrregularity(count, candidateCount) {
    const step = (candidateCount - 1) / (count - 1);
    const ratio = Math.ceil(step) / Math.floor(step);
    if (ratio <= IMPERCEPTIBLE_GAP_RATIO) return 0;
    if (ratio <= ACCEPTABLE_GAP_RATIO) return 1;
    return ratio;
}

/**
 * Selects evenly spaced time labels which do not overlap.
 *
 * The result has the same length and order as `labels`. Hidden labels get an
 * empty text, so that indices keep matching the datapoints.
 *
 * @param {object} params
 * @param {Array<{ text: string }>} params.labels - Labels selected by the modulo.
 * @param {string[]} params.texts - Text of every visible tick.
 * @param {(index: number) => number} params.getPosition - Tick coordinate along the axis.
 * @param {(line: string) => number} params.measureText - Width of a single line of text.
 * @param {number} params.fontSize
 * @param {number} [params.rotation=0] - In degrees.
 * @param {number} [params.minGap=0] - Minimum free space between two labels.
 * @param {boolean} [params.keepEnds=false] - Pin the first and last ticks.
 * @param {boolean} [params.isVertical=false] - Labels are stacked along a vertical axis.
 */
export function distributeTimeLabels({
    labels,
    texts,
    getPosition,
    measureText,
    fontSize,
    rotation = 0,
    minGap = 0,
    keepEnds = false,
    isVertical = false,
}) {
    const displayed = [];
    labels.forEach((label, i) => {
        if (hasText(label?.text)) displayed.push(i);
    });

    const spacing = createSpacing({
        texts,
        fontSize,
        rotation: Number(rotation) || 0,
        isVertical,
        measureText,
    });
    const gap = Math.max(0, Number(minGap) || 0);

    function fits(indices) {
        for (let i = 1; i < indices.length; i += 1) {
            const a = indices[i - 1];
            const b = indices[i];
            const distance = Math.abs(getPosition(b) - getPosition(a));
            // Tolerate floating point noise.
            if (distance + 1e-6 < spacing(a, b) + gap) return false;
        }
        return true;
    }

    function show(indices) {
        const kept = new Set(indices);
        return labels.map((label, i) => ({
            ...label,
            text: kept.has(i) ? texts[i] : '',
        }));
    }

    const showsEveryTick =
        displayed.length === texts.filter((text) => hasText(text)).length;
    if (showsEveryTick && fits(displayed)) return show(displayed);

    // Identical adjacent texts are represented by their first tick.
    const groupStarts = [];
    texts.forEach((text, i) => {
        if (hasText(text) && text !== texts[i - 1]) groupStarts.push(i);
    });

    if (!keepEnds) {
        // Free ends allow a constant step.
        const source = showsEveryTick ? groupStarts : displayed;
        for (let step = 1; step < source.length; step += 1) {
            const indices = source.filter((_, i) => i % step === 0);
            if (fits(indices)) return show(indices);
        }
        return show(source.slice(0, 1));
    }

    const lastIndex = texts.length - 1;
    const candidates = groupStarts;
    if (candidates.length > 1 && hasText(texts[lastIndex])) {
        // The pinned last tick replaces the start of its own group.
        candidates[candidates.length - 1] = lastIndex;
    }

    if (candidates.length < 2) return show(candidates);

    const span = Math.abs(
        getPosition(candidates.at(-1)) - getPosition(candidates[0]),
    );
    const smallestSpacing = candidates
        .slice(1)
        .reduce(
            (min, index, i) => Math.min(min, spacing(candidates[i], index)),
            Infinity,
        );
    // Neighbours change with the count: halve the bound to stay permissive.
    const capacity =
        Math.floor(span / Math.max(1, smallestSpacing / 2 + gap)) + 1;
    // Pinned ends are part of the density, even when the modulo skips them.
    const density = new Set([...displayed, candidates[0], candidates.at(-1)])
        .size;
    const maxCount = Math.min(
        candidates.length,
        density,
        Math.max(2, capacity),
    );

    let best = null;
    let bestIrregularity = Infinity;
    let minCount = 2;
    for (let count = maxCount; count >= minCount; count -= 1) {
        const irregularity = getIrregularity(count, candidates.length);
        if (irregularity >= bestIrregularity) continue;
        const indices = pickEvenly(candidates, count);
        if (!fits(indices)) continue;
        // Do not sacrifice more than half of the labels for regularity.
        if (!best) minCount = Math.max(2, Math.ceil(count / 2));
        best = indices;
        bestIrregularity = irregularity;
        if (!irregularity) break;
    }

    return show(best ?? candidates.slice(0, 1));
}
