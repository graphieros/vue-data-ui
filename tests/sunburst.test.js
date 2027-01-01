import { describe, expect, test } from 'vitest';
import {
    arcCentroid,
    arcPath,
    interpolateArcs,
    labelPlacement,
    layoutSunburst,
    layoutView,
    resolveValues,
} from '../src/sunburst';

const TAU = Math.PI * 2;
const layout = (dataset, options = {}) =>
    layoutSunburst(resolveValues(dataset), {
        innerRadius: 20,
        outerRadius: 100,
        ...options,
    });
const byName = (arcs, name) => arcs.find((arc) => arc.name === name);
const span = (arc) => arc.a1 - arc.a0;

const dataset = [
    {
        name: 'A',
        children: [
            { name: 'A1', value: 10 },
            { name: 'A2', children: [{ name: 'A2a', value: 20 }] },
        ],
    },
    { name: 'B', value: 70 },
];

describe('resolveValues', () => {
    test('sums the children of nodes without a value and links the hierarchy', () => {
        const [a] = resolveValues(dataset);
        expect(a.value).toBe(30);
        expect(a.children[1].value).toBe(20);
        expect(a).toMatchObject({ depth: 0, parentId: null, rootId: a.id });
        expect(a.children[1].children[0]).toMatchObject({
            depth: 2,
            parentId: a.children[1].id,
            rootId: a.id,
        });
    });

    test('does not mutate the input and keeps custom properties', () => {
        const input = [{ name: 'A', custom: 1, children: [{ name: 'A1' }] }];
        const copy = structuredClone(input);
        expect(resolveValues(input)[0].custom).toBe(1);
        expect(input).toEqual(copy);
    });

    test.each([-5, NaN, Infinity, 'abc'])('counts %s as 0', (value) => {
        expect(resolveValues([{ name: 'A', value }])[0].value).toBe(0);
    });

    test('ids are unique, and stable when the order or values change', () => {
        const nodes = resolveValues([
            { name: 'A', value: 1 },
            { name: 'A', value: 2 },
            { name: 'B', value: 3 },
            { id: 'x', name: 'C', value: 3 },
            { id: 'x', name: 'D', value: 3 },
        ]);
        expect(new Set(nodes.map((n) => n.id)).size).toBe(5);
        const [b] = resolveValues([{ name: 'B', value: 99 }]);
        expect(b.id).toBe(nodes[2].id);
    });

    test.each([null, undefined, []])('accepts %s', (tree) => {
        expect(resolveValues(tree)).toEqual([]);
    });
});

describe('layoutSunburst', () => {
    test('fills the circle and keeps children inside their parent', () => {
        const arcs = layout(dataset);
        const roots = arcs.filter((arc) => arc.ring === 0);
        expect(roots.reduce((sum, arc) => sum + span(arc), 0)).toBeCloseTo(TAU);
        for (const arc of arcs.filter((a) => a.parentId)) {
            const parent = arcs.find((a) => a.id === arc.parentId);
            expect(arc.a0).toBeGreaterThanOrEqual(parent.a0 - 1e-9);
            expect(arc.a1).toBeLessThanOrEqual(parent.a1 + 1e-9);
            expect(arc.r0).toBeCloseTo(parent.r1);
        }
    });

    test('rings share the thickness between both radii', () => {
        const arcs = layout(dataset);
        expect(byName(arcs, 'A').r0).toBe(20);
        expect(byName(arcs, 'A2a').r1).toBeCloseTo(100);
    });

    test('leaves the unexplained part of a parent empty', () => {
        const arcs = layout([
            { name: 'A', value: 100, children: [{ name: 'A1', value: 25 }] },
        ]);
        expect(span(byName(arcs, 'A1'))).toBeCloseTo(TAU / 4);
    });

    test('normalizes children exceeding their parent', () => {
        const arcs = layout([
            {
                name: 'A',
                value: 10,
                children: [
                    { name: 'A1', value: 30 },
                    { name: 'A2', value: 10 },
                ],
            },
            { name: 'B', value: 10 },
        ]);
        expect(byName(arcs, 'A2').a1).toBeCloseTo(byName(arcs, 'A').a1);
        expect(byName(arcs, 'A1').proportion).toBe(0.75);
        expect(byName(arcs, 'A1').totalProportion).toBeCloseTo(0.375);
    });

    test('total leaves room when the first ring does not fill the circle', () => {
        const [arc] = layout([{ name: 'A', value: 50 }], { total: 100 });
        expect(span(arc)).toBeCloseTo(Math.PI);
    });

    test('maxDepth limits the rings and flags hidden children', () => {
        const arcs = layout(dataset, { maxDepth: 2 });
        expect(byName(arcs, 'A2a')).toBeUndefined();
        expect(byName(arcs, 'A2')).toMatchObject({ hasChildren: true });
        expect(byName(arcs, 'A2').r1).toBeCloseTo(100);
    });

    test('startAngle rotates and sorted orders siblings', () => {
        expect(layout(dataset, { startAngle: 90 })[0]).toMatchObject({
            name: 'B',
            a0: Math.PI / 2,
        });
        expect(layout(dataset, { sorted: false })[0].name).toBe('A');
    });

    test('zero totals keep the nodes with an empty span', () => {
        const arcs = layout([
            { name: 'A', value: 0, children: [{ name: 'A1', value: 0 }] },
        ]);
        expect(arcs).toHaveLength(2);
        expect(arcs.every((arc) => span(arc) === 0 && !arcPath(arc))).toBe(
            true,
        );
    });

    test('returns nothing without nodes', () => {
        expect(layout([])).toEqual([]);
    });
});

