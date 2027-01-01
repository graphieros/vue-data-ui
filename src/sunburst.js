const TAU = Math.PI * 2;
const EPSILON = 1e-9;

function toPositiveNumber(value) {
    const number = Number(value);
    return Number.isFinite(number) && number > 0 ? number : 0;
}

function sumValues(nodes) {
    return nodes.reduce((sum, node) => sum + node.value, 0);
}

/**
 * Clone a sunburst dataset, give each node a stable id and resolve its value.
 * A node without a value takes the sum of its children. Negative and non-finite
 * values count as 0. Generated ids derive from the path of names, so they
 * survive dataset updates. The input is never mutated.
 *
 * @param {object[]} tree - Dataset items.
 * @returns {object[]} Resolved nodes with id, parentId, rootId, depth, value and children.
 */
export function resolveValues(tree) {
    const usedIds = new Set();

    function createId(node, parentId) {
        const base =
            node.id !== undefined && node.id !== null && node.id !== ''
                ? String(node.id)
                : `${parentId ?? ''}/${node.name ?? ''}`;
        let id = base;
        let suffix = 1;
        while (usedIds.has(id)) {
            suffix += 1;
            id = `${base}#${suffix}`;
        }
        usedIds.add(id);
        return id;
    }

    function visit(nodes, parentId, rootId, depth) {
        return (Array.isArray(nodes) ? nodes : [])
            .filter((node) => node && typeof node === 'object')
            .map((node) => {
                const id = createId(node, parentId);
                const nodeRootId = rootId ?? id;
                const children = visit(
                    node.children,
                    id,
                    nodeRootId,
                    depth + 1,
                );
                const hasValue = ![undefined, null, ''].includes(node.value);
                return {
                    ...node,
                    id,
                    parentId,
                    rootId: nodeRootId,
                    depth,
                    value: hasValue
                        ? toPositiveNumber(node.value)
                        : sumValues(children),
                    children,
                };
            });
    }

    return visit(tree, null, null, 0);
}

function getTreeDepth(nodes, limit) {
    if (!nodes.length || limit <= 0) return 0;
    return (
        1 +
        nodes.reduce(
            (max, node) =>
                Math.max(max, getTreeDepth(node.children, limit - 1)),
            0,
        )
    );
}

/**
 * Lay resolved nodes out as concentric arcs, parents before their children.
 * Angles are in radians, clockwise, 0 being 12 o'clock.
 *
 * @param {object[]} nodes - Nodes of the first ring, from resolveValues.
 * @param {object} options
 * @param {number} options.outerRadius - Radius of the outermost ring.
 * @param {number} [options.innerRadius=0] - Radius of the center hole.
 * @param {number|null} [options.total=null] - Value of the full circle; never less than the sum of nodes.
 * @param {number} [options.maxDepth=0] - Number of rings, 0 for all.
 * @param {number} [options.startAngle=0] - Rotation in degrees.
 * @param {boolean} [options.sorted=true] - Sort siblings by descending value.
 * @param {string[]} [options.hiddenIds=[]] - First ring nodes to keep, collapsed, at the position they would have.
 * @returns {object[]} Flat arcs. Nodes worth 0 are kept with an empty span.
 */
