import { describe, expect, test } from 'vitest';
import {
    createRectTransition,
    interpolateRectTransition,
} from '../src/treemapTransition';

const item = (id, [x0, y0, x1, y1], extra = {}) => ({
    rect: { id, x0, y0, x1, y1, color: '#000000', ...extra },
    seriesIndex: 0,
});
const at = (transition, progress) =>
    Object.fromEntries(
        interpolateRectTransition(transition, progress).map(({ rect }) => [
            rect.id,
            [rect.x0, rect.y0, rect.x1, rect.y1],
        ]),
    );

const whole = [
    item('a', [0, 0, 50, 100]),
    item('a1', [10, 10, 40, 90], { parentId: 'a' }),
    item('b', [50, 0, 100, 100]),
];

describe('toggling a series', () => {
    const withoutA = [item('b', [0, 0, 100, 100])];
    const hide = createRectTransition({ from: whole, to: withoutA });
    const show = createRectTransition({ from: withoutA, to: whole });

    test('a hidden branch collapses to its center, under the others', () => {
        expect(hide.map(({ rect }) => rect.id)).toEqual(['a', 'a1', 'b']);
        expect(at(hide, 0)).toMatchObject({ a: [0, 0, 50, 100] });
        expect(at(hide, 1)).toEqual({
            a: [25, 50, 25, 50],
            a1: [25, 50, 25, 50],
            b: [0, 0, 100, 100],
        });
    });

    test('a branch shown again grows from its center', () => {
        expect(at(show, 0).a1).toEqual([25, 50, 25, 50]);
        expect(at(show, 1)).toEqual(at(hide, 0));
    });
});

describe('drilling', () => {
    const drilled = [
        item('a', [0, 0, 100, 100]),
        item('a1', [10, 10, 90, 90], { parentId: 'a' }),
    ];
    const down = createRectTransition({
        from: whole,
        to: drilled,
        anchorId: 'a',
    });
    const up = createRectTransition({
        from: drilled,
        to: whole,
        anchorId: 'a',
    });

    test('siblings stay adjacent to the drilled rect, down and up', () => {
        for (const transition of [down, up]) {
            for (const progress of [0, 0.3, 0.7, 1]) {
                const { a, b } = at(transition, progress);
                expect(b[0]).toBeCloseTo(a[2]);
                expect([b[1], b[3]]).toEqual([a[1], a[3]]);
            }
        }
        expect(at(down, 1).b).toEqual([100, 0, 200, 100]);
        expect(at(up, 0).b).toEqual([100, 0, 200, 100]);
    });

    test('an empty anchor does not produce invalid bounds', () => {
        const transition = createRectTransition({
            from: [item('a', [5, 5, 5, 5]), item('b', [0, 0, 5, 5])],
            to: drilled,
            anchorId: 'a',
        });
        expect(Object.values(at(transition, 0.5)).flat()).toSatisfy((values) =>
            values.every(Number.isFinite),
        );
    });
});

test('colors and font sizes are interpolated', () => {
    const [from] = whole;
    const to = item('a', [0, 0, 1, 1], { color: '#FFFFFF' });
    const transition = createRectTransition({
        from: [{ ...from, fontSize: 10 }],
        to: [{ ...to, fontSize: 20 }],
    });
    const [half] = interpolateRectTransition(transition, 0.5);
    expect(half.rect.color.slice(0, 7)).toBe('#808080');
    expect(half.fontSize).toBe(15);
    expect(half.labelFontSize).toBe(20);
});

test('labels of a toggled branch fade, those following a zoom do not', () => {
    const opacity = (transition, progress, id) =>
        interpolateRectTransition(transition, progress).find(
            ({ rect }) => rect.id === id,
        ).labelOpacity;
    const withoutA = [item('b', [0, 0, 100, 100])];
    const hide = createRectTransition({ from: whole, to: withoutA });
    expect([0, 0.3].map((p) => opacity(hide, p, 'a'))).toEqual([1, 0]);
    expect(opacity(hide, 0.5, 'b')).toBe(1);
    const show = createRectTransition({ from: withoutA, to: whole });
    expect([0.4, 1].map((p) => opacity(show, p, 'a'))).toEqual([0, 1]);
    const drill = createRectTransition({
        from: whole,
        to: [item('a', [0, 0, 100, 100])],
        anchorId: 'a',
    });
    expect(opacity(drill, 0.9, 'b')).toBe(1);
});

test('an interrupted transition continues from its current state', () => {
    const hide = createRectTransition({
        from: whole,
        to: [item('b', [0, 0, 100, 100])],
    });
    const current = interpolateRectTransition(hide, 0.4);
    const back = createRectTransition({ from: current, to: whole });
    expect(at(back, 0)).toEqual(at(hide, 0.4));
    expect(at(back, 1)).toEqual(at(hide, 0));
});

test('a label leaving during an interruption keeps its size', () => {
    const a = { ...whole[0], label: { lines: [{ fontSize: 20 }] } };
    const growing = createRectTransition({
        from: [{ ...a, fontSize: 10 }],
        to: [{ ...a, fontSize: 20 }],
    });
    const current = interpolateRectTransition(growing, 0.5);
    const leaving = createRectTransition({ from: current, to: [] });
    const [first] = interpolateRectTransition(leaving, 0);
    expect(first.fontSize / first.labelFontSize).toBe(0.75);
});