describe('layoutView', () => {
    const nodes = resolveValues(dataset);
    const [a, b] = nodes;
    const all = layoutView(nodes, {});
    const withoutA = layoutView(nodes, { hiddenIds: [a.id] });
    const drilled = layoutView(nodes, { drilledId: a.id });
    const surface = (arc) => span(arc) > 1e-9 && arc.r1 - arc.r0 > 1e-9;

    function expectSameArcs(view, arcs) {
        const seen = view.filter(surface);
        expect(seen.map((arc) => arc.id)).toEqual(arcs.map((arc) => arc.id));
        seen.forEach((arc, i) => {
            for (const key of ['a0', 'a1', 'r0', 'r1', 'totalProportion']) {
                expect(arc[key]).toBeCloseTo(arcs[i][key]);
            }
        });
    }

    test.each([
        [{}],
        [{ maxDepth: 1 }],
        [{ maxDepth: 2, startAngle: 40 }],
        [{ sorted: false }],
    ])('what is in view matches the displayed layout with %o', (options) => {
        const whole = { ...options, outerRadius: 1 };
        expectSameArcs(
            layoutView(nodes, options),
            layoutSunburst(nodes, whole),
        );
        expectSameArcs(
            layoutView(nodes, { ...options, hiddenIds: [a.id] }),
            layoutSunburst([b], whole),
        );
        expectSameArcs(
            layoutView(nodes, { ...options, drilledId: a.id }),
            layoutSunburst(a.children, { ...whole, total: a.value }),
        );
    });

    test('always contains every node, within the radii', () => {
        for (const view of [all, withoutA, drilled]) {
            expect(view).toHaveLength(5);
            expect(view.every((arc) => arc.r0 >= 0 && arc.r1 <= 1)).toBe(true);
        }
    });

    test('a drilled node collapses in the hole, its siblings on its sides', () => {
        expect(byName(drilled, 'A')).toMatchObject({ r0: 0, r1: 0 });
        expect(span(byName(drilled, 'B'))).toBe(0);
        // B comes first, being the largest
        expect(byName(drilled, 'B').a1).toBe(0);
    });

    test('everything can be hidden', () => {
        const view = layoutView(nodes, { hiddenIds: [a.id, b.id] });
        expect(view.some(surface)).toBe(false);
        expect(layoutView([], {})).toEqual([]);
    });

    test('siblings stay adjacent between two views', () => {
        for (const to of [withoutA, drilled]) {
            for (const progress of [0, 0.3, 0.8, 1]) {
                const arcs = interpolateArcs(all, to, progress);
                const [first, second] = [byName(arcs, 'B'), byName(arcs, 'A')];
                expect(first.a0).toBeCloseTo(0);
                expect(first.a1).toBeCloseTo(second.a0);
                expect(second.a1).toBeCloseTo(TAU);
            }
        }
    });
});

describe('arcPath', () => {
    test('a single node is drawn as a closed ring', () => {
        const [arc] = layout([{ name: 'A', value: 5 }]);
        const path = arcPath(arc, 100, 100);
        // Two half arcs for each edge
        expect(path.match(/A /g)).toHaveLength(4);
        expect(path.match(/Z/g)).toHaveLength(2);
    });

    test('uses the large arc flag beyond half a circle', () => {
        const arc = { a0: 0, a1: Math.PI * 1.5, r0: 10, r1: 20 };
        expect(arcPath(arc)).toBe(
            'M 0 -20 A 20 20 0 1 1 -20 0 L -10 0 A 10 10 0 1 0 0 -10 Z',
        );
        expect(arcPath({ ...arc, a1: 1 })).toContain('A 20 20 0 0 1');
    });

    test('closes on the center without an inner radius', () => {
        expect(arcPath({ a0: 0, a1: 1, r0: 0, r1: 20 }, 5, 6)).toMatch(
            /L 5 6 Z$/,
        );
    });

    test('never outputs NaN', () => {
        for (const value of [NaN, 0, 1e-12, 1e12, -1]) {
            const arcs = layout([
                { name: 'A', value, children: [{ name: 'A1', value }] },
                { name: 'B', value: 1 },
            ]);
            for (const arc of arcs) expect(arcPath(arc)).not.toMatch(/NaN|Inf/);
        }
    });
});

describe('labelPlacement', () => {
    const at = (degrees, spread, r0 = 50, r1 = 100) => {
        const middle = (degrees * Math.PI) / 180;
        const half = (spread * Math.PI) / 360;
        return { a0: middle - half, a1: middle + half, r0, r1 };
    };

    test('prefers the tangential orientation and falls back to radial', () => {
        expect(labelPlacement(at(45, 90), 30, 10).orientation).toBe(
            'tangential',
        );
        expect(labelPlacement(at(45, 16), 30, 10).orientation).toBe('radial');
    });

    test('returns null when neither fits', () => {
        expect(labelPlacement(at(45, 5), 30, 10)).toBeNull();
        expect(labelPlacement(at(45, 90), 300, 10)).toBeNull();
    });

    test('text is never upside down', () => {
        for (let degrees = 0; degrees < 360; degrees += 5) {
            for (const spread of [16, 90]) {
                const { rotation } = labelPlacement(
                    at(degrees, spread),
                    30,
                    10,
                );
                expect(rotation <= 90 || rotation >= 270).toBe(true);
            }
        }
    });

    test('a closed ring carries its label halfway, where a growing arc has it', () => {
        const { x, y } = arcCentroid({ a0: 0, a1: TAU, r0: 0, r1: 20 });
        expect(x).toBeCloseTo(0);
        expect(y).toBeCloseTo(10);
    });
});