export function layoutSunburst(
    nodes,
    {
        outerRadius,
        innerRadius = 0,
        total = null,
        maxDepth = 0,
        startAngle = 0,
        sorted = true,
        hiddenIds = [],
    },
) {
    const limit = maxDepth > 0 ? Math.max(1, Math.floor(maxDepth)) : Infinity;
    const hidden = new Set(hiddenIds);
    const ringCount = getTreeDepth(nodes, limit);
    if (!ringCount) return [];

    const ringSize = Math.max(0, outerRadius - innerRadius) / ringCount;
    const arcs = [];

    function visit(siblings, start, span, parentValue, ring) {
        const ordered = sorted
            ? [...siblings].sort((a, b) => b.value - a.value)
            : siblings;
        // Children exceeding their parent are normalized to fit inside it.
        const reference = Math.max(
            parentValue ?? 0,
            sumValues(siblings.filter((node) => !hidden.has(node.id))),
        );
        let cursor = start;

        for (const node of ordered) {
            const proportion =
                reference > 0 && !hidden.has(node.id)
                    ? node.value / reference
                    : 0;
            const nodeSpan = span * proportion;
            const hasChildren = node.children.length > 0;
            arcs.push({
                ...node,
                ring,
                a0: cursor,
                a1: cursor + nodeSpan,
                r0: innerRadius + ringSize * ring,
                r1: innerRadius + ringSize * (ring + 1),
                proportion,
                totalProportion: nodeSpan / TAU,
                hasChildren,
            });
            if (hasChildren && ring + 1 < ringCount) {
                visit(node.children, cursor, nodeSpan, node.value, ring + 1);
            }
            cursor += nodeSpan;
        }
    }

    const rotation = Number.isFinite(Number(startAngle))
        ? (Number(startAngle) * Math.PI) / 180
        : 0;
    visit(nodes, rotation, TAU, total, 0);
    return arcs;
}

function round(value) {
    return Math.round(value * 10000) / 10000;
}

function point(radius, angle, cx, cy) {
    return `${round(cx + radius * Math.sin(angle))} ${round(cy - radius * Math.cos(angle))}`;
}

/**
 * Lay out every node of the tree as seen from a drilled node, with radii from
 * 0 (center hole) to 1 (outer edge). Nodes out of view have no surface, but
 * keep a position from which they can grow: before or after the drilled node,
 * inside the hole, or on the outer edge.
 *
 * @param {object[]} tree - Whole tree, from resolveValues.
 * @param {object} options - Options of layoutSunburst, and:
 * @param {string|null} [options.drilledId=null] - Drilled node, null for the whole tree.
 * @returns {object[]} Flat arcs; those with a surface match layoutSunburst.
 */
export function layoutView(
    tree,
    { drilledId = null, maxDepth = 0, hiddenIds = [], startAngle, sorted },
) {
    const arcs = layoutSunburst(tree, {
        outerRadius: 1,
        startAngle,
        sorted,
        hiddenIds,
    });
    const drilled = arcs.find((arc) => arc.id === drilledId);
    const start = arcs[0]?.a0 ?? 0;
    const firstRing = drilled ? drilled.ring + 1 : 0;
    const visible = drilled
        ? drilled.children
        : tree.filter((node) => !hiddenIds.includes(node.id));
    const limit = maxDepth > 0 ? Math.max(1, Math.floor(maxDepth)) : Infinity;
    // Without any visible node, the hidden ones define the rings they collapse in
    const ringCount =
        getTreeDepth(visible, limit) || getTreeDepth(tree, limit) || 1;

    function getAngle(angle) {
        if (!drilled) return angle;
        const span = drilled.a1 - drilled.a0;
        const position = span > 0 ? (angle - drilled.a0) / span : 0;
        return start + Math.min(1, Math.max(0, position)) * TAU;
    }

    function getRadius(ring) {
        return Math.min(ringCount, Math.max(0, ring)) / ringCount;
    }

    return arcs.map((arc) => {
        const ring = arc.ring - firstRing;
        const a0 = getAngle(arc.a0);
        const a1 = getAngle(arc.a1);
        return {
            ...arc,
            ring,
            a0,
            a1,
            r0: getRadius(ring),
            r1: getRadius(ring + 1),
            totalProportion: (a1 - a0) / TAU,
        };
    });
}

/**
 * Geometry of the arcs between two layouts of the same nodes.
 *
 * @param {object[]} from - Starting arcs, matched by id.
 * @param {object[]} to - Final arcs, defining the result and its order.
 * @param {number} progress - From 0 to 1.
 * @returns {object[]} Arcs with interpolated angles and radii.
 */
export function interpolateArcs(from, to, progress) {
    const starts = new Map(from.map((arc) => [arc.id, arc]));
    return to.map((arc) => {
        const start = starts.get(arc.id);
        if (!start) return arc;
        const mix = (key) => start[key] + (arc[key] - start[key]) * progress;
        return {
            ...arc,
            a0: mix('a0'),
            a1: mix('a1'),
            r0: mix('r0'),
            r1: mix('r1'),
            totalProportion: mix('totalProportion'),
        };
    });
}

/**
 * SVG path of an arc. A full circle is drawn with half arcs, because a single
 * SVG arc cannot start and end at the same point; fill it with evenodd.
 *
 * @param {{a0: number, a1: number, r0: number, r1: number}} arc
 * @param {number} [cx=0]
 * @param {number} [cy=0]
 * @returns {string} Path data, empty when the arc has no surface.
 */
export function arcPath({ a0, a1, r0, r1 }, cx = 0, cy = 0) {
    const span = a1 - a0;
    if (!(span > EPSILON) || !(r1 > r0)) return '';

    const outer = round(r1);
    const inner = round(r0);

    if (span >= TAU - 1e-6) {
        const ring = (radius, size) =>
            `M ${point(radius, a0, cx, cy)} A ${size} ${size} 0 1 1 ${point(radius, a0 + Math.PI, cx, cy)} A ${size} ${size} 0 1 1 ${point(radius, a0, cx, cy)} Z`;
        return inner > 0
            ? `${ring(r1, outer)} ${ring(r0, inner)}`
            : ring(r1, outer);
    }

    const large = span > Math.PI ? 1 : 0;
    const outerArc = `M ${point(r1, a0, cx, cy)} A ${outer} ${outer} 0 ${large} 1 ${point(r1, a1, cx, cy)}`;
    return inner > 0
        ? `${outerArc} L ${point(r0, a1, cx, cy)} A ${inner} ${inner} 0 ${large} 0 ${point(r0, a0, cx, cy)} Z`
        : `${outerArc} L ${round(cx)} ${round(cy)} Z`;
}

/**
 * Point halfway through the span and the thickness of an arc.
 *
 * @returns {{x: number, y: number, angle: number, radius: number}}
 */
export function arcCentroid({ a0, a1, r0, r1 }, cx = 0, cy = 0) {
    const angle = (a0 + a1) / 2;
    const radius = (r0 + r1) / 2;
    return {
        x: cx + radius * Math.sin(angle),
        y: cy - radius * Math.cos(angle),
        angle,
        radius,
    };
}

// Whether a box centered on the arc fits, given its size along and across the radius.
function boxFits({ a0, a1, r0, r1 }, radius, radial, across) {
    const near = radius - radial / 2;
    if (near < r0 || near <= 0) return false;
    if (Math.hypot(radius + radial / 2, across / 2) > r1) return false;
    const halfSpan = (a1 - a0) / 2;
    return Math.atan2(across / 2, near) <= halfSpan;
}

function uprightRotation(degrees) {
    const normalized = ((degrees % 360) + 360) % 360;
    return normalized > 90 && normalized < 270
        ? (normalized + 180) % 360
        : normalized;
}

/**
 * Find how a line of text fits inside an arc, tangentially first, then radially.
 *
 * @param {object} arc - Arc from layoutSunburst.
 * @param {number} textWidth - Width of the text at fontSize.
 * @param {number} fontSize
 * @param {number} [cx=0]
 * @param {number} [cy=0]
 * @returns {{x: number, y: number, rotation: number, orientation: 'tangential'|'radial'}|null}
 */
export function labelPlacement(arc, textWidth, fontSize, cx = 0, cy = 0) {
    const { x, y, angle, radius } = arcCentroid(arc, cx, cy);
    const padding = fontSize * 0.3;
    const width = textWidth + padding * 2;
    const height = fontSize + padding;
    // Rounding avoids flipping on floating point noise at exactly 90 or 270 degrees.
    const degrees = round((angle * 180) / Math.PI);

    if (boxFits(arc, radius, height, width)) {
        return {
            x,
            y,
            rotation: uprightRotation(degrees),
            orientation: 'tangential',
        };
    }
    if (boxFits(arc, radius, width, height)) {
        return {
            x,
            y,
            rotation: uprightRotation(degrees - 90),
            orientation: 'radial',
        };
    }
    return null;
}
