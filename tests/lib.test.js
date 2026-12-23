import {
    expect,
    test,
    describe,
    vi,
    afterAll,
    beforeEach,
    afterEach,
} from 'vitest';
import {
    abbreviate,
    adaptColorToBackground,
    addVector,
    applyDataLabel,
    applyEllipsis,
    assignStackRatios,
    autoFontSize,
    buildInterLineAreas,
    calcAverage,
    calcLinearProgression,
    calcMedian,
    calcPolygonPoints,
    calcStarPoints,
    calcTrend,
    calculateNiceScale,
    calculateNiceScaleWithExactExtremes,
    checkArray,
    checkFormatter,
    checkNaN,
    checkObj,
    clampToByte,
    clampToUnitInterval,
    closestDecimal,
    convertColorToHex,
    convertConfigColors,
    convertCustomPalette,
    convertNameColorToHex,
    convertOklabToSrgb,
    convertOklchToRgb,
    createArc,
    createAreaWithCuts,
    createCatmullRomPath,
    createColorWheel,
    createHalfCircleArc,
    createIndividualArea,
    createIndividualAreaWithCuts,
    createPolarAreas,
    createPolygonPath,
    createSmoothAreaSegments,
    createSmoothPath,
    createSmoothPathWithCuts,
    createSmoothSegmentsByEdgeStarts,
    createSpiralPath,
    createStar,
    createStepperPath,
    createStepperSegmentsByEdgeStarts,
    createStraightPathWithCuts,
    createStraightSegmentsByEdgeStarts,
    createTSpans,
    createTSpansFromLineBreaksOnX,
    createTSpansFromLineBreaksOnY,
    createWordCloudDatasetFromPlainText,
    darkenHexColor,
    dataLabel,
    degreesToRadians,
    easeInOutCubic,
    easeOutCubic,
    error,
    escapeHtml,
    escapeXml,
    escapeXmlAttr,
    forceValidValue,
    formatSmallValue,
    functionReturnsString,
    getAreaSegments,
    getCloserPoint,
    getCumulativeAverage,
    getCumulativeMedian,
    getLineCountFromString,
    getMissingDatasetAttributes,
    getPathLengthFromCoordinates,
    getScaleFactorUsingArcSize,
    getValidSegments,
    hasDeepProperty,
    hslToRgba,
    interpolateColorHex,
    isFunction,
    isSafeValue,
    isValidUserValue,
    largestTriangleThreeBuckets,
    largestTriangleThreeBucketsArray,
    largestTriangleThreeBucketsArrayIndices,
    largestTriangleThreeBucketsArrayObjects,
    downsampleLabelsWithSeries,
    lerp,
    lightenHexColor,
    makeDonut,
    makePath,
    mapSampledSeriesToSourceIndices,
    matrixTimes,
    niceNum,
    normalizeHueDegrees,
    normalizeOklchChroma,
    normalizeOklchLightness,
    objectIsEmpty,
    observeClassPresenceIn,
    parseCssAlpha,
    placeHTMLElementAtSVGCoordinates,
    rotateMatrix,
    sanitizeArray,
    setOpacity,
    setOpacityIfWithinBBox,
    shiftHue,
    slugify,
    srgbEncodeFromLinear,
    sumByAttribute,
    sumSeries,
    translateSize,
    treeShake,
    wrapText,
    deepClone,
} from '../src/lib';

import {
    computed,
    isProxy,
    isReactive,
    reactive,
    ref,
    shallowRef,
    toRaw,
} from 'vue';

describe('calcTrend', () => {
    test('returns 0 if dataset has insufficient length', () => {
        expect(calcTrend([1])).toBe(0);
        expect(calcTrend([0, 1])).toBe(0);
    });
    test('returns expected trend from a dataset', () => {
        expect(calcTrend([0, 1, 2])).toBe(100);
        expect(calcTrend([1, 0])).toBe(-100);
        expect(calcTrend([2, 1, 0])).toBe(-75);
    });
});

describe('getMissingDatasetAttributes', () => {
    test('returns the missing attributes from a dataset object', () => {
        const requiredAttributes = ['name', 'color'];
        const dataset1 = {
            name: 'name',
            color: 'color',
            attr: 'attr',
        };
        const dataset2 = {
            color: 'color',
            attr: 'attr',
        };
        const dataset3 = {
            attr: 'attr',
        };
        expect(
            getMissingDatasetAttributes({
                datasetObject: dataset1,
                requiredAttributes,
            }),
        ).toStrictEqual([]);
        expect(
            getMissingDatasetAttributes({
                datasetObject: dataset2,
                requiredAttributes,
            }),
        ).toStrictEqual(['name']);
        expect(
            getMissingDatasetAttributes({
                datasetObject: dataset3,
                requiredAttributes,
            }),
        ).toStrictEqual(['name', 'color']);
    });
});

describe('convertNameColorToHex', () => {
    test('returns a hex color from a standard html color name', () => {
        expect(convertNameColorToHex('red')).toBe('#FF0000');
        expect(convertNameColorToHex('Red')).toBe('#FF0000');
        expect(convertNameColorToHex('RED')).toBe('#FF0000');
        expect(convertNameColorToHex('sandybrown')).toBe('#F4A460');
        expect(convertNameColorToHex('SandyBrown')).toBe('#F4A460');
        expect(convertNameColorToHex('SANDYBROWN')).toBe('#F4A460');
    });
});

describe('degreesToRadians', () => {
    test('converts degrees to radians', () => {
        expect(degreesToRadians(1)).toBe(0.017453292519943295);
    });
});

describe('checkNaN', () => {
    test('returns 0 if isNaN', () => {
        expect(checkNaN(NaN)).toBe(0);
        expect(checkNaN(undefined)).toBe(0);
        expect(checkNaN('text')).toBe(0);
    });

    test('returns 1 if is NaN', () => {
        expect(checkNaN(NaN, 1)).toBe(1);
        expect(checkNaN(undefined, 1)).toBe(1);
        expect(checkNaN('text', 1)).toBe(1);
    });

    test('returns the input', () => {
        expect(checkNaN(1)).toBe(1);
        expect(checkNaN(-1)).toBe(-1);
        expect(checkNaN('1')).toBe('1');
        expect(checkNaN('-1')).toBe('-1');
        expect(checkNaN(null)).toBe(null);
        expect(checkNaN(false)).toBe(false);
        expect(checkNaN(Infinity)).toBe(Infinity);
        expect(checkNaN(-Infinity)).toBe(-Infinity);
    });
});

describe('isSafeValue', () => {
    test('returns true if value is safe', () => {
        expect(isSafeValue(1)).toBe(true);
        expect(isSafeValue('1')).toBe(true);
        expect(isSafeValue(-1)).toBe(true);
        expect(isSafeValue('-1')).toBe(true);
        expect(isSafeValue('text')).toBe(true);
        expect(isSafeValue(null)).toBe(true);
    });

    test('returns false if value is unsafe', () => {
        expect(isSafeValue(undefined)).toBe(false);
        expect(isSafeValue(NaN)).toBe(false);
        expect(isSafeValue(Infinity)).toBe(false);
        expect(isSafeValue(-Infinity)).toBe(false);
    });
});

describe('isValidUserValue', () => {
    test('returns true if value is valid user value', () => {
        expect(isValidUserValue(1)).toBe(true);
        expect(isValidUserValue(-1)).toBe(true);
        expect(isValidUserValue('1')).toBe(true);
        expect(isValidUserValue('-1')).toBe(true);
        expect(isValidUserValue('text')).toBe(true);
        expect(isValidUserValue([])).toBe(true);
        expect(isValidUserValue([1, 2])).toBe(true);
        expect(isValidUserValue(['1', '2'])).toBe(true);
        expect(isValidUserValue({})).toBe(true);
        expect(isValidUserValue({ key: 'value' })).toBe(true);
    });

    test('returns false if value is not valid user value', () => {
        expect(isValidUserValue(undefined)).toBe(false);
        expect(isValidUserValue(null)).toBe(false);
        expect(isValidUserValue(NaN)).toBe(false);
        expect(isValidUserValue(Infinity)).toBe(false);
        expect(isValidUserValue(-Infinity)).toBe(false);
    });
});

describe('checkObj', () => {
    test('returns true if input is a nested object', () => {
        const userConfig = { key: { subKey0: { subKey1: 'value' } } };
        const key = 'key';
        expect(checkObj({ userConfig, key })).toBe(true);
    });
    test('returns false if input is not an object and not a nested object', () => {
        const userConfig = { key: 'value' };
        const key = 'key';
        expect(checkObj({ userConfig, key })).toBe(false);
    });
});

describe('checkArray', () => {
    test('returns true if input is an abject containing an array', () => {
        const userConfig = { key: ['value'] };
        const key = 'key';
        expect(checkArray({ userConfig, key })).toBe(true);
    });
    test('returns false if input is an object not containing an array', () => {
        const key = 'key';
        let userConfig = { key: 'value' };
        expect(checkArray({ userConfig, key })).toBe(false);
        userConfig = { key: { subKey: 'value' } };
        expect(checkArray({ userConfig, key })).toBe(false);
        userConfig = { key: {} };
        expect(checkArray({ userConfig, key })).toBe(false);
        userConfig = { key: 1 };
        expect(checkArray({ userConfig, key })).toBe(false);
    });
});

describe('treeShake', () => {
    test('returns default config if user config is missing', () => {
        const defaultConfig = {
            key1: 'val1',
            key2: {
                subkey: 'subkey',
            },
            key3: {
                subkey: {
                    subsubkey: 'subsubkey',
                    withNull: null,
                    bool1: true,
                    bool0: false,
                },
            },
            key4: {},
            key5: [],
            key6: ['A', null, 1],
            key7: null,
        };

        const userConfig0 = {};

        const userConfig1 = {
            key1: '',
            key6: ['B', true],
            key7: true,
        };

        const userConfig2 = {
            key1: 'test',
        };

        const userConfig3 = {
            key3: {
                subkey: {
                    subsubkey: 'test',
                    withNull: null,
                    bool1: true,
                    bool0: false,
                },
            },
            key4: {
                A: '1',
            },
        };

        expect(
            treeShake({ defaultConfig, userConfig: userConfig0 }),
        ).toStrictEqual(defaultConfig);

        expect(
            treeShake({ defaultConfig, userConfig: userConfig1 }),
        ).toStrictEqual({
            key1: '',
            key2: {
                subkey: 'subkey',
            },
            key3: {
                subkey: {
                    subsubkey: 'subsubkey',
                    withNull: null,
                    bool1: true,
                    bool0: false,
                },
            },
            key4: {},
            key5: [],
            key6: ['B', true],
            key7: true,
        });

        expect(
            treeShake({ defaultConfig, userConfig: userConfig2 }),
        ).toStrictEqual({
            key1: 'test',
            key2: {
                subkey: 'subkey',
            },
            key3: {
                subkey: {
                    subsubkey: 'subsubkey',
                    withNull: null,
                    bool1: true,
                    bool0: false,
                },
            },
            key4: {},
            key5: [],
            key6: ['A', null, 1],
            key7: null,
        });

        expect(
            treeShake({ defaultConfig, userConfig: userConfig3 }),
        ).toStrictEqual({
            key1: 'val1',
            key2: {
                subkey: 'subkey',
            },
            key3: {
                subkey: {
                    subsubkey: 'test',
                    withNull: null,
                    bool1: true,
                    bool0: false,
                },
            },
            key4: {
                A: '1',
            },
            key5: [],
            key6: ['A', null, 1],
            key7: null,
        });
    });
});

describe('adaptColorToBackground', () => {
    test('returns a light color for a dark background', () => {
        const backgroundColor = '#1A1A1A';
        expect(adaptColorToBackground(backgroundColor)).toBe('#FFFFFF');
        const backgroundColor2 = '#6A6A6A';
        expect(adaptColorToBackground(backgroundColor2)).toBe('#FFFFFF');
    });
    test('returns a dark color for a light background', () => {
        const backgroundColor = '#FFFFFF';
        expect(adaptColorToBackground(backgroundColor)).toBe('#000000');
        const backgroundColor2 = '#BBBBBB';
        expect(adaptColorToBackground(backgroundColor2)).toBe('#000000');
    });
    test('returns a custom dark color for a light background', () => {
        const backgroundColor = '#FFFFFF';
        expect(
            adaptColorToBackground(backgroundColor, { dark: '#FF0000' }),
        ).toBe('#FF0000');
        expect(
            adaptColorToBackground(backgroundColor, {
                dark: '#FF0000',
                light: '#00FF00',
            }),
        ).toBe('#FF0000');
    });
    test('returns a custom light color for a dark background', () => {
        const backgroundColor = '#1A1A1A';
        expect(
            adaptColorToBackground(backgroundColor, { light: '#00FF00' }),
        ).toBe('#00FF00');
        expect(
            adaptColorToBackground(backgroundColor, {
                dark: '#FF0000',
                light: '#00FF00',
            }),
        ).toBe('#00FF00');
    });
    test('works with rgb', () => {
        const backgroundColor = 'rgb(0, 0, 0)';
        expect(adaptColorToBackground(backgroundColor)).toBe('#FFFFFF');
    });
    test('works with rgba', () => {
        const backgroundColor = 'rgba(0, 0, 0, 0.7)';
        expect(adaptColorToBackground(backgroundColor)).toBe('#FFFFFF');
    });
    test('works with rgba', () => {
        const backgroundColor = 'rgba(0 0 0 / 0.7)';
        expect(adaptColorToBackground(backgroundColor)).toBe('#FFFFFF');
    });
    test('works with a bad formatted input color', () => {
        const backgroundColor = 'rgba(0 0 0 / 0.7))';
        expect(adaptColorToBackground(backgroundColor)).toBe('#000000');
    });
    test('works with hsl', () => {
        const backgroundColor = 'hsl(79 100% 0%)';
        expect(adaptColorToBackground(backgroundColor)).toBe('#FFFFFF');
    });
    test('works with oklch', () => {
        const backgroundColor = 'oklch(0 0 0)';
        expect(adaptColorToBackground(backgroundColor)).toBe('#FFFFFF');
    });
    test('works with named color', () => {
        const backgroundColor = 'black';
        expect(adaptColorToBackground(backgroundColor)).toBe('#FFFFFF');
    });
    test('works with apha hex', () => {
        const backgroundColor1 = '#00000000';
        const backgroundColor2 = '#000000ff';
        expect(
            adaptColorToBackground(backgroundColor1, { dark: '#FF0000' }),
        ).toBe('#FF0000');
        expect(
            adaptColorToBackground(backgroundColor2, { light: '#00FF00' }),
        ).toBe('#00FF00');
    });
});

describe('convertColorToHex', () => {
    test('returns HEX with alpha from a shorthand HEX', () => {
        expect(convertColorToHex('#f00')).toBe('#ff0000ff');
        expect(convertColorToHex('#0f0')).toBe('#00ff00ff');
        expect(convertColorToHex('#00f')).toBe('#0000ffff');
        expect(convertColorToHex('#000')).toBe('#000000ff');
        expect(convertColorToHex('#fff')).toBe('#ffffffff');
    });
    test('returns HEX with alpha from a named color', () => {
        expect(convertColorToHex('red')).toBe('#FF0000ff');
        expect(convertColorToHex('green')).toBe('#008000ff');
        expect(convertColorToHex('blue')).toBe('#0000FFff');
        expect(convertColorToHex('black')).toBe('#000000ff');
        expect(convertColorToHex('white')).toBe('#FFFFFFff');
    });
    test('returns HEX color format from OKLCH', () => {
        expect(convertColorToHex('oklch(0.628 0.2577 29.23)')).toBe(
            '#ff0000ff',
        );
        expect(convertColorToHex('oklch(0.8664 0.294827 142.4953)')).toBe(
            '#00ff00ff',
        );
        expect(convertColorToHex('oklch(0.452 0.313214 264.052)')).toBe(
            '#0000ffff',
        );
        expect(convertColorToHex('oklch(0 0 0)')).toBe('#000000ff');
        expect(convertColorToHex('oklch(1 0 0)')).toBe('#ffffffff');

        expect(convertColorToHex('oklch(0.238 0.0379 249.68 / 25.1%)')).toBe(
            '#10203040',
        );

        expect(convertColorToHex('oklch(0.628 0.2577 29.23 / 6.27%)')).toBe(
            '#ff000010',
        );
        expect(
            convertColorToHex('oklch(0.8664 0.294827 142.4953 / 6.27%)'),
        ).toBe('#00ff0010');
        expect(convertColorToHex('oklch(0.452 0.313214 264.052 / 6.27%)')).toBe(
            '#0000ff10',
        );
        expect(convertColorToHex('oklch(0 0 0 / 6.27%)')).toBe('#00000010');
        expect(convertColorToHex('oklch(1 0 0 / 6.27%)')).toBe('#ffffff10');
    });

    test('returns HEX color format from RGB', () => {
        expect(convertColorToHex('rgb(255,0,0)')).toBe('#ff0000ff');
        expect(convertColorToHex('rgb(0,255,0)')).toBe('#00ff00ff');
        expect(convertColorToHex('rgb(0,0,255)')).toBe('#0000ffff');
        expect(convertColorToHex('rgb(0,0,0)')).toBe('#000000ff');
        expect(convertColorToHex('rgb(255,255,255)')).toBe('#ffffffff');
    });

    test('returns HEX color format from HSL', () => {
        expect(convertColorToHex('hsl(0,100%,50%)')).toBe('#ff0000ff');
        expect(convertColorToHex('hsl(120,100%,50%)')).toBe('#00ff00ff');
        expect(convertColorToHex('hsl(240,100%,50%)')).toBe('#0000ffff');
        expect(convertColorToHex('hsl(0,0%,0%)')).toBe('#000000ff');
        expect(convertColorToHex('hsl(0,0%,100%)')).toBe('#ffffffff');
    });

    test('returns HEX color from an HSL passed through hslToRgba', () => {
        const rgb = hslToRgba(50, 50, 50);
        expect(convertColorToHex(`rgb(${rgb[0]},${rgb[1]},${rgb[2]})`)).toBe(
            '#bfaa40ff',
        );
    });

    test('returns HEX color from a name color', () => {
        expect(convertColorToHex('red')).toBe('#FF0000ff');
        expect(convertColorToHex('RED')).toBe('#FF0000ff');
        expect(convertColorToHex('Red')).toBe('#FF0000ff');
    });

    test('should convert rgba to hex with alpha channel', () => {
        const result = convertColorToHex('rgba(255,0,0,0.5)');
        expect(result).toBe('#ff000080');
    });

    test('should convert hsla to hex with alpha channel', () => {
        const result = convertColorToHex('hsla(0, 100%, 50%, 0.5)');
        expect(result).toBe('#ff000080');
    });

    test('returns HEX color format from shorthand hex codes (#RGB, #RGBA)', () => {
        expect(convertColorToHex('#ABC')).toBe('#AABBCCff');
        expect(convertColorToHex('ABC')).toBe('#AABBCCff');
        expect(convertColorToHex('#abc')).toBe('#aabbccff');
        expect(convertColorToHex('abc')).toBe('#aabbccff');
        expect(convertColorToHex('#ABC8')).toBe('#AABBCC88');
        expect(convertColorToHex('ABC8')).toBe('#AABBCC88');
        expect(convertColorToHex('#abc8')).toBe('#aabbcc88');
        expect(convertColorToHex('abc8')).toBe('#aabbcc88');
    });

    test('returns null for invalid or empty input', () => {
        expect(convertColorToHex(null)).toBeNull();
        expect(convertColorToHex(undefined)).toBeNull();
        expect(convertColorToHex('not-a-color')).toBeNull();
    });
});

describe('shiftHue', () => {
    test('takes a HEX color and returns a shifted HEX color', () => {
        expect(shiftHue('#6376DD', 0.1)).toBe('#9963dd');
        expect(shiftHue('#9963dd', 0.1)).toBe('#dd63d8');
        expect(shiftHue('#dd63d8', 0.1)).toBe('#dd638f');
        expect(shiftHue('#dd638f', 0.1)).toBe('#dd8063');
        expect(shiftHue('#dd8063', 0.1)).toBe('#ddc963');
        expect(shiftHue('#ddc963', 0.1)).toBe('#a8dd63');
        expect(shiftHue('#a8dd63', 0.1)).toBe('#63dd67');
        expect(shiftHue('#63dd67', 0.1)).toBe('#63ddb0');
        expect(shiftHue('#63ddb0', 0.1)).toBe('#63c1dd');
        expect(shiftHue('#63c1dd', 0.1)).toBe('#6378dd');
    });

    test('should return a shifted hex color with same alpha channel', () => {
        expect(shiftHue('#6376DD50', 0.1)).toBe('#9963dd50');
    });
});

describe('hslToRgba', () => {
    test('converts hsl to RGBA', () => {
        expect(hslToRgba(50, 50, 50)).toStrictEqual([191, 170, 64, 1]);
    });
    test('converts hsla to RGBA', () => {
        expect(hslToRgba(50, 50, 50, 0.5)).toStrictEqual([191, 170, 64, 0.5]);
    });
});

describe('sumByAttribute', () => {
    test('sums a specific attribute in an array of objects', () => {
        const arr = [
            {
                attr1: 1,
                attr2: 2,
            },
            {
                attr1: 1,
                attr2: 2,
            },
            {
                attr1: 1,
                attr2: 2,
            },
        ];
        expect(sumByAttribute(arr, 'attr1')).toBe(3);
        expect(sumByAttribute(arr, 'attr2')).toBe(6);
    });
});

describe('closestDecimal', () => {
    test('returns the closest decimal of a number', () => {
        expect(closestDecimal(12)).toBe(10);
        expect(closestDecimal(15)).toBe(20);
        expect(closestDecimal(19)).toBe(20);
        expect(closestDecimal(21)).toBe(20);
        expect(closestDecimal(99)).toBe(100);
        expect(closestDecimal(150)).toBe(200);
        expect(closestDecimal(1500)).toBe(2000);
    });
    test('returns the same number from 0 to 10', () => {
        [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].forEach((num) => {
            expect(closestDecimal(num)).toBe(num);
        });
    });
});

describe('makeDonut', () => {
    test('it creates a donut object', () => {
        const item = {
            base: 100,
            series: [{ value: 1 }, { value: 2 }, { value: 3 }],
        };
        const cx = 100;
        const cy = 100;
        const rx = 10;
        const ry = 10;

        const donut = makeDonut(item, cx, cy, rx, ry);

        expect(donut).toStrictEqual([
            {
                arcSlice:
                    'M100.06646055814842 90.00022085272826 A 10 10 6030.380793751915 0 1 108.69326717473096 95.05762144016212 L 108.69326717473096 95.05762144016212 M108.69326717473096 95.05762144016212 A 10 10 6030.380793751915 0 0 100.06646055814842 90.00022085272826 L 100.06646055814842 90.00022085272826',
                cx: 100,
                cy: 100,
                value: 1,
                proportion: 0.16666666666666666,
                ratio: 1.0471923152088416,
                path: 'M100.06646055814842 90.00022085272826 A 10 10 6030.380793751915 0 1 108.69326717473096 95.05762144016212',
                startX: 100.06646055814842,
                startY: 90.00022085272826,
                endX: 108.69326717473096,
                endY: 95.05762144016212,
                firstSeparator: {
                    x: 100.06646055814842,
                    y: 90.00022085272826,
                },
                separator: {
                    x: 108.69326717473096,
                    y: 95.05762144016212,
                },
                center: {
                    startX: 100.09636780931521,
                    startY: 85.50032023645599,
                    endX: 107.33329685274603,
                    endY: 87.49109288268934,
                    path: 'M100.09636780931521 85.50032023645599 A 14.5 14.5 6030.380793751915 0 1 107.33329685274603 87.49109288268934',
                },
            },
            {
                arcSlice:
                    'M108.69326717473096 95.05762144016212 A 10 10 6030.380793751915 0 1 99.93369651802331 109.99978018999806 L 99.93369651802331 109.99978018999806 M99.93369651802331 109.99978018999806 A 10 10 6030.380793751915 0 0 108.69326717473096 95.05762144016212 L 108.69326717473096 95.05762144016212',
                cx: 100,
                cy: 100,
                value: 2,
                proportion: 0.3333333333333333,
                ratio: 2.094384630417683,
                path: 'M108.69326717473096 95.05762144016212 A 10 10 6030.380793751915 0 1 99.93369651802331 109.99978018999806',
                startX: 108.69326717473096,
                startY: 95.05762144016212,
                endX: 99.93369651802331,
                endY: 109.99978018999806,
                firstSeparator: {
                    x: 108.69326717473096,
                    y: 95.05762144016212,
                },
                separator: {
                    x: 99.93369651802331,
                    y: 109.99978018999806,
                },
                center: {
                    startX: 112.6052374033599,
                    startY: 92.83355108823508,
                    endX: 112.50894551419171,
                    endY: 107.33323135616101,
                    path: 'M112.6052374033599 92.83355108823508 A 14.5 14.5 6030.380793751915 0 1 112.50894551419171 107.33323135616101',
                },
            },
            {
                arcSlice:
                    'M99.93369651802331 109.99978018999806 A 10 10 6030.380793751915 0 1 100.06614640578861 90.00021876974294 L 100.06614640578861 90.00021876974294 M100.06614640578861 90.00021876974294 A 10 10 6030.380793751915 0 0 99.93369651802331 109.99978018999806 L 99.93369651802331 109.99978018999806',
                cx: 100,
                cy: 100,
                value: 3,
                proportion: 0.5,
                ratio: 3.1415769456265252,
                path: 'M99.93369651802331 109.99978018999806 A 10 10 6030.380793751915 0 1 100.06614640578861 90.00021876974294',
                startX: 99.93369651802331,
                startY: 109.99978018999806,
                endX: 100.06614640578861,
                endY: 90.00021876974294,
                firstSeparator: {
                    x: 99.93369651802331,
                    y: 109.99978018999806,
                },
                separator: {
                    x: 100.06614640578861,
                    y: 90.00021876974294,
                },
                center: {
                    startX: 99.9038599511338,
                    startY: 114.4996812754972,
                    endX: 85.5003187245028,
                    endY: 99.9038599511338,
                    path: 'M99.9038599511338 114.4996812754972 A 14.5 14.5 6030.380793751915 0 1 85.5003187245028 99.9038599511338',
                },
            },
        ]);
    });
});

describe('createArc', () => {
    test('creates an arc object', () => {
        const arc = createArc([100, 100], [100, 100], [0, 1], 100);

        expect(arc).toStrictEqual({
            startX: 186.2318872287684,
            startY: 49.36343588902412,
            endX: 189.200486978816,
            endY: 145.20257871783505,
            path: 'M186.2318872287684 49.36343588902412 A 100 100 5729.577951308232 0 1 189.200486978816 145.20257871783505',
        });
    });
});

describe('addVector', () => {
    test('adds two vectors', () => {
        const vector1 = [1, 2];
        const vector2 = [3, 4];
        const fusedVector = addVector(vector1, vector2);
        expect(fusedVector).toStrictEqual([4, 6]);
    });
});

describe('matrixTimes', () => {
    test('factors a matrix', () => {
        const vector1 = [2, 2];
        const vector2 = [3, 3];
        const coordinates = [5, 5];
        const factorizedMatrix = matrixTimes([vector1, vector2], coordinates);
        expect(factorizedMatrix).toStrictEqual([20, 30]);
    });
});

describe('rotateMatrix', () => {
    test('rotates a matrix from a number', () => {
        expect(rotateMatrix(1)).toStrictEqual([
            [0.5403023058681398, -0.8414709848078965],
            [0.8414709848078965, 0.5403023058681398],
        ]);
    });
});

describe('calcPolygonPoints', () => {
    test('creates a triangle object with usable svg path & coordinates', () => {
        const triangle = {
            centerX: 100,
            centerY: 100,
            outerPoints: 1.5,
            radius: 30,
            rotation: 0,
        };

        expect(calcPolygonPoints({ ...triangle }).coordinates.length).toBe(
            triangle.outerPoints * 2,
        );
        expect(calcPolygonPoints({ ...triangle })).toStrictEqual({
            path: 'M130,100 85,125.98076211353316 84.99999999999999,74.01923788646684 Z',
            coordinates: [
                { x: 130, y: 100 },
                { x: 85, y: 125.98076211353316 },
                { x: 84.99999999999999, y: 74.01923788646684 },
            ],
        });
    });
    test('creates a rectangle object with usable svg path & coordinates', () => {
        const rect = {
            centerX: 100,
            centerY: 100,
            outerPoints: 2,
            radius: 30,
            rotation: 0,
        };

        expect(calcPolygonPoints({ ...rect }).coordinates.length).toBe(
            rect.outerPoints * 2,
        );
        expect(calcPolygonPoints({ ...rect })).toStrictEqual({
            path: 'M130,100 100,130 70,100 100,70 Z',
            coordinates: [
                { x: 130, y: 100 },
                { x: 100, y: 130 },
                { x: 70, y: 100 },
                { x: 100, y: 70 },
            ],
        });
    });
});

describe('createPolygonPath', () => {
    test('creates a polygon path object from plot coordinates', () => {
        const obj = {
            plot: { x: 100, y: 100 },
            radius: 30,
            sides: 3,
            rotation: 0,
        };

        expect(createPolygonPath({ ...obj }).coordinates.length).toBe(
            obj.sides,
        );
        expect(createPolygonPath({ ...obj })).toStrictEqual({
            path: 'M131,100 84.5,126.84678751731761 84.49999999999999,73.1532124826824 Z',
            coordinates: [
                { x: 131, y: 100 },
                { x: 84.5, y: 126.84678751731761 },
                { x: 84.49999999999999, y: 73.1532124826824 },
            ],
        });
    });
});

describe('calcStarPoints', () => {
    test('creates star points with a trailing blank space ready to be passed to a polygon svg object', () => {
        const star = {
            centerX: 100,
            centerY: 100,
            innerCirclePoints: 5,
            innerRadius: (30 * 3.5) / 5,
            outerRadius: ((30 * 3.5) / 5) * 2,
        };

        expect(calcStarPoints({ ...star })).toEqual(
            '59.99865482256344,87.1979539137069 87.58154292114362,83.06536319312983 99.81437389459367,58.00041020499139 112.26828240498303,82.9562549059315 139.88662193509617,86.84487207942455 120.00067258871826,106.40102304314662 124.83691415771287,133.86927361374026 100.09281305270324,120.9997948975043 75.46343519003383,134.0874901881369 80.05668903245189,106.57756396028766 ',
        );
    });
});

describe('createStar', () => {
    test('also creates star points with a trailing blank space ready to be passed to a polygon svg object', () => {
        const star = {
            plot: { x: 100, y: 100 },
            radius: 30,
        };
        expect(createStar({ ...star })).toEqual(
            '59.99865482256344,87.1979539137069 87.58154292114362,83.06536319312983 99.81437389459367,58.00041020499139 112.26828240498303,82.9562549059315 139.88662193509617,86.84487207942455 120.00067258871826,106.40102304314662 124.83691415771287,133.86927361374026 100.09281305270324,120.9997948975043 75.46343519003383,134.0874901881369 80.05668903245189,106.57756396028766 ',
        );
    });
});

describe('calcAverage', () => {
    test('returns null for invalid input', () => {
        const cases = [
            { input: [], expected: null },
            { input: [[]], expected: null },
            { input: [{}], expected: null },
            { input: [{ k: '1' }], expected: null },
            { input: ['text'], expected: null },
            { input: ['1'], expected: null },
            { input: [NaN], expected: null },
            { input: [undefined], expected: null },
            { input: [Infinity], expected: null },
            { input: [-Infinity], expected: null },
            { input: [null], expected: null },
            { input: [true], expected: null },
            { input: [false], expected: null },
        ];
        cases.forEach((_case) => {
            expect(calcAverage(_case.input)).toBe(_case.expected);
            expect(calcAverage(_case.input[0])).toBe(_case.expected);
        });
    });
    test('returns an average from valid values in an array', () => {
        const cases = [
            { input: [undefined, 2, 4], expected: 3 },
            { input: ['text', 2, 4], expected: 3 },
            { input: ['1', 2, 4], expected: 3 },
            { input: [NaN, 2, 4], expected: 3 },
            { input: [Infinity, 2, 4], expected: 3 },
            { input: [-Infinity, 2, 4], expected: 3 },
            { input: [null, 2, 4], expected: 3 },
            { input: [true, 2, 4], expected: 3 },
            { input: [false, 2, 4], expected: 3 },
            { input: [[], 2, 4], expected: 3 },
            { input: [{}, 2, 4], expected: 3 },
            { input: [{ k: '1' }, 2, 4], expected: 3 },
        ];
        cases.forEach((_case) => {
            expect(calcAverage(_case.input)).toBe(_case.expected);
        });
    });
});

describe('calcMedian', () => {
    test('caclulates a median from an array of numbers', () => {
        const arr = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
        expect(calcMedian(arr)).toBe(4.5);
        const arr2 = [0.212, 1.313, 2.333, 3.618];
        expect(calcMedian(arr2)).toBe(1.823);
    });
    test('returns null for invalid input', () => {
        const invalid = [
            [],
            undefined,
            [undefined, NaN],
            'text',
            ['text', '2'],
            NaN,
            [NaN, '1'],
            [true, false],
            [true],
            [false],
        ];
        invalid.forEach((_case) => {
            expect(calcMedian(_case)).toBe(null);
        });
    });
    test('ignores invalid values and computes median with available valid values', () => {
        const cases = [
            {
                input: [undefined, 1, NaN],
                expected: 1,
            },
            {
                input: ['text', 1, NaN, 2, 12, 5],
                expected: 3.5,
            },
            {
                input: [1, NaN, Infinity, -Infinity, true],
                expected: 1,
            },
        ];
        cases.forEach((_case) => {
            expect(calcMedian(_case.input)).toBe(_case.expected);
        });
    });
});

describe('createSmoothPath', () => {
    test('creates a smooth curved path usable in a d attribute', () => {
        const points = [
            { x: 1, y: 3 },
            { x: 2, y: 1 },
            { x: 3, y: 3 },
            { x: 4, y: 1 },
            { x: 5, y: 3 },
            { x: 6, y: 1 },
            { x: 7, y: 3 },
            { x: 8, y: 1 },
            { x: 9, y: 3 },
        ];

        expect(createSmoothPath(points)).toBe(
            '1,3 C 1.3333333333333333,2.3333333333333335 1.6666666666666667,1 2,1 C 2.3333333333333335,1 2.6666666666666665,3 3,3 C 3.3333333333333335,3 3.6666666666666665,1 4,1 C 4.333333333333333,1 4.666666666666667,3 5,3 C 5.333333333333333,3 5.666666666666667,1 6,1 C 6.333333333333333,1 6.666666666666667,3 7,3 C 7.333333333333333,3 7.666666666666667,1 8,1 C 8.333333333333334,1 8.666666666666666,2.3333333333333335 9,3',
        );
    });
});

describe('calcLinearProgression', () => {
    test('creates a linear progression object from an array of coordinates', () => {
        const d1 = [
            { x: 1, y: 1, value: 1 },
            { x: 2, y: 2, value: 2 },
        ];
        expect(calcLinearProgression(d1)).toStrictEqual({
            x1: 1,
            y1: 1,
            x2: 2,
            y2: 2,
            slope: 1,
            trend: 0.5,
        });

        const d2 = [
            { x: 1, y: 1, value: 1 },
            { x: 2, y: 0, value: 0 },
        ];

        expect(calcLinearProgression(d2)).toStrictEqual({
            x1: 1,
            y1: 1,
            x2: 2,
            y2: 0,
            slope: -1,
            trend: -1,
        });

        const d3 = [
            { x: 1, y: 1, value: 1 },
            { x: 2, y: 0, value: 0 },
            { x: 3, y: 1, value: 1 },
        ];

        expect(calcLinearProgression(d3)).toStrictEqual({
            x1: 1,
            y1: 0.6666666666666666,
            x2: 3,
            y2: 0.6666666666666666,
            slope: 0,
            trend: 0,
        });
    });
});

describe('makePath', () => {
    const plots = [
        { x: 1, y: 2 },
        { x: 2, y: 3 },
        { x: 3, y: 4 },
        { x: 4, y: 5 },
        { x: 5, y: 6 },
    ];
    test('creates an open svg path from an array of plots', () => {
        expect(makePath(plots, false)).toBe('M1,2 2,3 3,4 4,5 5,6 ');
    });
    test('creates a closed svg path from an array of plots', () => {
        expect(makePath(plots)).toBe('M1,2 2,3 3,4 4,5 5,6 Z');
    });
    test('creates svg points for a polygon', () => {
        expect(makePath(plots, false, true)).toBe('1,2 2,3 3,4 4,5 5,6');
    });
    test('returns an empty path when plots are empty', () => {
        expect(makePath([], false)).toBe('M0,0');
    });
});

describe('calculateNiceScale', () => {
    test('returns an object with nice scaling for y axis labels', () => {
        expect(calculateNiceScale(0, 118, 10)).toStrictEqual({
            max: 120,
            min: 0,
            tickSize: 20,
            ticks: [0, 20, 40, 60, 80, 100, 120],
        });

        expect(calculateNiceScale(0, 1, 10)).toStrictEqual({
            max: 1,
            min: 0,
            tickSize: 0.1,
            ticks: [
                0, 0.1, 0.2, 0.30000000000000004, 0.4, 0.5, 0.6, 0.7,
                0.7999999999999999, 0.8999999999999999, 0.9999999999999999,
            ],
        });
    });
});

describe('calculateNiceScaleWithExactExtremes', () => {
    test('returns an object with nice scaling for y axis labels, keeping exact values for extremes', () => {
        expect(calculateNiceScaleWithExactExtremes(0, 118, 10)).toStrictEqual({
            max: 118,
            min: 0,
            tickSize: 20,
            ticks: [0, 20, 40, 60, 80, 118],
        });

        expect(calculateNiceScaleWithExactExtremes(0, 1, 10)).toStrictEqual({
            max: 1,
            min: 0,
            tickSize: 0.1,
            ticks: [
                0, 0.1, 0.2, 0.30000000000000004, 0.4, 0.5, 0.6, 0.7,
                0.7999999999999999, 0.8999999999999999, 1,
            ],
        });
    });
});

describe('niceNum', () => {
    test('returns a nice number', () => {
        expect(niceNum(1.18, false)).toBe(2);
        expect(niceNum(1.18, 1)).toBe(1);
        expect(niceNum(11.8, false)).toBe(20);
        expect(niceNum(11.8, 1)).toBe(10);
        expect(niceNum(118, false)).toBe(200);
        expect(niceNum(118, 1)).toBe(100);
        expect(niceNum(1118, false)).toBe(2000);
        expect(niceNum(1118, 1)).toBe(1000);
    });
});

describe('interpolateColorHex', () => {
    test('returns a color between two hex colors at a given range', () => {
        expect(interpolateColorHex('#0000FF', '#FF0000', 0, 100, 0)).toBe(
            '#0000ff',
        );
        expect(interpolateColorHex('#0000FF', '#FF0000', 0, 100, 10)).toBe(
            '#1a00e6',
        );
        expect(interpolateColorHex('#0000FF', '#FF0000', 0, 100, 20)).toBe(
            '#3300cc',
        );
        expect(interpolateColorHex('#0000FF', '#FF0000', 0, 100, 30)).toBe(
            '#4d00b3',
        );
        expect(interpolateColorHex('#0000FF', '#FF0000', 0, 100, 40)).toBe(
            '#660099',
        );
        expect(interpolateColorHex('#0000FF', '#FF0000', 0, 100, 50)).toBe(
            '#800080',
        );
        expect(interpolateColorHex('#0000FF', '#FF0000', 0, 100, 60)).toBe(
            '#990066',
        );
        expect(interpolateColorHex('#0000FF', '#FF0000', 0, 100, 70)).toBe(
            '#b3004d',
        );
        expect(interpolateColorHex('#0000FF', '#FF0000', 0, 100, 80)).toBe(
            '#cc0033',
        );
        expect(interpolateColorHex('#0000FF', '#FF0000', 0, 100, 90)).toBe(
            '#e6001a',
        );
        expect(interpolateColorHex('#0000FF', '#FF0000', 0, 100, 100)).toBe(
            '#ff0000',
        );

        expect(interpolateColorHex('#0000FF80', '#FF000080', 0, 100, 0)).toBe(
            '#0000ff80',
        );
        expect(interpolateColorHex('#0000FF80', '#FF000080', 0, 100, 50)).toBe(
            '#80008080',
        );
        expect(interpolateColorHex('#0000FF80', '#FF000080', 0, 100, 100)).toBe(
            '#ff000080',
        );
    });
});

describe('dataLabel', () => {
    test('returns a formatted dataLabel with defaults', () => {
        expect(dataLabel({ v: 1 })).toBe('1');
        expect(dataLabel({ v: 1.1 })).toBe('1');
        expect(dataLabel({ v: 1.9 })).toBe('2');
    });

    test('returns a formatted dataLabel with rounding', () => {
        expect(dataLabel({ v: 1, r: 1 })).toBe('1');
        expect(dataLabel({ v: 1.1, r: 1 })).toBe('1.1');
        expect(dataLabel({ v: 1.96, r: 1 })).toBe('2');
    });

    test('returns a formatted dataLabel with prefix and suffix', () => {
        expect(dataLabel({ p: '$', v: 1, s: '$' })).toBe('$1$');
        expect(dataLabel({ p: '$', v: 1.1, s: '$', r: 1 })).toBe('$1.1$');
    });

    test('returns a formatted dataLabel with spaced prefix and suffix', () => {
        expect(dataLabel({ p: '$', v: 1, s: '$', space: true })).toBe('$ 1 $');
        expect(dataLabel({ p: '$', v: 1.1, s: '$', r: 1, space: true })).toBe(
            '$ 1.1 $',
        );
    });

    test('returns a formatted dataLabel in loading mode', () => {
        expect(dataLabel({ p: '$', v: 1, s: '$', isAnimating: true })).toBe(
            '---',
        );
    });

    test('returns a formatted percentage datalabel in loading mode', () => {
        expect(dataLabel({ v: 10, s: '%', isAnimating: true })).toBe('--%');
    });

    test('returns a formatted dataLabel in loading mode with a custom regex', () => {
        expect(
            dataLabel({ p: '$', v: 10, isAnimating: true, regex: /[^$]/g }),
        ).toBe('$--');
        expect(
            dataLabel({
                p: '$',
                v: 10,
                s: '$',
                isAnimating: true,
                regex: /[^$]/g,
            }),
        ).toBe('$--$');
    });

    test('returns a formatted dataLabel with locale', () => {
        expect(dataLabel({ v: 1000, locale: 'de-DE' })).toBe('1.000');
        expect(dataLabel({ v: 1000.5, locale: 'de-DE', r: 1 })).toBe('1.000,5');
        expect(dataLabel({ v: 1000.5, locale: 'en-US', r: 1 })).toBe('1,000.5');
    });

    test('returns a formatted dataLabel with prefix, suffix, and locale', () => {
        expect(dataLabel({ p: '$', v: 1000, s: ' USD', locale: 'en-US' })).toBe(
            '$1,000 USD',
        );
        expect(
            dataLabel({ p: '€', v: 1000.5, s: ' EUR', locale: 'de-DE', r: 1 }),
        ).toBe('€1.000,5 EUR');
    });
});

describe('abbreviate', () => {
    test('returns an empty string for a falsy value', () => {
        expect(abbreviate({ source: null })).toBe('');
        expect(abbreviate({ source: undefined })).toBe('');
    });
    test('returns 0 for 0', () => {
        expect(abbreviate({ source: 0 })).toBe('0');
    });
    test('returns abbreviated first 3 letters', () => {
        expect(abbreviate({ source: 'some long label' })).toBe('SLL');
        expect(abbreviate({ source: 'some even longer label' })).toBe('SEL');
    });
    test('returns abbreviated letters with custom max len', () => {
        expect(
            abbreviate({ source: 'some even longer label', length: 4 }),
        ).toBe('SELL');
        expect(
            abbreviate({ source: 'some even longer label', length: 10 }),
        ).toBe('SELL');
        expect(abbreviate({ source: 'some 1 2 3', length: 10 })).toBe('S123');
        expect(abbreviate({ source: '1 2 3 4 5', length: 5 })).toBe('12345');
    });
    test('returns first letters of unique word', () => {
        expect(abbreviate({ source: 'unique' })).toBe('UNI');
        expect(abbreviate({ source: 'un' })).toBe('UN');
        expect(abbreviate({ source: 'u' })).toBe('U');
    });
    test('returns first letters of unique word with custom max len', () => {
        expect(abbreviate({ source: 'paradoxical', length: 7 })).toBe(
            'PARADOX',
        );
    });
});

const batch = [
    '',
    null,
    'NaN',
    () => () => 'test',
    () => null,
    () => undefined,
    () => ({ key: 'val' }),
    () => 'GOOD',
];

describe('isFunction', () => {
    test('returns false for an empty string', () => {
        expect(isFunction(batch[0])).toBe(false);
    });
    test('returns false for null', () => {
        expect(isFunction(batch[1])).toBe(false);
    });
    test('returns false for NaN', () => {
        expect(isFunction(batch[2])).toBe(false);
    });
    test('returns true for a callback', () => {
        expect(isFunction(batch[3])).toBe(true);
    });
    test('returns true for other funcs', () => {
        expect(isFunction(batch[4])).toBe(true);
        expect(isFunction(batch[5])).toBe(true);
        expect(isFunction(batch[6])).toBe(true);
    });
});

describe('functionReturnsString', () => {
    test('returns true for an empty string', () => {
        expect(functionReturnsString(() => '')).toBe(true);
    });
    test('returns true for any string', () => {
        expect(
            functionReturnsString(() => '<div style="color:red;">yey</div>'),
        ).toBe(true);
    });
    test('returns false for other return types', () => {
        expect(functionReturnsString(() => () => 'wut')).toBe(false);
        expect(functionReturnsString(() => null)).toBe(false);
        expect(functionReturnsString(() => undefined)).toBe(false);
        expect(functionReturnsString(() => ['yey', 'wut'])).toBe(false);
        expect(functionReturnsString(() => ({ key: 'value' }))).toBe(false);
        expect(functionReturnsString(() => 0)).toBe(false);
        expect(functionReturnsString(() => 123)).toBe(false);
    });
});

describe('objectIsEmpty', () => {
    test('returns true for an empty object', () => {
        expect(objectIsEmpty({})).toBe(true);
    });
    test('returns false for a non empty object', () => {
        expect(objectIsEmpty({ bar: 'foo' })).toBe(false);
    });
    test('returns true for an empty array', () => {
        expect(objectIsEmpty([])).toBe(true);
    });
    test('returns false for a non empty array', () => {
        expect(objectIsEmpty([0])).toBe(false);
    });
});

describe('error', () => {
    const consoleMock = vi
        .spyOn(console, 'warn')
        .mockImplementation(() => undefined);

    afterAll(() => {
        consoleMock.mockReset();
    });

    beforeEach(() => {
        consoleMock.mockReset();
    });

    test('throws an error for missing dataset', () => {
        try {
            error({
                componentName: 'VueUiXy',
                type: 'dataset',
                warn: false,
            });
            fail('Error was not thrown');
        } catch (error) {
            expect(error.message).toBe(
                '\n> VueUiXy dataset prop is either missing, undefined or empty.\n',
            );
        }
    });

    test('logs a warning for missing dataset', () => {
        error({
            componentName: 'VueUiXy',
            type: 'dataset',
        });
        expect(consoleMock).toHaveBeenCalledOnce();
        expect(consoleMock).toHaveBeenLastCalledWith(
            '\n> VueUiXy dataset prop is either missing, undefined or empty.\n',
        );
    });

    test('throws an error for missing dataset object required attribute', () => {
        try {
            error({
                componentName: 'VueUiXy',
                type: 'datasetAttribute',
                property: 'name',
                warn: false,
            });
            fail('Error was not thrown');
        } catch (error) {
            expect(error.message).toBe(
                `\n> VueUiXy dataset is missing the 'name' attribute.\n`,
            );
        }
    });

    test('logs a warning for missing dataset object required attribute', () => {
        error({
            componentName: 'VueUiXy',
            type: 'datasetAttribute',
            property: 'name',
        });
        expect(consoleMock).toHaveBeenCalledOnce();
        expect(consoleMock).toHaveBeenLastCalledWith(
            `\n> VueUiXy dataset is missing the 'name' attribute.\n`,
        );
    });

    test('throws an error for missing datasetItem required attribute', () => {
        try {
            error({
                componentName: 'VueUiXy',
                type: 'datasetSerieAttribute',
                property: 'name',
                index: 0,
                warn: false,
            });
            fail('Error was not thrown');
        } catch (error) {
            expect(error.message).toBe(
                `\n> VueUiXy dataset  item at index 0 is missing the 'name' attribute.\n`,
            );
        }
    });

    test('logs a warning for missing datasetItem required attribute', () => {
        error({
            componentName: 'VueUiXy',
            type: 'datasetSerieAttribute',
            property: 'name',
            index: 0,
        });
        expect(consoleMock).toHaveBeenCalledOnce();
        expect(consoleMock).toHaveBeenLastCalledWith(
            `\n> VueUiXy dataset  item at index 0 is missing the 'name' attribute.\n`,
        );
    });

    test('throws an error for an empty dataset array item', () => {
        try {
            error({
                componentName: 'VueUiXy',
                type: 'datasetAttributeEmpty',
                property: 'series',
                warn: false,
            });
            fail('Error was not thrown');
        } catch (error) {
            expect(error.message).toBe(
                `\n> VueUiXy dataset 'series' attribute cannot be empty.\n`,
            );
        }
    });

    test('logs a warning for an empty dataset array item', () => {
        error({
            componentName: 'VueUiXy',
            type: 'datasetAttributeEmpty',
            property: 'series',
        });
        expect(consoleMock).toHaveBeenCalledOnce();
        expect(consoleMock).toHaveBeenLastCalledWith(
            `\n> VueUiXy dataset 'series' attribute cannot be empty.\n`,
        );
    });
});

describe('createSpiralPath', () => {
    const config = {
        maxPoints: 10,
        a: 6,
        b: 6,
        angleStep: 0.07,
        startX: 100,
        startY: 100,
        boxWidth: 300,
        boxHeight: 300,
        padding: 12,
    };

    test('creates a spiral path', () => {
        const path = createSpiralPath(config)(10);

        expect(path).toStrictEqual(
            'M53.76777573106551 -38 C63.45050303757455 -27.245343341576394, 81.96624838241718 -4.38500110238048, 98.64137296373207 21.10778387891686 C98.64137296373207 21.10778387891686, 113.19928757392643 49.080680239911175, 125.376171614387 79.35564343031365 C125.376171614387 79.35564343031365, 134.9232082316163 111.7299887552394, 141.60872959857008 145.9776505658255 C141.60872959857008 145.9776505658255, 145.22025729523827 181.8506201246352, 145.56642335870694 219.08055348392566',
        );
    });
});

describe('createTSpans', () => {
    test('creates an empty tspan for invalid content', () => {
        expect(
            createTSpans({
                content: null,
                fontSize: 20,
                fill: '#FF0000',
                maxWords: 5,
                x: 0,
                y: 0,
            }),
        ).toStrictEqual(
            '<tspan x="0" y="0" fill="#FF0000" stroke="none" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" paint-order="stroke fill"></tspan>',
        );
    });

    test('creates tspans from text content', () => {
        expect(
            createTSpans({
                content:
                    'Lorem ipsum dolor sit amet Lorem ipsum dolor sit amet',
                fontSize: 20,
                fill: '#FF0000',
                maxWords: 5,
                x: 0,
                y: 0,
            }),
        ).toStrictEqual(
            '<tspan x="0" y="0" fill="#FF0000" stroke="none" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" paint-order="stroke fill">Lorem ipsum dolor sit amet</tspan><tspan x="0" y="20" fill="#FF0000" stroke="none" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" paint-order="stroke fill">Lorem ipsum dolor sit amet</tspan>',
        );
    });
});

describe('convertCustomPalette', () => {
    test('returns null if custom palette is empty', () => {
        expect(convertCustomPalette([])).toStrictEqual([]);
    });
    test('returns converted named colors', () => {
        expect(convertCustomPalette(['red', 'green', 'blue'])).toStrictEqual([
            '#FF0000ff',
            '#008000ff',
            '#0000FFff',
        ]);
    });
    test('returns converted rgb colors', () => {
        expect(
            convertCustomPalette([
                'rgb(255,0,0)',
                'rgb(0,255,0)',
                'rgb(0,0,255)',
            ]),
        ).toStrictEqual(['#ff0000ff', '#00ff00ff', '#0000ffff']);
    });
});

describe('createWordCloudDatasetFromPlainText', () => {
    test('returns a word cloud dataset from a plain text input with alphabetical characters', () => {
        const text = 'Hello, world! This//?$$^¨#&-_[]{}@+= world is a world :)';
        const expected = [
            {
                name: 'Hello',
                value: 1,
            },
            {
                name: 'world',
                value: 3,
            },
            {
                name: 'This',
                value: 1,
            },
            {
                name: 'is',
                value: 1,
            },
            {
                name: 'a',
                value: 1,
            },
        ];
        expect(createWordCloudDatasetFromPlainText(text)).toStrictEqual(
            expected,
        );
    });
    test('returns a word cloud dataset from a plain text input with chinese characters', () => {
        const text = '世界你好，这个世界是一个世界！';
        const expected = [
            {
                name: '世',
                value: 3,
            },
            {
                name: '界',
                value: 3,
            },
            {
                name: '你',
                value: 1,
            },
            {
                name: '好',
                value: 1,
            },
            {
                name: '这',
                value: 1,
            },
            {
                name: '个',
                value: 2,
            },
            {
                name: '是',
                value: 1,
            },
            {
                name: '一',
                value: 1,
            },
        ];
        expect(createWordCloudDatasetFromPlainText(text)).toStrictEqual(
            expected,
        );
    });
    test('returns a word cloud dataset from a plain text input with japanese characters', () => {
        const text = 'こんにちは、世界です、この世界は世界です！';
        const expected = [
            {
                name: 'こ',
                value: 2,
            },
            {
                name: 'ん',
                value: 1,
            },
            {
                name: 'に',
                value: 1,
            },
            {
                name: 'ち',
                value: 1,
            },
            {
                name: 'は',
                value: 2,
            },
            {
                name: '世',
                value: 3,
            },
            {
                name: '界',
                value: 3,
            },
            {
                name: 'で',
                value: 2,
            },
            {
                name: 'す',
                value: 2,
            },
            {
                name: 'の',
                value: 1,
            },
        ];
        expect(createWordCloudDatasetFromPlainText(text)).toStrictEqual(
            expected,
        );
    });
    test('returns a word cloud dataset from a plain text input with hangul characters', () => {
        const text = '안녕하세요 세상, 이 세상은 세상입니다!';
        const expected = [
            {
                name: '안',
                value: 1,
            },
            {
                name: '녕',
                value: 1,
            },
            {
                name: '하',
                value: 1,
            },
            {
                name: '세',
                value: 4,
            },
            {
                name: '요',
                value: 1,
            },
            {
                name: '상',
                value: 3,
            },
            {
                name: '이',
                value: 1,
            },
            {
                name: '은',
                value: 1,
            },
            {
                name: '입',
                value: 1,
            },
            {
                name: '니',
                value: 1,
            },
            {
                name: '다',
                value: 1,
            },
        ];
        expect(createWordCloudDatasetFromPlainText(text)).toStrictEqual(
            expected,
        );
    });
    test('returns a word cloud dataset from a plain text input with thai characters', () => {
        const text = 'สวัสดีชาวโลก โลกนี้คือโลก !';
        const expected = [
            {
                name: 'ส',
                value: 2,
            },
            {
                name: 'ว',
                value: 2,
            },
            {
                name: 'ั',
                value: 1,
            },
            {
                name: 'ด',
                value: 1,
            },
            {
                name: 'ี',
                value: 2,
            },
            {
                name: 'ช',
                value: 1,
            },
            {
                name: 'า',
                value: 1,
            },
            {
                name: 'โ',
                value: 3,
            },
            {
                name: 'ล',
                value: 3,
            },
            {
                name: 'ก',
                value: 3,
            },
            {
                name: 'น',
                value: 1,
            },
            {
                name: '้',
                value: 1,
            },
            {
                name: 'ค',
                value: 1,
            },
            {
                name: 'ื',
                value: 1,
            },
            {
                name: 'อ',
                value: 1,
            },
        ];
        expect(createWordCloudDatasetFromPlainText(text)).toStrictEqual(
            expected,
        );
    });
    test('returns a word cloud dataset from plain text input with khmer characters', () => {
        const text = 'សួស្តីពិភពលោក ពិភពលោកនេះគឺជាពិភពលោក!';

        const expected = [
            {
                name: 'ស',
                value: 2,
            },
            {
                name: 'ួ',
                value: 1,
            },
            {
                name: '្',
                value: 1,
            },
            {
                name: 'ត',
                value: 1,
            },
            {
                name: 'ី',
                value: 1,
            },
            {
                name: 'ព',
                value: 6,
            },
            {
                name: 'ិ',
                value: 3,
            },
            {
                name: 'ភ',
                value: 3,
            },
            {
                name: 'ល',
                value: 3,
            },
            {
                name: 'ោ',
                value: 3,
            },
            {
                name: 'ក',
                value: 3,
            },
            {
                name: 'ន',
                value: 1,
            },
            {
                name: 'េ',
                value: 1,
            },
            {
                name: 'ះ',
                value: 1,
            },
            {
                name: 'គ',
                value: 1,
            },
            {
                name: 'ឺ',
                value: 1,
            },
            {
                name: 'ជ',
                value: 1,
            },
            {
                name: 'ា',
                value: 1,
            },
        ];
        expect(createWordCloudDatasetFromPlainText(text)).toStrictEqual(
            expected,
        );
    });
    test('returns a word cloud dataset from plain text input with lao characters', () => {
        const text = 'ສະບາຍດີໂລກ';
        const expected = [
            {
                name: 'ສ',
                value: 1,
            },
            {
                name: 'ະ',
                value: 1,
            },
            {
                name: 'ບ',
                value: 1,
            },
            {
                name: 'າ',
                value: 1,
            },
            {
                name: 'ຍ',
                value: 1,
            },
            {
                name: 'ດ',
                value: 1,
            },
            {
                name: 'ີ',
                value: 1,
            },
            {
                name: 'ໂ',
                value: 1,
            },
            {
                name: 'ລ',
                value: 1,
            },
            {
                name: 'ກ',
                value: 1,
            },
        ];
        expect(createWordCloudDatasetFromPlainText(text)).toStrictEqual(
            expected,
        );
    });
    test('returns a word cloud dataset from plain text input with arabic alphabet', () => {
        const text = 'أهلاً بالعالم، هذا العالم عالم!';
        const expected = [
            {
                name: 'أهلاً',
                value: 1,
            },
            {
                name: 'بالعالم',
                value: 1,
            },
            {
                name: 'هذا',
                value: 1,
            },
            {
                name: 'العالم',
                value: 1,
            },
            {
                name: 'عالم',
                value: 1,
            },
        ];
        expect(createWordCloudDatasetFromPlainText(text)).toStrictEqual(
            expected,
        );
    });
    test('returns a word cloud dataset from plain text input with hebrew alphabet', () => {
        const text = 'שלום עולם, העולם הזה הוא עולם!';
        const expected = [
            {
                name: 'שלום',
                value: 1,
            },
            {
                name: 'עולם',
                value: 2,
            },
            {
                name: 'העולם',
                value: 1,
            },
            {
                name: 'הזה',
                value: 1,
            },
            {
                name: 'הוא',
                value: 1,
            },
        ];
        expect(createWordCloudDatasetFromPlainText(text)).toStrictEqual(
            expected,
        );
    });
    test('returns a word cloud dataset from a plain text input with a formatter callback', () => {
        const text = 'Hello, world !';
        const expectedUC = [
            {
                name: 'HELLO',
                value: 1,
            },
            {
                name: 'WORLD',
                value: 1,
            },
        ];
        const expectedLC = [
            {
                name: 'hello',
                value: 1,
            },
            {
                name: 'world',
                value: 1,
            },
        ];
        function formatterUC(w) {
            return w.toUpperCase();
        }
        function formatterLC(w) {
            return w.toLowerCase();
        }

        expect(
            createWordCloudDatasetFromPlainText(text, formatterUC),
        ).toStrictEqual(expectedUC);
        expect(
            createWordCloudDatasetFromPlainText(text, formatterLC),
        ).toStrictEqual(expectedLC);
    });
});

describe('assignStackRatios', () => {
    const ds = [
        {
            name: 'A',
            series: [1, 2, 3],
            stackRatio: 0.5,
        },
        {
            name: 'B',
            series: [1, 2, 3],
        },
        {
            name: 'C',
            series: [1, 2, 3],
        },
    ];

    const expectedResult = [
        {
            name: 'A',
            series: [1, 2, 3],
            stackRatio: 0.5,
            cumulatedStackRatio: 0.5,
            stackIndex: 0,
        },
        {
            name: 'B',
            series: [1, 2, 3],
            stackRatio: 0.25,
            cumulatedStackRatio: 0.75,
            stackIndex: 1,
        },
        {
            name: 'C',
            series: [1, 2, 3],
            stackRatio: 0.25,
            cumulatedStackRatio: 1,
            stackIndex: 2,
        },
    ];

    const dsEmpty = [
        {
            name: 'A',
            series: [1, 2, 3],
        },
        {
            name: 'A',
            series: [1, 2, 3],
        },
    ];

    const expectedResultEmpty = [
        {
            name: 'A',
            series: [1, 2, 3],
            stackRatio: 0.5,
            cumulatedStackRatio: 0.5,
            stackIndex: 0,
        },
        {
            name: 'A',
            series: [1, 2, 3],
            stackRatio: 0.5,
            cumulatedStackRatio: 1,
            stackIndex: 1,
        },
    ];

    test('sets stackRatios and cumulatedStackRatios to all datapoints', () => {
        expect(assignStackRatios(ds)).toStrictEqual(expectedResult);
        expect(assignStackRatios(dsEmpty)).toStrictEqual(expectedResultEmpty);
    });
});

describe('getPathLengthFromCoordinates', () => {
    const straightLine = 'M 0 0 10 0';
    test('returns a path length from coordinates', () => {
        expect(getPathLengthFromCoordinates(straightLine)).toBe(10);
    });

    const hypothenuse = 'M 0 0 10 10';
    test('returns hypothenuse length', () => {
        expect(getPathLengthFromCoordinates(hypothenuse)).toBe(
            14.142135623730951,
        );
    });
});

describe('translateSize', () => {
    test('returns a translated dimension', () => {
        expect(
            translateSize({
                relator: 1000,
                adjuster: 500,
                source: 20,
                fallback: 10,
            }),
        ).toBe(24);

        expect(
            translateSize({
                relator: 1000,
                adjuster: 500,
                source: 20,
                fallback: 10,
                max: 12,
            }),
        ).toBe(12);

        expect(
            translateSize({
                relator: -100,
                adjuster: 500,
                source: 10,
                fallback: 5,
            }),
        ).toBe(5);
    });
});

describe('sumSeries', () => {
    const items = [
        { series: [1, 1, 1] },
        { series: [1, 1, 1] },
        { series: [1, 1, null] },
        { series: [1, 1, undefined] },
        { series: [1, 1, NaN] },
        { series: [0, 0, Infinity] },
        { series: [0, 0, -Infinity] },
        { series: [1, 1] },
        { series: [null, undefined, NaN, Infinity, -Infinity] },
    ];

    test('return an array if sums', () => {
        expect(sumSeries(items)).toStrictEqual([6, 6, 2]);
        expect(sumSeries([{ series: [] }])).toStrictEqual([]);
    });
});

describe('checkFormatter', () => {
    const params = { value: 12, config: { key: 'configValue' } };
    const expected = `expected${params.value}`;

    const testFunc = ({ value }) => {
        return `expected${value}`;
    };

    const failingFunc = () => {
        throw new Error('ERROR');
    };

    const functionFunc = () => {
        return () => {
            return 1;
        };
    };

    const functionObject = () => {
        return {
            a: 1,
        };
    };

    const functionBool = () => {
        return false;
    };

    test('returns the callback content', () => {
        expect(checkFormatter(testFunc, params)).toStrictEqual({
            isValid: true,
            value: expected,
        });
    });

    test('returns proper values when the callback throws', () => {
        expect(checkFormatter(failingFunc, params)).toStrictEqual({
            isValid: false,
            value: params.value,
        });
    });

    test('returns proper values when the callback returns a function', () => {
        expect(checkFormatter(functionFunc, params)).toStrictEqual({
            isValid: false,
            value: params.value,
        });
    });

    test('returns proper values when the callback returns an object', () => {
        expect(checkFormatter(functionObject, params)).toStrictEqual({
            isValid: false,
            value: params.value,
        });
    });

    test('returns proper values when the callback returns a boolean', () => {
        expect(checkFormatter(functionBool, params)).toStrictEqual({
            isValid: false,
            value: params.value,
        });
    });

    test("handles config object in params but doesn't use it", () => {
        const configTestFunc = ({ value }) => `formatted ${value}`;
        expect(
            checkFormatter(configTestFunc, {
                value: 15,
                config: { key: 'unused' },
            }),
        ).toStrictEqual({
            isValid: true,
            value: 'formatted 15',
        });
    });

    test('handles value as an array and returns a string with line breaks', () => {
        const configTestFunc = ({ value }) => ['formatted', value];
        expect(
            checkFormatter(configTestFunc, {
                value: 15,
                config: { key: 'unused' },
            }),
        ).toStrictEqual({ isValid: true, value: 'formatted\n15' });
    });
});

describe('applyDataLabel', () => {
    const params = { value: 12, config: { key: 'configValue' } };
    const expected = `expected${params.value}`;

    const testFunc = ({ value }) => {
        return `expected${value}`;
    };

    const failingFunc = () => {
        throw new Error('ERROR');
    };

    const functionFunc = () => {
        return () => {
            return 1;
        };
    };

    const functionObject = () => {
        return {
            a: 1,
        };
    };

    const functionBool = () => {
        return false;
    };

    const fallback = 'fallback';

    test('returns the output of the callback', () => {
        expect(
            applyDataLabel(testFunc, params.value, fallback, params.config),
        ).toStrictEqual(expected);

        expect(
            applyDataLabel(failingFunc, params.value, fallback, params.config),
        ).toStrictEqual(fallback);

        expect(
            applyDataLabel(functionFunc, params.value, fallback, params.config),
        ).toStrictEqual(fallback);

        expect(
            applyDataLabel(
                functionObject,
                params.value,
                fallback,
                params.config,
            ),
        ).toStrictEqual(fallback);

        expect(
            applyDataLabel(functionBool, params.value, fallback, params.config),
        ).toStrictEqual(fallback);
    });

    test('handles custom config in applyDataLabel', () => {
        const configFunc = ({ value, config }) =>
            `${config.prefix}${value}${config.suffix}`;
        expect(
            applyDataLabel(configFunc, params.value, fallback, {
                prefix: 'p-',
                suffix: '-s',
            }),
        ).toStrictEqual('p-12-s');
    });
});

describe('hasDeepProperty', () => {
    const obj = {
        attr0: {
            attr1: {
                attr2: {
                    attr3: 'A',
                },
            },
        },
    };
    test('checks if an object as a deep property', () => {
        expect(hasDeepProperty(obj, 'attr0')).toBe(true);
        expect(hasDeepProperty(obj, 'attr0.attr1')).toBe(true);
        expect(hasDeepProperty(obj, 'attr0.attr1.attr2')).toBe(true);
        expect(hasDeepProperty(obj, 'attr0.attr1.attr2.attr3')).toBe(true);
        expect(hasDeepProperty(obj, 'attr0.attr1.attr2.attr3.attr4')).toBe(
            false,
        );
    });
});

describe('sanitizeArray', () => {
    const source0 = [1, 2, 3, NaN, undefined, Infinity, -Infinity, null];
    test('sanitizes an array of numbers', () => {
        expect(sanitizeArray(source0)).toStrictEqual([1, 2, 3, 0, 0, 0, 0, 0]);
    });

    const source1 = [
        {
            values: [1, NaN, undefined, Infinity, -Infinity, null],
            value: [2, NaN, undefined, Infinity, -Infinity, null],
        },
    ];
    test('sanitizes an array of objects where some attributes are arrays of numbers', () => {
        expect(sanitizeArray(source1, ['values, value'])).toStrictEqual([
            {
                value: [2, 0, 0, 0, 0, 0],
                values: [1, 0, 0, 0, 0, 0],
            },
        ]);
    });
    const withNull = [null, 1, null, 2, NaN, undefined, Infinity, -Infinity];
    test('keeps null values', () => {
        expect(sanitizeArray(withNull, [], true)).toStrictEqual([
            null,
            1,
            null,
            2,
            0,
            0,
            0,
            0,
        ]);
    });
});

describe('lightenHexColor', () => {
    test('should lighten a hex color without transparency', () => {
        const result = lightenHexColor('#ff5733', 0.2);
        expect(result).toBe('#ff795c');
    });

    test('should lighten a hex color with transparency', () => {
        const result = lightenHexColor('#ff573380', 0.2);
        expect(result).toBe('#ff795c80');
    });

    test('should return a default color for invalid hex format', () => {
        const result = lightenHexColor('invalid', 0.2);
        expect(result).toBe('#000000');
    });

    test('should lighten a short hex color without transparency', () => {
        const result = lightenHexColor('#f53', 0.3);
        expect(result).toBe('#ff8870');
    });

    test('should lighten a short hex color with transparency', () => {
        const result = lightenHexColor('#f53880', 0.3);
        expect(result).toBe('#f874a6');
    });
});

describe('darkenHexColor', () => {
    test('should lighten a hex color without transparency', () => {
        const result = darkenHexColor('#ff5733', 0.2);
        expect(result).toBe('#cc4629');
    });

    test('should lighten a hex color with transparency', () => {
        const result = darkenHexColor('#ff573380', 0.2);
        expect(result).toBe('#cc462980');
    });

    test('should return a default color for invalid hex format', () => {
        const result = darkenHexColor('invalid', 0.2);
        expect(result).toBe('#000000');
    });

    test('should lighten a short hex color without transparency', () => {
        const result = darkenHexColor('#f53', 0.3);
        expect(result).toBe('#b33c24');
    });

    test('should lighten a short hex color with transparency', () => {
        const result = darkenHexColor('#f53880', 0.3);
        expect(result).toBe('#ac275a');
    });
});

describe('setOpacity', () => {
    test.each(['#123456', '#123456ff', '#12345680', '#12345600'])(
        'sets fractional and integer opacity percentages on %s',
        (color) => {
            expect(setOpacity(color, 12.5)).toBe('#12345620');
            expect(setOpacity(color, 20)).toBe('#12345633');
        },
    );
    test.each(['red', '#abc', 'rgb(255, 0, 0)', 'transparent'])(
        'sets opacity on a normalized slicer color: %s',
        (color) => {
            const normalized = convertColorToHex(color);
            expect(setOpacity(normalized, 20)).toBe(
                `${normalized.slice(0, 7)}33`,
            );
        },
    );
    test('should set an opacity to a simple hex color', () => {
        const result0 = setOpacity('#00FF00', 0);
        expect(result0).toBe('#00FF0000');
        const result1 = setOpacity('#00FF00');
        expect(result1).toBe('#00FF00FF');
        const result2 = setOpacity('#00FF00', 50);
        expect(result2).toBe('#00FF0080');
        const result3 = setOpacity('#00FF00', 33);
        expect(result3).toBe('#00FF0054');
        const result4 = setOpacity('#00FF00', 25);
        expect(result4).toBe('#00FF0040');
        const result5 = setOpacity('#00FF00', 12);
        expect(result5).toBe('#00FF001F');
    });
    test('should override the opacity of a hex color with alpha channel', () => {
        const result = setOpacity('#00FF0080', 100);
        expect(result).toBe('#00FF00FF');
    });
});

describe('getCloserPoint', () => {
    test('should move the point closer to the center given a valid arcSize', () => {
        const result = getCloserPoint(100, 100, 150, 120, 10);
        expect(result.x).toBeCloseTo(140.7, 1);
        expect(result.y).toBeCloseTo(116.3, 1);
    });

    test('should return the same point if the point is at the center', () => {
        const result = getCloserPoint(100, 100, 100, 100, 10);
        expect(result.x).toBe(100);
        expect(result.y).toBe(100);
    });

    test('should barely move the point if arcSize is very small', () => {
        const result = getCloserPoint(100, 100, 150, 120, 0.1);
        expect(result.x).toBeCloseTo(149.9, 1);
        expect(result.y).toBeCloseTo(120, 1);
    });

    test('should move the point significantly if arcSize is large', () => {
        const result = getCloserPoint(100, 100, 150, 120, 40);
        expect(result.x).toBeCloseTo(112.9, 1);
        expect(result.y).toBeCloseTo(105.1, 1);
    });

    test('should not move the point if arcSize is zero', () => {
        const result = getCloserPoint(100, 100, 150, 120, 0);
        expect(result.x).toBe(150);
        expect(result.y).toBe(120);
    });
});

describe('getScaleFactorUsingArcSize', () => {
    beforeEach(() => {
        vi.spyOn(console, 'warn').mockImplementation(() => {});
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    test('should calculate the correct scale factor for a valid arcSize', () => {
        const scaleFactor = getScaleFactorUsingArcSize(100, 100, 150, 120, 10);
        expect(scaleFactor).toBeCloseTo(0.814, 3);
    });

    test('should return a scale factor close to 1 for a very small arcSize', () => {
        const scaleFactor = getScaleFactorUsingArcSize(100, 100, 150, 120, 0.1);
        expect(scaleFactor).toBeCloseTo(0.998, 3);
    });

    test('should return a scale factor of 1 when arcSize is 0', () => {
        const scaleFactor = getScaleFactorUsingArcSize(100, 100, 150, 120, 0);
        expect(scaleFactor).toBe(1);
    });

    test('should correctly calculate the scale factor for a diagonal point', () => {
        const scaleFactor = getScaleFactorUsingArcSize(0, 0, 3, 4, 1);
        expect(scaleFactor).toBeCloseTo(0.8, 1);
    });
});

function degreesToRadians(degrees) {
    return (degrees * Math.PI) / 180;
}

describe('createPolarAreas', () => {
    test('should return an array of paths and middlePoints', () => {
        const series = [0.5, 1.0];
        const center = { x: 100, y: 100 };
        const maxRadius = 50;

        const result = createPolarAreas({ series, center, maxRadius });

        expect(result).toBeInstanceOf(Array);
        expect(result).toHaveLength(series.length);

        result.forEach((item) => {
            expect(item).toHaveProperty('path');
            expect(item).toHaveProperty('middlePoint');
            expect(item.middlePoint).toHaveProperty('x');
            expect(item.middlePoint).toHaveProperty('y');
        });
    });

    test('should calculate correct paths and middlePoints for simple data', () => {
        const series = [0.5, 1.0];
        const center = { x: 100, y: 100 };
        const maxRadius = 50;

        const result = createPolarAreas({ series, center, maxRadius });

        const firstPath = result[0].path;
        const firstMiddlePoint = result[0].middlePoint;
        const firstExpectedRadius = series[0] * maxRadius;

        expect(firstPath).toContain(`M ${center.x} ${center.y}`);
        expect(firstMiddlePoint.x).toBeCloseTo(
            center.x + firstExpectedRadius * Math.cos(degreesToRadians(360)),
        );
        expect(firstMiddlePoint.y).toBeCloseTo(
            center.y + firstExpectedRadius * Math.sin(degreesToRadians(360)),
        );

        const secondPath = result[1].path;
        const secondMiddlePoint = result[1].middlePoint;
        const secondExpectedRadius = series[1] * maxRadius;

        expect(secondPath).toContain(`M ${center.x} ${center.y}`);
        expect(secondMiddlePoint.x).toBeCloseTo(
            center.x + secondExpectedRadius * Math.cos(degreesToRadians(180)),
        );
        expect(secondMiddlePoint.y).toBeCloseTo(
            center.y + secondExpectedRadius * Math.sin(degreesToRadians(180)),
        );
    });

    test('should handle an empty series array', () => {
        const series = [];
        const center = { x: 100, y: 100 };
        const maxRadius = 50;

        const result = createPolarAreas({ series, center, maxRadius });

        expect(result).toBeInstanceOf(Array);
        expect(result).toHaveLength(0);
    });

    test('should handle a series with a single segment', () => {
        const series = [1.0];
        const center = { x: 100, y: 100 };
        const maxRadius = 50;

        const result = createPolarAreas({ series, center, maxRadius });

        expect(result).toHaveLength(1);
        const segment = result[0];

        expect(segment.path).toContain(`M ${center.x} ${center.y}`);
        expect(segment.middlePoint.x).toBeCloseTo(
            center.x + maxRadius * Math.cos(degreesToRadians(90)),
        );
        expect(segment.middlePoint.y).toBeCloseTo(
            center.y + maxRadius * Math.sin(degreesToRadians(90)),
        );
    });

    test('should calculate angles correctly for multiple segments', () => {
        const series = [0.5, 0.25, 0.75];
        const center = { x: 100, y: 100 };
        const maxRadius = 50;
        const anglePerSegment = 360 / series.length;

        const result = createPolarAreas({ series, center, maxRadius });

        result.forEach((segment, index) => {
            const startAngle = index * anglePerSegment - 90;
            const expectedMiddleAngle = degreesToRadians(
                startAngle + anglePerSegment / 2,
            );

            const expectedRadius = series[index] * maxRadius;
            const expectedX =
                center.x + expectedRadius * Math.cos(expectedMiddleAngle);
            const expectedY =
                center.y + expectedRadius * Math.sin(expectedMiddleAngle);

            expect(segment.middlePoint.x).toBeCloseTo(expectedX);
            expect(segment.middlePoint.y).toBeCloseTo(expectedY);
        });
    });
});

describe('largestTriangleThreeBucketsArray', () => {
    const series = [
        74, 30, 76, 35, 98, 60, 83, 7, 14, 9, 28, 19, 50, 51, 58, 91, 93, 69,
        13, 65, 84, 56, 86, 40, 36, 12, 49, 37, 79, 36, 95, 58, 7, 27, 53, 34,
        74, 65, 85, 54, 30, 69, 41, 62, 57, 60, 32, 38, 8, 47, 58, 91, 99, 80,
        94, 69, 11, 27, 58, 5, 64, 42, 93, 9, 7, 81, 15, 15, 36, 41, 37, 19, 5,
        76, 78, 90, 77, 4, 63, 11, 94, 77, 45, 41, 83, 34, 12, 100, 11, 80, 61,
        13, 45, 6, 17, 62, 7, 3, 48, 92,
    ];
    test('should downsample an array of numbers', () => {
        expect(
            largestTriangleThreeBucketsArray({
                data: series,
                threshold: 50,
            }),
        ).toStrictEqual([
            74, 30, 98, 83, 7, 9, 50, 58, 93, 13, 84, 86, 40, 12, 79, 95, 7, 53,
            34, 85, 30, 69, 57, 32, 8, 91, 99, 94, 11, 5, 64, 9, 81, 15, 41, 19,
            5, 90, 4, 11, 94, 45, 83, 12, 80, 13, 45, 62, 3, 92,
        ]);
        expect(
            largestTriangleThreeBucketsArray({
                data: series,
                threshold: 20,
            }),
        ).toStrictEqual([
            74, 98, 7, 91, 13, 86, 7, 85, 30, 8, 99, 11, 93, 15, 90, 4, 100, 11,
            3, 92,
        ]);
        expect(
            largestTriangleThreeBucketsArray({
                data: series,
                threshold: 10,
            }),
        ).toStrictEqual([74, 7, 93, 12, 85, 5, 93, 4, 3, 92]);
    });
    test('should start downsampled series with first value of the source', () => {
        expect(
            largestTriangleThreeBucketsArray({
                data: series,
                threshold: 50,
            })[0],
        ).toBe(series[0]);
    });
    test('should end downsampled series with last value of the source', () => {
        expect(
            largestTriangleThreeBucketsArray({
                data: series,
                threshold: 50,
            }).at(-1),
        ).toBe(series.at(-1));
    });
});

describe('LTTB conformance with the reference algorithm', () => {
    // Port of the reference implementation (Steinarsson, 2013,
    // sveinn-steinarsson/flot-downsample). data: Array<[x, y]>
    function referenceLttb(data, threshold) {
        const n = data.length;
        const every = (n - 2) / (threshold - 2);
        const out = [0];
        let a = 0;
        for (let i = 0; i < threshold - 2; i += 1) {
            let avgX = 0;
            let avgY = 0;
            const avgStart = Math.floor((i + 1) * every) + 1;
            const avgEnd = Math.min(Math.floor((i + 2) * every) + 1, n);
            for (let k = avgStart; k < avgEnd; k += 1) {
                avgX += data[k][0];
                avgY += data[k][1];
            }
            avgX /= avgEnd - avgStart;
            avgY /= avgEnd - avgStart;
            const rangeStart = Math.floor(i * every) + 1;
            const rangeEnd = Math.floor((i + 1) * every) + 1;
            const [ax, ay] = data[a];
            let maxArea = -1;
            let next;
            for (let j = rangeStart; j < rangeEnd; j += 1) {
                const area =
                    Math.abs(
                        (ax - avgX) * (data[j][1] - ay) -
                            (ax - data[j][0]) * (avgY - ay),
                    ) * 0.5;
                if (area > maxArea) {
                    maxArea = area;
                    next = j;
                }
            }
            out.push(next);
            a = next;
        }
        out.push(n - 1);
        return out;
    }

    let seed = 42;
    const rand = () =>
        (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;

    const cases = [];
    for (const length of [5, 37, 999, 9531]) {
        const ys = Array.from(
            { length },
            () => Math.round((rand() * 200 - 100) * 100) / 100,
        );
        const points = ys.map((y, i) => ({ x: i * 3 + rand(), y }));
        for (const threshold of [3, 4, 10, 50, 1500, length - 1]) {
            if (threshold >= 3 && threshold < length) {
                cases.push({ ys, points, threshold });
            }
        }
    }

    test('array, indices and objects variants match the reference', () => {
        cases.forEach(({ ys, threshold }) => {
            const expected = referenceLttb(
                ys.map((y, i) => [i, y]),
                threshold,
            );
            const objects = ys.map((value, i) => ({ name: `p${i}`, value }));
            expect(
                largestTriangleThreeBucketsArrayIndices({
                    data: ys,
                    threshold,
                }),
            ).toEqual(expected);
            expect(
                largestTriangleThreeBucketsArray({ data: ys, threshold }),
            ).toEqual(expected.map((i) => ys[i]));
            expect(
                largestTriangleThreeBucketsArrayObjects({
                    data: objects,
                    threshold,
                }),
            ).toEqual(expected.map((i) => objects[i]));
        });
    });

    test('coordinates variant matches the reference', () => {
        cases.forEach(({ points, threshold }) => {
            const expected = referenceLttb(
                points.map(({ x, y }) => [x, y]),
                threshold,
            );
            expect(
                largestTriangleThreeBuckets({ data: points, threshold }),
            ).toEqual(expected.map((i) => points[i]));
        });
    });

    test('returns exactly threshold distinct ascending indices', () => {
        cases.forEach(({ ys, threshold }) => {
            const indices = largestTriangleThreeBucketsArrayIndices({
                data: ys,
                threshold,
            });
            expect(indices).toHaveLength(threshold);
            indices.slice(1).forEach((index, i) => {
                expect(index).toBeGreaterThan(indices[i]);
            });
        });
    });

    test('keeps a single-point spike', () => {
        const data = Array.from({ length: 9531 }, (_, i) =>
            i === 8000 ? 45 : 18 + 6 * Math.sin((i / 1440) * Math.PI * 2),
        );
        [50, 200, 1500, 5000].forEach((threshold) => {
            expect(
                largestTriangleThreeBucketsArrayIndices({ data, threshold }),
            ).toContain(8000);
        });
    });

    test('ignores non-finite values and stays within buckets', () => {
        const data = Array.from({ length: 100 }, (_, i) =>
            i % 10 === 3 ? null : i % 17 === 0 ? NaN : Math.sin(i / 5),
        );
        const indices = largestTriangleThreeBucketsArrayIndices({
            data,
            threshold: 20,
        });
        expect(indices).toHaveLength(20);
        expect(new Set(indices).size).toBe(20);
        indices.slice(1, -1).forEach((index) => {
            expect(Number.isFinite(data[index])).toBe(true);
        });

        const allNull = Array(50).fill(null);
        expect(
            largestTriangleThreeBucketsArrayIndices({
                data: allNull,
                threshold: 10,
            }),
        ).toHaveLength(10);
    });
});

describe('largestTriangleThreeBucketsArrayIndices', () => {
    const series = Array.from({ length: 200 }, (_, i) =>
        Math.round(50 + 40 * Math.sin(i / 7) + (i % 5)),
    );

    test('returns source indices matching largestTriangleThreeBucketsArray', () => {
        [3, 10, 20, 50, 199].forEach((threshold) => {
            const indices = largestTriangleThreeBucketsArrayIndices({
                data: series,
                threshold,
            });
            expect(indices.map((i) => series[i])).toStrictEqual(
                largestTriangleThreeBucketsArray({ data: series, threshold }),
            );
        });
    });

    test('starts with the first and ends with the last source index', () => {
        const indices = largestTriangleThreeBucketsArrayIndices({
            data: series,
            threshold: 50,
        });
        expect(indices).toHaveLength(50);
        expect(indices[0]).toBe(0);
        expect(indices.at(-1)).toBe(series.length - 1);
    });

    test('returns identity indices when no downsampling applies', () => {
        expect(
            largestTriangleThreeBucketsArrayIndices({
                data: [1, 2, 3],
                threshold: 10,
            }),
        ).toEqual([0, 1, 2]);
        expect(
            largestTriangleThreeBucketsArrayIndices({
                data: [1, 2, 3, 4],
                threshold: 2,
            }),
        ).toEqual([0, 1, 2, 3]);
    });

    test('keeps real source indices on constant series', () => {
        const flat = Array(100).fill(5);
        const indices = largestTriangleThreeBucketsArrayIndices({
            data: flat,
            threshold: 10,
        });
        expect(indices[0]).toBe(0);
        expect(indices.at(-1)).toBe(99);
        expect(indices[5]).toBeGreaterThan(40);
    });
});

describe('downsampleLabelsWithSeries', () => {
    const length = 1000;
    const series = Array.from({ length }, (_, i) =>
        Math.round(100 * Math.sin(i / 13) + (i % 7)),
    );
    const values = Array.from({ length }, (_, i) => 1_700_000_000_000 + i);

    test('returns values untouched when not downsampled', () => {
        expect(
            downsampleLabelsWithSeries({
                values,
                seriesList: [series],
                threshold: 5000,
            }),
        ).toBe(values);
        expect(
            downsampleLabelsWithSeries({
                values: undefined,
                seriesList: [series],
                threshold: 10,
            }),
        ).toBe(undefined);
    });

    test('aligns labels with the downsampled series across the whole range', () => {
        const threshold = 100;
        const labels = downsampleLabelsWithSeries({
            values,
            seriesList: [series],
            threshold,
        });
        const indices = largestTriangleThreeBucketsArrayIndices({
            data: series,
            threshold,
        });
        expect(labels).toHaveLength(threshold);
        expect(labels).toEqual(indices.map((i) => values[i]));
        expect(labels[0]).toBe(values[0]);
        expect(labels.at(-1)).toBe(values.at(-1));
    });

    test('uses the longest series as reference', () => {
        const short = series.slice(0, 50);
        const labels = downsampleLabelsWithSeries({
            values,
            seriesList: [short, series],
            threshold: 100,
        });
        expect(labels).toHaveLength(100);
        expect(labels.at(-1)).toBe(values.at(-1));
    });

    test('uses the provided indices resolver', () => {
        const getIndices = vi.fn(() => [0, 500, 999]);
        expect(
            downsampleLabelsWithSeries({
                values,
                seriesList: [series],
                threshold: 3,
                getIndices,
            }),
        ).toEqual([values[0], values[500], values[999]]);
        expect(getIndices).toHaveBeenCalledWith({ data: series, threshold: 3 });
    });
});

describe('largestTriangleThreeBuckets', () => {
    const series = [
        { x: 12, y: 27 },
        { x: 7, y: 22 },
        { x: 13, y: 12 },
        { x: 11, y: 39 },
        { x: 3, y: -6 },
        { x: 0, y: 8 },
        { x: 19, y: 2 },
        { x: 98, y: 18 },
        { x: 66, y: 33 },
        { x: 12, y: 7 },
        { x: 22, y: 6 },
        { x: 1, y: 19 },
        { x: -20, y: 29 },
        { x: 16, y: 7 },
        { x: 12, y: 44 },
        { x: 16, y: 23 },
        { x: -16, y: -23 },
        { x: 2, y: -6 },
        { x: 1, y: -12 },
        { x: 20, y: 19 },
    ];
    test('should downsample an array of coordinates', () => {
        expect(
            largestTriangleThreeBuckets({
                data: series,
                threshold: 10,
            }),
        ).toStrictEqual([
            { x: 12, y: 27 },
            { x: 13, y: 12 },
            { x: 11, y: 39 },
            { x: 0, y: 8 },
            { x: 98, y: 18 },
            { x: 22, y: 6 },
            { x: -20, y: 29 },
            { x: 12, y: 44 },
            { x: -16, y: -23 },
            { x: 20, y: 19 },
        ]);
    });
    test('should start downsampled series with first coordinates', () => {
        expect(
            largestTriangleThreeBuckets({
                data: series,
                threshold: 10,
            })[0],
        ).toStrictEqual(series[0]);
    });
    test('should end downsampled series with last coordinates', () => {
        expect(
            largestTriangleThreeBuckets({
                data: series,
                threshold: 10,
            }).at(-1),
        ).toStrictEqual(series.at(-1));
    });
});

describe('forceValidValue', () => {
    test('should convert invalid values to zero', () => {
        expect(forceValidValue(undefined)).toBe(0);
        expect(forceValidValue(null)).toBe(0);
        expect(forceValidValue(NaN)).toBe(0);
        expect(forceValidValue(Infinity)).toBe(0);
        expect(forceValidValue(-Infinity)).toBe(0);
    });
    test('should convert invalid values to custom fallback', () => {
        expect(forceValidValue(undefined, 1)).toBe(1);
        expect(forceValidValue(null, 1)).toBe(1);
        expect(forceValidValue(NaN, 1)).toBe(1);
        expect(forceValidValue(Infinity, 1)).toBe(1);
        expect(forceValidValue(-Infinity, 1)).toBe(1);
    });
});

describe('createHalfCircleArc', () => {
    test('should return a valid path for 0% (no arc)', () => {
        const result = createHalfCircleArc({
            radius: 50,
            centerX: 100,
            centerY: 100,
            percentage: 0,
        });

        expect(result).toBe(`M 100,100 L 50,100 A 50,50 0 0 1 50,100 Z`);
    });

    test('should return a valid path for 100% (full half-circle)', () => {
        const result = createHalfCircleArc({
            radius: 50,
            centerX: 100,
            centerY: 100,
            percentage: 1,
        });

        expect(result).toBe(`M 100,100 L 50,100 A 50,50 0 0 1 150,100 Z`);
    });

    test('should return a valid path for 50% (half of the half-circle)', () => {
        const result = createHalfCircleArc({
            radius: 50,
            centerX: 100,
            centerY: 100,
            percentage: 0.5,
        });

        expect(result).toBe(`M 100,100 L 50,100 A 50,50 0 0 1 100,50 Z`);
    });

    test('should return a valid path for a small percentage (10%)', () => {
        const result = createHalfCircleArc({
            radius: 50,
            centerX: 100,
            centerY: 100,
            percentage: 0.1,
        });

        const expectedEndX = 100 - 50 * Math.cos(0.1 * Math.PI);
        const expectedEndY = 100 - 50 * Math.sin(0.1 * Math.PI);

        expect(result).toBe(
            `M 100,100 L 50,100 A 50,50 0 0 1 ${expectedEndX},${expectedEndY} Z`,
        );
    });

    test('should clamp percentage to 0 if a negative value is passed', () => {
        const result = createHalfCircleArc({
            radius: 50,
            centerX: 100,
            centerY: 100,
            percentage: -0.5,
        });

        expect(result).toBe(`M 100,100 L 50,100 A 50,50 0 0 1 50,100 Z`);
    });

    test('should clamp percentage to 1 if a value greater than 1 is passed', () => {
        const result = createHalfCircleArc({
            radius: 50,
            centerX: 100,
            centerY: 100,
            percentage: 1.5,
        });

        expect(result).toBe(`M 100,100 L 50,100 A 50,50 0 0 1 150,100 Z`);
    });

    test('should work with a large radius', () => {
        const result = createHalfCircleArc({
            radius: 100,
            centerX: 200,
            centerY: 200,
            percentage: 0.5,
        });

        expect(result).toBe(`M 200,200 L 100,200 A 100,100 0 0 1 200,100 Z`);
    });

    test('should handle different center coordinates', () => {
        const result = createHalfCircleArc({
            radius: 50,
            centerX: 150,
            centerY: 150,
            percentage: 0.5,
        });

        expect(result).toBe(`M 150,150 L 100,150 A 50,50 0 0 1 150,100 Z`);
    });

    test('should handle very small percentages close to 0', () => {
        const result = createHalfCircleArc({
            radius: 50,
            centerX: 100,
            centerY: 100,
            percentage: 0.01,
        });

        const expectedEndX = 100 - 50 * Math.cos(0.01 * Math.PI);
        const expectedEndY = 100 - 50 * Math.sin(0.01 * Math.PI);

        expect(result).toBe(
            `M 100,100 L 50,100 A 50,50 0 0 1 ${expectedEndX},${expectedEndY} Z`,
        );
    });
});

describe('placeHTMLElementAtSVGCoordinates', () => {
    const createMockSVGElement = () => ({
        createSVGPoint: () => {
            const point = { x: 0, y: 0 };
            point.matrixTransform = vi.fn(() => {
                return { x: point.x, y: point.y };
            });
            return point;
        },
        getScreenCTM: vi.fn(() => ({
            a: 1,
            b: 0,
            c: 0,
            d: 1,
            e: 0,
            f: 0,
        })),
        getBoundingClientRect: vi.fn(() => ({
            left: 50,
            top: 50,
            right: 550,
            bottom: 550,
            width: 500,
            height: 500,
        })),
    });

    const createMockHTMLElement = (width = 50, height = 20) => ({
        getBoundingClientRect: vi.fn(() => {
            return {
                width,
                height,
                left: 0,
                top: 0,
                right: width || 50,
                bottom: height || 20,
            };
        }),
    });

    test('returns default position when no elements are provided', () => {
        const result = placeHTMLElementAtSVGCoordinates({
            svgElement: null,
            x: 100,
            y: 100,
            element: null,
        });
        expect(result).toEqual({ top: 0, left: 0 });
    });

    test('centers the element within the SVG correctly', () => {
        const svgMock = createMockSVGElement();
        const elementMock = createMockHTMLElement();
        const result = placeHTMLElementAtSVGCoordinates({
            svgElement: svgMock,
            x: 250,
            y: 250,
            element: elementMock,
        });
        expect(result).toEqual({ top: 230, left: 225 });
    });

    test('shifts right if element overflows left boundary', () => {
        const svgMock = createMockSVGElement();
        const elementMock = createMockHTMLElement(100, 40);
        const result = placeHTMLElementAtSVGCoordinates({
            svgElement: svgMock,
            x: 0,
            y: 250,
            element: elementMock,
        });
        expect(result.left).toBe(0);
    });

    test('shifts left if element overflows right boundary', () => {
        const svgMock = createMockSVGElement();
        const elementMock = createMockHTMLElement(100, 40);
        const result = placeHTMLElementAtSVGCoordinates({
            svgElement: svgMock,
            x: 490,
            y: 250,
            element: elementMock,
        });
        expect(result.left).toBe(390);
    });

    test('shifts down if element overflows top boundary', () => {
        const svgMock = createMockSVGElement();
        const elementMock = createMockHTMLElement(50, 50);
        const result = placeHTMLElementAtSVGCoordinates({
            svgElement: svgMock,
            x: 250,
            y: 0,
            element: elementMock,
            offsetY: 5,
        });
        expect(result.top).toBe(5);
    });

    test('adjusts for bottom overflow correctly', () => {
        const svgMock = createMockSVGElement();
        const elementMock = createMockHTMLElement(50, 60);
        const result = placeHTMLElementAtSVGCoordinates({
            svgElement: svgMock,
            x: 250,
            y: 490,
            element: elementMock,
            offsetY: 10,
        });
        expect(result.top).toBe(420);
    });
});

describe('getAreaSegments', () => {
    test('returns empty array for empty input', () => {
        expect(getAreaSegments([])).toEqual([]);
    });

    test('returns one segment for all valid points', () => {
        const points = [
            { x: 1, y: 2, value: 1 },
            { x: 2, y: 3, value: 2 },
            { x: 3, y: 4, value: 3 },
        ];
        expect(getAreaSegments(points)).toEqual([points]);
    });

    test('splits at value null', () => {
        const points = [
            { x: 1, y: 2, value: 1 },
            { x: 2, y: 3, value: null },
            { x: 3, y: 4, value: 3 },
            { x: 4, y: 5, value: 4 },
        ];
        expect(getAreaSegments(points)).toEqual([
            [points[0]],
            [points[2], points[3]],
        ]);
    });

    test('splits at undefined, NaN x, or NaN y', () => {
        const points = [
            { x: 1, y: 2, value: 1 },
            undefined,
            { x: 2, y: 3, value: 2 },
            { x: NaN, y: 5, value: 3 },
            { x: 4, y: 5, value: 4 },
            { x: 5, y: NaN, value: 5 },
            { x: 6, y: 7, value: 6 },
        ];
        expect(getAreaSegments(points)).toEqual([
            [points[0]],
            [points[2]],
            [points[4]],
            [points[6]],
        ]);
    });

    test('handles multiple consecutive invalid points', () => {
        const points = [
            { x: 1, y: 2, value: 1 },
            { x: 2, y: 3, value: null },
            undefined,
            { x: 3, y: 4, value: 2 },
        ];
        expect(getAreaSegments(points)).toEqual([[points[0]], [points[3]]]);
    });

    test('returns no segment for all invalid points', () => {
        const points = [
            { x: 1, y: 2, value: null },
            undefined,
            { x: NaN, y: 2, value: 2 },
            { x: 1, y: NaN, value: 2 },
        ];
        expect(getAreaSegments(points)).toEqual([]);
    });

    test('segment must be at least length 1 (single point is valid)', () => {
        const points = [
            { x: 1, y: 2, value: 1 },
            { x: 2, y: 3, value: null },
            { x: 3, y: 4, value: 2 },
        ];
        expect(getAreaSegments(points)).toEqual([[points[0]], [points[2]]]);
    });

    test('works if last point is invalid', () => {
        const points = [
            { x: 1, y: 2, value: 1 },
            { x: 2, y: 3, value: 2 },
            { x: 3, y: 4, value: null },
        ];
        expect(getAreaSegments(points)).toEqual([[points[0], points[1]]]);
    });

    test('works if first point is invalid', () => {
        const points = [
            { x: 1, y: 2, value: null },
            { x: 2, y: 3, value: 2 },
            { x: 3, y: 4, value: 3 },
        ];
        expect(getAreaSegments(points)).toEqual([[points[1], points[2]]]);
    });

    test('works if valid segment is at the end', () => {
        const points = [
            { x: 1, y: 2, value: null },
            { x: 2, y: 3, value: null },
            { x: 3, y: 4, value: 3 },
        ];
        expect(getAreaSegments(points)).toEqual([[points[2]]]);
    });
});

describe('createAreaWithCuts', () => {
    test('returns default string for empty input', () => {
        expect(createAreaWithCuts([], 100)).toBe('-10,-10,,-10,-10');
    });

    test('returns default string if first plot is falsy', () => {
        expect(createAreaWithCuts([null, { x: 1, y: 2, value: 1 }], 100)).toBe(
            '-10,-10,,-10,-10',
        );
    });

    test('returns empty string for no valid segments', () => {
        const plots = [
            { x: 1, y: 2, value: null },
            { x: NaN, y: 2, value: 1 },
        ];
        expect(createAreaWithCuts(plots, 100)).toBe('');
    });

    test('returns area string for all valid points', () => {
        const plots = [
            { x: 1, y: 10, value: 1 },
            { x: 2, y: 20, value: 2 },
            { x: 3, y: 30, value: 3 },
        ];
        const expected = [1, 100, '1,10 ', '2,20 ', '3,30 ', 3, 100].toString();
        expect(createAreaWithCuts(plots, 100)).toBe(expected);
    });

    test('handles a cut in the middle', () => {
        const plots = [
            { x: 1, y: 10, value: 1 },
            { x: 2, y: 20, value: null },
            { x: 3, y: 30, value: 3 },
        ];
        const expectedA = [1, 100, '1,10 ', 1, 100].toString();
        const expectedB = [3, 100, '3,30 ', 3, 100].toString();
        expect(createAreaWithCuts(plots, 100)).toBe(
            `${expectedA};${expectedB}`,
        );
    });

    test('handles multiple cuts', () => {
        const plots = [
            { x: 1, y: 10, value: 1 },
            { x: 2, y: 20, value: null },
            { x: 3, y: 30, value: 3 },
            { x: 4, y: 40, value: null },
            { x: 5, y: 50, value: 5 },
        ];
        const segA = [1, 100, '1,10 ', 1, 100].toString();
        const segB = [3, 100, '3,30 ', 3, 100].toString();
        const segC = [5, 100, '5,50 ', 5, 100].toString();
        expect(createAreaWithCuts(plots, 100)).toBe(`${segA};${segB};${segC}`);
    });

    test('handles valid points at the end after invalids', () => {
        const plots = [
            { x: 1, y: 10, value: null },
            { x: 2, y: 20, value: null },
            { x: 3, y: 30, value: 3 },
        ];
        const expected = [3, 100, '3,30 ', 3, 100].toString();
        expect(createAreaWithCuts(plots, 100)).toBe(expected);
    });

    test('handles valid points at the beginning before invalids', () => {
        const plots = [
            { x: 1, y: 10, value: 1 },
            { x: 2, y: 20, value: null },
            { x: 3, y: 30, value: null },
        ];
        const expected = [1, 100, '1,10 ', 1, 100].toString();
        expect(createAreaWithCuts(plots, 100)).toBe(expected);
    });

    test('handles segments of length 1', () => {
        const plots = [
            { x: 1, y: 10, value: 1 },
            { x: 2, y: 20, value: null },
            { x: 3, y: 30, value: 3 },
        ];
        const expectedA = [1, 100, '1,10 ', 1, 100].toString();
        const expectedB = [3, 100, '3,30 ', 3, 100].toString();
        expect(createAreaWithCuts(plots, 100)).toBe(
            `${expectedA};${expectedB}`,
        );
    });

    test('handles NaN x or y as cut', () => {
        const plots = [
            { x: 1, y: 10, value: 1 },
            { x: NaN, y: 20, value: 2 },
            { x: 3, y: NaN, value: 3 },
            { x: 4, y: 40, value: 4 },
        ];
        const expectedA = [1, 100, '1,10 ', 1, 100].toString();
        const expectedB = [4, 100, '4,40 ', 4, 100].toString();
        expect(createAreaWithCuts(plots, 100)).toBe(
            `${expectedA};${expectedB}`,
        );
    });

    test('handles all invalid plots', () => {
        const plots = [
            { x: 1, y: 10, value: null },
            { x: 2, y: 20, value: undefined },
        ];
        expect(createAreaWithCuts(plots, 100)).toBe('');
    });
});

describe('createIndividualArea', () => {
    test('returns default string for empty input', () => {
        expect(createIndividualArea([], 100)).toBe('-10,-10,,-10,-10');
    });

    test('returns correct path if first plot is falsy but a valid plot exists', () => {
        expect(
            createIndividualArea([null, { x: 1, y: 2, value: 1 }], 100),
        ).toBe([1, 100, '1,2 ', 1, 100].toString());
    });

    test('returns default string if all plots are falsy', () => {
        expect(createIndividualArea([null, undefined], 100)).toBe(
            '-10,-10,,-10,-10',
        );
    });

    test('returns correct path for all valid points', () => {
        const plots = [
            { x: 1, y: 10, value: 1 },
            { x: 2, y: 20, value: 2 },
            { x: 3, y: 30, value: 3 },
        ];
        const expected = [1, 100, '1,10 ', '2,20 ', '3,30 ', 3, 100].toString();
        expect(createIndividualArea(plots, 100)).toBe(expected);
    });

    test('ignores falsy plots in the middle', () => {
        const plots = [
            { x: 1, y: 10, value: 1 },
            null,
            { x: 2, y: 20, value: 2 },
            undefined,
            { x: 3, y: 30, value: 3 },
        ];
        const expected = [1, 100, '1,10 ', '2,20 ', '3,30 ', 3, 100].toString();
        expect(createIndividualArea(plots, 100)).toBe(expected);
    });

    test('works for single valid plot', () => {
        const plots = [{ x: 1, y: 10, value: 1 }];
        const expected = [1, 100, '1,10 ', 1, 100].toString();
        expect(createIndividualArea(plots, 100)).toBe(expected);
    });

    test('works for two valid plots', () => {
        const plots = [
            { x: 1, y: 10, value: 1 },
            { x: 2, y: 20, value: 2 },
        ];
        const expected = [1, 100, '1,10 ', '2,20 ', 2, 100].toString();
        expect(createIndividualArea(plots, 100)).toBe(expected);
    });

    test('uses first and last valid plot for start and end', () => {
        const plots = [
            null,
            { x: 2, y: 20, value: 2 },
            undefined,
            { x: 3, y: 30, value: 3 },
            null,
        ];
        const expected = [2, 100, '2,20 ', '3,30 ', 3, 100].toString();
        expect(createIndividualArea(plots, 100)).toBe(expected);
    });

    test('returns default string if only falsy in plots', () => {
        const plots = [null, undefined, false];
        expect(createIndividualArea(plots, 100)).toBe('-10,-10,,-10,-10');
    });
});

describe('createIndividualAreaWithCuts', () => {
    test('returns default string for empty input', () => {
        expect(createIndividualAreaWithCuts([], 100)).toBe('-10,-10,,-10,-10');
    });

    test('returns default string if first plot is falsy', () => {
        expect(
            createIndividualAreaWithCuts([null, { x: 1, y: 2, value: 1 }], 100),
        ).toBe('-10,-10,,-10,-10');
    });

    test('returns empty string for no valid segments', () => {
        const plots = [
            { x: 1, y: 10, value: null },
            { x: NaN, y: 2, value: 1 },
            undefined,
            { x: 3, y: 30, value: null },
        ];
        expect(createIndividualAreaWithCuts(plots, 100)).toBe('');
    });

    test('returns area string for all valid points', () => {
        const plots = [
            { x: 1, y: 10, value: 1 },
            { x: 2, y: 20, value: 2 },
            { x: 3, y: 30, value: 3 },
        ];
        const expected = [1, 100, '1,10 ', '2,20 ', '3,30 ', 3, 100].toString();
        expect(createIndividualAreaWithCuts(plots, 100)).toBe(expected);
    });

    test('returns correct string for a cut in the middle', () => {
        const plots = [
            { x: 1, y: 10, value: 1 },
            { x: 2, y: 20, value: null },
            { x: 3, y: 30, value: 3 },
        ];
        const segA = [1, 100, '1,10 ', 1, 100].toString();
        const segB = [3, 100, '3,30 ', 3, 100].toString();
        expect(createIndividualAreaWithCuts(plots, 100)).toBe(
            `${segA};${segB}`,
        );
    });

    test('returns correct string for multiple cuts', () => {
        const plots = [
            { x: 1, y: 10, value: 1 },
            { x: 2, y: 20, value: null },
            { x: 3, y: 30, value: 3 },
            { x: 4, y: 40, value: null },
            { x: 5, y: 50, value: 5 },
        ];
        const segA = [1, 100, '1,10 ', 1, 100].toString();
        const segB = [3, 100, '3,30 ', 3, 100].toString();
        const segC = [5, 100, '5,50 ', 5, 100].toString();
        expect(createIndividualAreaWithCuts(plots, 100)).toBe(
            `${segA};${segB};${segC}`,
        );
    });

    test('returns correct string when valid segment is at the end', () => {
        const plots = [
            { x: 1, y: 10, value: null },
            { x: 2, y: 20, value: null },
            { x: 3, y: 30, value: 3 },
        ];
        const expected = [3, 100, '3,30 ', 3, 100].toString();
        expect(createIndividualAreaWithCuts(plots, 100)).toBe(expected);
    });

    test('returns correct string when valid segment is at the beginning', () => {
        const plots = [
            { x: 1, y: 10, value: 1 },
            { x: 2, y: 20, value: null },
            { x: 3, y: 30, value: null },
        ];
        const expected = [1, 100, '1,10 ', 1, 100].toString();
        expect(createIndividualAreaWithCuts(plots, 100)).toBe(expected);
    });

    test('handles single-point segments', () => {
        const plots = [
            { x: 1, y: 10, value: 1 },
            null,
            { x: 2, y: 20, value: 2 },
            undefined,
            { x: 3, y: 30, value: 3 },
        ];
        const segA = [1, 100, '1,10 ', 1, 100].toString();
        const segB = [2, 100, '2,20 ', 2, 100].toString();
        const segC = [3, 100, '3,30 ', 3, 100].toString();
        expect(createIndividualAreaWithCuts(plots, 100)).toBe(
            `${segA};${segB};${segC}`,
        );
    });

    test('handles NaN x or y as a cut', () => {
        const plots = [
            { x: 1, y: 10, value: 1 },
            { x: NaN, y: 20, value: 2 },
            { x: 3, y: NaN, value: 3 },
            { x: 4, y: 40, value: 4 },
        ];
        const segA = [1, 100, '1,10 ', 1, 100].toString();
        const segB = [4, 100, '4,40 ', 4, 100].toString();
        expect(createIndividualAreaWithCuts(plots, 100)).toBe(
            `${segA};${segB}`,
        );
    });

    test('returns default string if all plots are falsy', () => {
        expect(
            createIndividualAreaWithCuts([null, undefined, false], 100),
        ).toBe('-10,-10,,-10,-10');
    });

    test('returns empty string for all plots invalid', () => {
        const plots = [
            { x: 1, y: 10, value: null },
            { x: 2, y: 20, value: undefined },
        ];
        expect(createIndividualAreaWithCuts(plots, 100)).toBe('');
    });
});

describe('getValidSegments', () => {
    test('returns empty array for empty input', () => {
        expect(getValidSegments([])).toEqual([]);
    });

    test('returns one segment if all points are valid (length > 1)', () => {
        const points = [
            { x: 1, y: 2, value: 1 },
            { x: 2, y: 3, value: 2 },
            { x: 3, y: 4, value: 3 },
        ];
        expect(getValidSegments(points)).toEqual([points]);
    });

    test('does not return single-point segments', () => {
        const points = [
            { x: 1, y: 2, value: 1 },
            { x: 2, y: 3, value: null },
            { x: 3, y: 4, value: 2 },
        ];
        expect(getValidSegments(points)).toEqual([]);
    });

    test('splits into two valid segments', () => {
        const points = [
            { x: 1, y: 2, value: 1 },
            { x: 2, y: 3, value: 2 },
            { x: 3, y: 4, value: null },
            { x: 4, y: 5, value: 4 },
            { x: 5, y: 6, value: 5 },
        ];
        expect(getValidSegments(points)).toEqual([
            [points[0], points[1]],
            [points[3], points[4]],
        ]);
    });

    test('ignores single-point segments between invalids', () => {
        const points = [
            { x: 1, y: 2, value: 1 },
            { x: 2, y: 3, value: 2 },
            { x: 3, y: 4, value: null },
            { x: 4, y: 5, value: 4 },
            { x: 5, y: 6, value: null },
            { x: 6, y: 7, value: 7 },
        ];
        expect(getValidSegments(points)).toEqual([[points[0], points[1]]]);
    });

    test('handles invalid value (null)', () => {
        const points = [
            { x: 1, y: 2, value: null },
            { x: 2, y: 3, value: 2 },
            { x: 3, y: 4, value: 3 },
        ];
        expect(getValidSegments(points)).toEqual([[points[1], points[2]]]);
    });

    test('handles NaN x or y as invalid', () => {
        const points = [
            { x: 1, y: 2, value: 1 },
            { x: NaN, y: 3, value: 2 },
            { x: 3, y: NaN, value: 3 },
            { x: 4, y: 4, value: 4 },
            { x: 5, y: 5, value: 5 },
        ];
        expect(getValidSegments(points)).toEqual([[points[3], points[4]]]);
    });

    test('returns empty if all are invalid or all single-point segments', () => {
        const points = [
            { x: NaN, y: 3, value: 2 },
            { x: 1, y: 2, value: null },
            { x: 3, y: NaN, value: 4 },
        ];
        expect(getValidSegments(points)).toEqual([]);
    });

    test('handles segment at end only if > 1 points', () => {
        const points = [
            { x: 1, y: 2, value: null },
            { x: 2, y: 3, value: 2 },
            { x: 3, y: 4, value: 3 },
        ];
        expect(getValidSegments(points)).toEqual([[points[1], points[2]]]);
    });

    test('handles valid segment at start and single valid at end', () => {
        const points = [
            { x: 1, y: 2, value: 1 },
            { x: 2, y: 3, value: 2 },
            { x: 3, y: 4, value: null },
            { x: 4, y: 5, value: 4 },
        ];
        expect(getValidSegments(points)).toEqual([[points[0], points[1]]]);
    });

    test('returns empty for single-point valid input', () => {
        expect(getValidSegments([{ x: 1, y: 2, value: 1 }])).toEqual([]);
    });
});

describe('createStraightPathWithCuts', () => {
    test('returns empty string for empty input', () => {
        expect(createStraightPathWithCuts([])).toBe('');
    });

    test('returns one line for all valid points', () => {
        const points = [
            { x: 1, y: 2, value: 10 },
            { x: 2, y: 3, value: 20 },
            { x: 3, y: 4, value: 30 },
        ];
        expect(createStraightPathWithCuts(points)).toBe('1,2 L2,3 L3,4');
    });

    test('cuts path at null value', () => {
        const points = [
            { x: 1, y: 2, value: 10 },
            { x: 2, y: 3, value: null },
            { x: 3, y: 4, value: 30 },
        ];
        expect(createStraightPathWithCuts(points)).toBe('1,2 M3,4');
    });

    test('cuts path at NaN x or y', () => {
        const points = [
            { x: 1, y: 2, value: 10 },
            { x: NaN, y: 3, value: 20 },
            { x: 3, y: NaN, value: 30 },
            { x: 4, y: 5, value: 40 },
        ];
        expect(createStraightPathWithCuts(points)).toBe('1,2 M4,5');
    });

    test('handles consecutive invalids', () => {
        const points = [
            { x: 1, y: 2, value: 10 },
            { x: 2, y: 3, value: null },
            { x: 3, y: 4, value: null },
            { x: 4, y: 5, value: 40 },
        ];
        expect(createStraightPathWithCuts(points)).toBe('1,2 M4,5');
    });

    test('returns empty string if all points are invalid', () => {
        const points = [
            { x: 1, y: 2, value: null },
            { x: NaN, y: 2, value: 1 },
        ];
        expect(createStraightPathWithCuts(points)).toBe('');
    });

    test('handles valid points at the end after invalids', () => {
        const points = [
            { x: 1, y: 2, value: null },
            { x: 2, y: 3, value: null },
            { x: 3, y: 4, value: 30 },
        ];
        expect(createStraightPathWithCuts(points)).toBe('3,4');
    });

    test('handles valid points at the beginning before invalids', () => {
        const points = [
            { x: 1, y: 2, value: 10 },
            { x: 2, y: 3, value: 20 },
            { x: 3, y: 4, value: null },
        ];
        expect(createStraightPathWithCuts(points)).toBe('1,2 L2,3');
    });

    test('handles a single valid point', () => {
        const points = [{ x: 1, y: 2, value: 10 }];
        expect(createStraightPathWithCuts(points)).toBe('1,2');
    });

    test('uses 0 for NaN x/y when valid', () => {
        const points = [
            { x: NaN, y: 2, value: 10 },
            { x: 3, y: NaN, value: 20 },
        ];
        expect(createStraightPathWithCuts(points)).toBe('');
    });

    test('handles multiple segments', () => {
        const points = [
            { x: 1, y: 2, value: 10 },
            { x: 2, y: 3, value: null },
            { x: 3, y: 4, value: 30 },
            { x: 4, y: 5, value: null },
            { x: 5, y: 6, value: 50 },
        ];
        expect(createStraightPathWithCuts(points)).toBe('1,2 M3,4 M5,6');
    });
});

function roundPathNumbers(str, precision = 3) {
    return str.replace(/-?\d+(\.\d+)?/g, (n) =>
        Number.parseFloat(n)
            .toFixed(precision)
            .replace(/\.?0+$/, ''),
    );
}

// Simple monotone cubic for two points
function simpleCubicStr(x0, y0, x1, y1) {
    const dx = x1 - x0;
    const dy = y1 - y0;
    const slope = dy / dx;
    const c1x = x0 + dx / 3;
    const c1y = y0 + (slope * dx) / 3;
    const c2x = x1 - dx / 3;
    const c2y = y1 - (slope * dx) / 3;
    return `C${c1x},${c1y} ${c2x},${c2y} ${x1},${y1}`;
}

describe('createSmoothPathWithCuts', () => {
    test('returns empty string for empty input', () => {
        expect(createSmoothPathWithCuts([])).toBe('');
    });

    test('returns empty string for single valid point', () => {
        expect(createSmoothPathWithCuts([{ x: 1, y: 2, value: 10 }])).toBe('');
    });

    test('returns one cubic segment for two valid points (rounded)', () => {
        const points = [
            { x: 1, y: 2, value: 10 },
            { x: 3, y: 4, value: 20 },
        ];
        const expected = `1,2 ${simpleCubicStr(1, 2, 3, 4)}`;
        const actual = createSmoothPathWithCuts(points);
        expect(roundPathNumbers(actual)).toBe(roundPathNumbers(expected));
    });

    test('returns correct cubic path for a simple three-point line (format and points, rounded)', () => {
        const points = [
            { x: 0, y: 0, value: 10 },
            { x: 1, y: 1, value: 20 },
            { x: 2, y: 0, value: 30 },
        ];
        const d = createSmoothPathWithCuts(points);
        expect(roundPathNumbers(d)).toContain('0,0');
        expect(roundPathNumbers(d)).toContain('1,1');
        expect(roundPathNumbers(d)).toContain('2,0');
    });

    test('cuts the path at a null value (rounded)', () => {
        const points = [
            { x: 1, y: 2, value: 10 },
            { x: 2, y: 3, value: null },
            { x: 3, y: 4, value: 30 },
            { x: 4, y: 5, value: 40 },
        ];
        const expected = `3,4 ${simpleCubicStr(3, 4, 4, 5)}`;
        const actual = createSmoothPathWithCuts(points);
        expect(roundPathNumbers(actual)).toBe(roundPathNumbers(expected));
    });

    test('cuts at NaN x/y (rounded)', () => {
        const points = [
            { x: 0, y: 0, value: 10 },
            { x: NaN, y: 1, value: 20 },
            { x: 2, y: 2, value: 30 },
            { x: 3, y: 3, value: 40 },
        ];
        const expected = `2,2 ${simpleCubicStr(2, 2, 3, 3)}`;
        const actual = createSmoothPathWithCuts(points);
        expect(roundPathNumbers(actual)).toBe(roundPathNumbers(expected));
    });

    test('multiple segments, separated by invalids (rounded)', () => {
        const points = [
            { x: 1, y: 2, value: 10 },
            { x: 2, y: 3, value: 20 },
            { x: 3, y: 4, value: null },
            { x: 4, y: 5, value: 40 },
            { x: 5, y: 6, value: 50 },
        ];
        const expected = `1,2 ${simpleCubicStr(1, 2, 2, 3)} M4,5 ${simpleCubicStr(4, 5, 5, 6)}`;
        const actual = createSmoothPathWithCuts(points);
        expect(roundPathNumbers(actual)).toBe(roundPathNumbers(expected));
    });

    test('ignores segments of length 1 (no output)', () => {
        const points = [
            { x: 1, y: 2, value: 10 },
            { x: 2, y: 3, value: null },
            { x: 3, y: 4, value: 30 },
        ];
        expect(createSmoothPathWithCuts(points)).toBe('');
    });

    test('returns empty string for all invalid points', () => {
        const points = [
            { x: NaN, y: 2, value: 10 },
            { x: 2, y: 3, value: null },
        ];
        expect(createSmoothPathWithCuts(points)).toBe('');
    });

    test('returns correct path with valid segment at the end (rounded)', () => {
        const points = [
            { x: 1, y: 2, value: null },
            { x: 2, y: 3, value: null },
            { x: 3, y: 4, value: 30 },
            { x: 4, y: 5, value: 40 },
        ];
        const expected = `3,4 ${simpleCubicStr(3, 4, 4, 5)}`;
        const actual = createSmoothPathWithCuts(points);
        expect(roundPathNumbers(actual)).toBe(roundPathNumbers(expected));
    });
});

// Simple monotone cubic for two points with zero base points on y
function simpleSmoothArea(x0, y0, x1, y1, zero) {
    const dx = x1 - x0;
    const dy = y1 - y0;
    const slope = dy / dx;
    const c1x = x0 + dx / 3;
    const c1y = y0 + (slope * dx) / 3;
    const c2x = x1 - dx / 3;
    const c2y = y1 - (slope * dx) / 3;
    return `M${x0},${zero} L${x0},${y0} C${c1x},${c1y} ${c2x},${c2y} ${x1},${y1} L${x1},${zero} Z`;
}

describe('createSmoothAreaSegments', () => {
    test('returns empty array for empty input', () => {
        expect(createSmoothAreaSegments([], 100, true)).toEqual([]);
    });

    test('returns empty array for single valid point', () => {
        expect(
            createSmoothAreaSegments([{ x: 1, y: 2, value: 10 }], 100, true),
        ).toEqual([]);
    });

    test('returns area for two valid points (no cut)', () => {
        const points = [
            { x: 1, y: 2, value: 10 },
            { x: 3, y: 4, value: 20 },
        ];
        const zero = 100;
        const expected = simpleSmoothArea(1, 2, 3, 4, zero);
        const result = createSmoothAreaSegments(points, zero, false);
        expect(roundPathNumbers(result[0])).toBe(roundPathNumbers(expected));
        expect(result.length).toBe(1);
    });

    test('returns area for two valid points (cut=true)', () => {
        const points = [
            { x: 1, y: 2, value: 10 },
            { x: 3, y: 4, value: 20 },
        ];
        const zero = 100;
        const expected = simpleSmoothArea(1, 2, 3, 4, zero);
        const result = createSmoothAreaSegments(points, zero, true);
        expect(roundPathNumbers(result[0])).toBe(roundPathNumbers(expected));
        expect(result.length).toBe(1);
    });

    test('returns two segments if split by a null', () => {
        const points = [
            { x: 1, y: 2, value: 10 },
            { x: 2, y: 3, value: null },
            { x: 3, y: 4, value: 30 },
            { x: 4, y: 5, value: 40 },
        ];
        const zero = 100;
        const segB = simpleSmoothArea(3, 4, 4, 5, zero);
        const result = createSmoothAreaSegments(points, zero, true);
        expect(result.length).toBe(1);
        expect(roundPathNumbers(result[0])).toBe(roundPathNumbers(segB));
    });

    test('returns two segments if split by NaN x/y', () => {
        const points = [
            { x: 0, y: 0, value: 10 },
            { x: NaN, y: 1, value: 20 },
            { x: 2, y: 2, value: 30 },
            { x: 3, y: 3, value: 40 },
        ];
        const zero = 100;
        const segB = simpleSmoothArea(2, 2, 3, 3, zero);
        const result = createSmoothAreaSegments(points, zero, true);
        expect(result.length).toBe(1);
        expect(roundPathNumbers(result[0])).toBe(roundPathNumbers(segB));
    });

    test('returns multiple segments, separated by invalids', () => {
        const points = [
            { x: 1, y: 2, value: 10 },
            { x: 2, y: 3, value: 20 },
            { x: 3, y: 4, value: null },
            { x: 4, y: 5, value: 40 },
            { x: 5, y: 6, value: 50 },
        ];
        const zero = 100;
        const segA = simpleSmoothArea(1, 2, 2, 3, zero);
        const segB = simpleSmoothArea(4, 5, 5, 6, zero);
        const result = createSmoothAreaSegments(points, zero, true);
        expect(result.length).toBe(2);
        expect(roundPathNumbers(result[0])).toBe(roundPathNumbers(segA));
        expect(roundPathNumbers(result[1])).toBe(roundPathNumbers(segB));
    });

    test('returns empty array for all invalid', () => {
        const points = [
            { x: NaN, y: 2, value: 10 },
            { x: 2, y: 3, value: null },
        ];
        const zero = 100;
        expect(createSmoothAreaSegments(points, zero, true)).toEqual([]);
    });

    test('returns area for non-cut mode even with invalids (should include all points)', () => {
        const points = [
            { x: 1, y: 2, value: 10 },
            { x: 2, y: 3, value: 20 },
        ];
        const zero = 100;
        const expected = simpleSmoothArea(1, 2, 2, 3, zero);
        const result = createSmoothAreaSegments(points, zero, false);
        expect(roundPathNumbers(result[0])).toBe(roundPathNumbers(expected));
    });

    test('ignores segments of length 1', () => {
        const points = [
            { x: 1, y: 2, value: 10 },
            { x: 2, y: 3, value: null },
            { x: 3, y: 4, value: 30 },
        ];
        const zero = 100;
        const result = createSmoothAreaSegments(points, zero, true);
        expect(result).toEqual([]);
    });

    test('returns area for valid segment at the end', () => {
        const points = [
            { x: 1, y: 2, value: null },
            { x: 2, y: 3, value: null },
            { x: 3, y: 4, value: 30 },
            { x: 4, y: 5, value: 40 },
        ];
        const zero = 100;
        const seg = simpleSmoothArea(3, 4, 4, 5, zero);
        const result = createSmoothAreaSegments(points, zero, true);
        expect(result.length).toBe(1);
        expect(roundPathNumbers(result[0])).toBe(roundPathNumbers(seg));
    });
});

describe('getCumulativeAverage', () => {
    const valid = [0, 1, 2, 3, 1];
    const invalid = [0, 1, NaN, undefined, null, Infinity, -Infinity, 2, 3, 1];
    test('returns cumulative average for a complete array of numbers', () => {
        expect(getCumulativeAverage({ values: valid })).toEqual([
            0, 0.5, 1, 1.5, 1.4,
        ]);
    });

    test('returns cumulative average and invalid values, but invalid values ignored in average', () => {
        expect(getCumulativeAverage({ values: invalid })).toEqual([
            0,
            0.5,
            NaN,
            undefined,
            null,
            Infinity,
            -Infinity,
            1,
            1.5,
            1.4,
        ]);
    });

    test('returns cumulative average without invalid values', () => {
        expect(
            getCumulativeAverage({
                values: invalid,
                config: { keepInvalid: false },
            }),
        ).toEqual([0, 0.5, 1, 1.5, 1.4]);
    });

    test('returns cumulative average with zero values replacing invalid values', () => {
        expect(
            getCumulativeAverage({
                values: invalid,
                config: { convertInvalidToZero: true },
            }),
        ).toEqual([
            0, 0.5, 0.3333333333333333, 0.25, 0.2, 0.16666666666666666,
            0.14285714285714285, 0.375, 0.6666666666666666, 0.7,
        ]);
    });
});

describe('getCumulativeMedian', () => {
    const valid = [0, 1, 2, 3, 1];
    const invalid = [0, 1, NaN, undefined, null, Infinity, -Infinity, 2, 3, 1];
    test('returns cumulative median for a complete array of numbers', () => {
        expect(getCumulativeMedian({ values: valid })).toEqual([
            0, 0.5, 1, 1.5, 1,
        ]);
    });

    test('returns cumulative median and invalid values, but invalid values ignored in median', () => {
        expect(getCumulativeMedian({ values: invalid })).toEqual([
            0,
            0.5,
            NaN,
            undefined,
            null,
            Infinity,
            -Infinity,
            1,
            1.5,
            1,
        ]);
    });

    test('returns cumulative median without invalid values', () => {
        expect(
            getCumulativeMedian({
                values: invalid,
                config: { keepInvalid: false },
            }),
        ).toEqual([0, 0.5, 1, 1.5, 1]);
    });

    test('returns cumulative median with zero values replacing invalid values', () => {
        expect(
            getCumulativeMedian({
                values: invalid,
                config: { convertInvalidToZero: true },
            }),
        ).toEqual([0, 0.5, 0, 0, 0, 0, 0, 0, 0, 0]);
    });
});

describe('createTSpansFromLineBreaksOnX', () => {
    test('creates an empty tspan for invalid content', () => {
        const result = createTSpansFromLineBreaksOnX({
            content: null,
            fontSize: 10,
            fill: 'red',
            x: '0',
            y: '0',
        });
        const expected = `<tspan x="0" y="0" fill="red" stroke="none" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" paint-order="stroke fill"></tspan>`;
        expect(result).toBe(expected);
    });

    test('creates a single <tspan> for content without line breaks', () => {
        const result = createTSpansFromLineBreaksOnX({
            content: 'Hello World',
            fontSize: 10,
            fill: 'red',
            x: 0,
            y: 0,
        });
        const expected = `<tspan x="0" y="0" fill="red" stroke="none" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" paint-order="stroke fill">Hello World</tspan>`;
        expect(result).toBe(expected);
    });

    test('creates a single <tspan> for content without line breaks with a defined stroke', () => {
        const result = createTSpansFromLineBreaksOnX({
            content: 'Hello World',
            fontSize: 10,
            fill: 'red',
            x: 0,
            y: 0,
            stroke: 'blue',
        });
        const expected = `<tspan x="0" y="0" fill="red" stroke="blue" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" paint-order="stroke fill">Hello World</tspan>`;
        expect(result).toBe(expected);
    });

    test('creates multiple <tspan> elements split by newline', () => {
        const result = createTSpansFromLineBreaksOnX({
            content: 'Line1\nLine2',
            fontSize: 12,
            fill: '#00f',
            x: 5,
            y: 10,
        });
        const lineHeight = 12;
        const expected = [
            `<tspan x="5" y="10" fill="#00f" stroke="none" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" paint-order="stroke fill">Line1</tspan>`,
            `<tspan x="5" y="${10 + lineHeight}" fill="#00f" stroke="none" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" paint-order="stroke fill">Line2</tspan>`,
        ].join('');
        expect(result).toBe(expected);
    });

    test('handles empty content as a single empty <tspan>', () => {
        const result = createTSpansFromLineBreaksOnX({
            content: '',
            fontSize: 8,
            fill: 'black',
            x: 1,
            y: 2,
        });
        const expected = `<tspan x="1" y="2" fill="black" stroke="none" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" paint-order="stroke fill"></tspan>`;
        expect(result).toBe(expected);
    });

    test('handles trailing newline producing an empty <tspan> line', () => {
        const result = createTSpansFromLineBreaksOnX({
            content: 'A\nB\n',
            fontSize: 15,
            fill: 'green',
            x: 2,
            y: 3,
        });
        const lineHeight = 15;
        const expected = [
            `<tspan x="2" y="3" fill="green" stroke="none" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" paint-order="stroke fill">A</tspan>`,
            `<tspan x="2" y="${3 + lineHeight}" fill="green" stroke="none" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" paint-order="stroke fill">B</tspan>`,
            `<tspan x="2" y="${3 + lineHeight * 2}" fill="green" stroke="none" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" paint-order="stroke fill"></tspan>`,
        ].join('');
        expect(result).toBe(expected);
    });

    test('handles multiple consecutive newlines correctly', () => {
        const result = createTSpansFromLineBreaksOnX({
            content: 'X\n\nY',
            fontSize: 5,
            fill: 'blue',
            x: 0,
            y: 0,
        });
        const lineHeight = 5;
        const expected = [
            `<tspan x="0" y="0" fill="blue" stroke="none" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" paint-order="stroke fill">X</tspan>`,
            `<tspan x="0" y="${0 + lineHeight}" fill="blue" stroke="none" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" paint-order="stroke fill"></tspan>`,
            `<tspan x="0" y="${0 + lineHeight * 2}" fill="blue" stroke="none" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" paint-order="stroke fill">Y</tspan>`,
        ].join('');
        expect(result).toBe(expected);
    });
});

describe('createTSpansFromLineBreaksOnY', () => {
    test('creates an empty tspan for invalid content', () => {
        const result = createTSpansFromLineBreaksOnY({
            content: null,
            fontSize: 10,
            fill: 'red',
            x: 5,
        });
        const expected = `<tspan x="5" dy="0" fill="red" stroke="none" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" paint-order="stroke fill"></tspan>`;
        expect(result).toBe(expected);
    });

    test('single-line content produces one tspan with dy=0', () => {
        const result = createTSpansFromLineBreaksOnY({
            content: 'Hello',
            fontSize: 10,
            fill: 'red',
            x: 5,
        });
        const expected = `<tspan x="5" dy="0" fill="red" stroke="none" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" paint-order="stroke fill">Hello</tspan>`;
        expect(result).toBe(expected);
    });

    test('two-line content splits into two tspans with correct dy offsets', () => {
        const fontSize = 12;
        const result = createTSpansFromLineBreaksOnY({
            content: 'Line1\nLine2',
            fontSize,
            fill: '#00f',
            x: 0,
        });
        const dy = fontSize;
        const expected = [
            `<tspan x="0" dy="0" fill="#00f" stroke="none" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" paint-order="stroke fill">Line1</tspan>`,
            `<tspan x="0" dy="${dy}" fill="#00f" stroke="none" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" paint-order="stroke fill">Line2</tspan>`,
        ].join('');
        expect(result).toBe(expected);
    });

    test('empty content yields a single empty tspan', () => {
        const result = createTSpansFromLineBreaksOnY({
            content: '',
            fontSize: 8,
            fill: 'black',
            x: 2,
        });
        const expected = `<tspan x="2" dy="0" fill="black" stroke="none" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" paint-order="stroke fill"></tspan>`;
        expect(result).toBe(expected);
    });

    test('trailing newline creates an extra empty tspan line', () => {
        const fontSize = 15;
        const result = createTSpansFromLineBreaksOnY({
            content: 'A\nB\n',
            fontSize,
            fill: 'green',
            x: 1,
        });
        const dy = fontSize;
        const expected = [
            `<tspan x="1" dy="0" fill="green" stroke="none" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" paint-order="stroke fill">A</tspan>`,
            `<tspan x="1" dy="${dy}" fill="green" stroke="none" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" paint-order="stroke fill">B</tspan>`,
            `<tspan x="1" dy="${dy}" fill="green" stroke="none" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" paint-order="stroke fill"></tspan>`,
        ].join('');
        expect(result).toBe(expected);
    });

    test('multiple consecutive newlines produce intermediate empty tspans', () => {
        const fontSize = 5;
        const result = createTSpansFromLineBreaksOnY({
            content: 'X\n\nY',
            fontSize,
            fill: 'blue',
            x: 3,
        });
        const dy = fontSize;
        const expected = [
            `<tspan x="3" dy="0" fill="blue" stroke="none" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" paint-order="stroke fill">X</tspan>`,
            `<tspan x="3" dy="${dy}" fill="blue" stroke="none" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" paint-order="stroke fill"></tspan>`,
            `<tspan x="3" dy="${dy}" fill="blue" stroke="none" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" paint-order="stroke fill">Y</tspan>`,
        ].join('');
        expect(result).toBe(expected);
    });
});

describe('observeClassPresenceIn', () => {
    // Stub MutationObserver so we control when it fires
    class FakeMutationObserver {
        constructor(cb) {
            this.cb = cb;
            this.options = null;
            this.target = null;
        }
        observe(target, options) {
            this.target = target;
            this.options = options;
        }
        disconnect() {
            this.disconnected = true;
        }
        // Simulate DOM mutations
        simulate(mutations) {
            this.cb(mutations);
        }
    }

    let OldMO;
    beforeEach(() => {
        OldMO = global.MutationObserver;
        global.MutationObserver = FakeMutationObserver;
    });
    afterEach(() => {
        global.MutationObserver = OldMO;
    });

    // --- Fake container that can toggle “does it have .foo?” ---
    function makeContainer(initialCount = 0) {
        let count = initialCount;
        return {
            querySelectorAll(selector) {
                // always just return an array of length `count`
                return new Array(count).fill({ selector });
            },
            __setCount(n) {
                count = n;
            },
        };
    }

    test('logs error if cssClass is invalid', () => {
        const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
        const c = makeContainer();
        observeClassPresenceIn(c, '', () => {});
        expect(spy).toHaveBeenCalledWith(
            'Vue Data UI - observeClassPresenceIn: cssClass must be a non-empty string',
        );
        observeClassPresenceIn(c, '   ', () => {});
        expect(spy).toHaveBeenCalledWith(
            'Vue Data UI - observeClassPresenceIn: cssClass must be a non-empty string',
        );
        spy.mockRestore();
    });

    test('logs error if onNodesPresent is not a function', () => {
        const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
        const c = makeContainer();
        observeClassPresenceIn(c, 'foo', null);
        expect(spy).toHaveBeenCalledWith(
            'Vue Data UI - observeClassPresenceIn: onNodesPresent must be a function',
        );
        observeClassPresenceIn(c, 'foo', {});
        expect(spy).toHaveBeenCalledWith(
            'Vue Data UI - observeClassPresenceIn: onNodesPresent must be a function',
        );
        spy.mockRestore();
    });

    test('calls callback immediately if initial count > 0', () => {
        const container = makeContainer(2);
        const spy = vi.fn();
        observeClassPresenceIn(container, 'foo', spy);
        expect(spy).toHaveBeenCalledTimes(1);
    });

    test('does not call callback initially if count = 0', () => {
        const container = makeContainer(0);
        const spy = vi.fn();
        observeClassPresenceIn(container, 'foo', spy);
        expect(spy).not.toHaveBeenCalled();
    });

    test('invokes callback only when elements first appear', () => {
        const container = makeContainer(0);
        const spy = vi.fn();
        const observer = observeClassPresenceIn(container, 'foo', spy);

        // Simulate adding the first node
        container.__setCount(1);
        observer.simulate([{ addedNodes: [{}], removedNodes: [] }]);
        expect(spy).toHaveBeenCalledTimes(1);

        // Simulate adding more (still > 0): no extra call
        container.__setCount(2);
        observer.simulate([{ addedNodes: [{}], removedNodes: [] }]);
        expect(spy).toHaveBeenCalledTimes(1);
    });

    test('calls again after removal then re-add', () => {
        const container = makeContainer(0);
        const spy = vi.fn();
        const observer = observeClassPresenceIn(container, 'foo', spy);

        // Add
        container.__setCount(1);
        observer.simulate([{ addedNodes: [{}], removedNodes: [] }]);
        expect(spy).toHaveBeenCalledTimes(1);

        // Remove
        container.__setCount(0);
        observer.simulate([{ addedNodes: [], removedNodes: [{}] }]);
        // No call on remove

        // Re-add
        container.__setCount(1);
        observer.simulate([{ addedNodes: [{}], removedNodes: [] }]);
        expect(spy).toHaveBeenCalledTimes(2);
    });

    test('observer.disconnect() exists and works', () => {
        const container = makeContainer(0);
        const spy = vi.fn();
        const observer = observeClassPresenceIn(container, 'foo', spy);
        expect(typeof observer.disconnect).toBe('function');
        expect(() => observer.disconnect()).not.toThrow();
    });
});

describe('autoFontSize', () => {
    function makeMocks({
        bounds = { x: 0, y: 0, width: 100, height: 100 },
        elementBBoxes = {},
        ctm = { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 },
    }) {
        const el = {
            style: { fontSize: '' },
            setAttribute(name, value) {
                if (name === 'font-size') {
                    this.style.fontSize = String(value);
                } else {
                    // no-op for other attributes in this test context
                }
            },
            getBBox() {
                const size = parseInt(this.style.fontSize, 10) || 0;
                const box = elementBBoxes[size];
                if (!box) throw new Error(`no bbox for fontSize ${size}`);
                return box;
            },
            getCTM() {
                return ctm;
            },
        };
        return { el, bounds };
    }

    test('returns 0 if el is missing or currentFontSize is zero', () => {
        const goodBounds = { x: 0, y: 0, width: 10, height: 10 };
        expect(
            autoFontSize({ el: null, bounds: goodBounds, currentFontSize: 10 }),
        ).toBe(0);
        expect(
            autoFontSize({ el: {}, bounds: goodBounds, currentFontSize: 0 }),
        ).toBe(0);
    });

    test('fits at full size → no shrink', () => {
        const { el, bounds } = makeMocks({
            bounds: { x: 0, y: 0, width: 200, height: 50 },
            elementBBoxes: {
                14: { x: 10, y: 5, width: 140, height: 25 },
            },
        });

        const result = autoFontSize({
            el: el,
            bounds,
            currentFontSize: 14,
            minFontSize: 6,
            attempts: 10,
            padding: 0,
        });

        expect(result).toBe(14);
        expect(parseInt(el.style.fontSize, 10)).toBe(14);
    });

    test('shrinks down until fits', () => {
        const { el, bounds } = makeMocks({
            bounds: { x: 0, y: 0, width: 100, height: 100 },
            elementBBoxes: {
                14: { x: 0, y: 0, width: 120, height: 10 },
                13: { x: 0, y: 0, width: 110, height: 10 },
                12: { x: 5, y: 5, width: 90, height: 10 },
            },
        });

        const result = autoFontSize({
            el: el,
            bounds,
            currentFontSize: 14,
            minFontSize: 8,
            attempts: 10,
            padding: 0,
        });

        expect(result).toBe(12);
        expect(parseInt(el.style.fontSize, 10)).toBe(12);
    });

    test('stops at minFontSize if still overflowing', () => {
        const elementBBoxes = {};
        for (let s = 10; s >= 6; s -= 1) {
            elementBBoxes[s] = { x: 0, y: 0, width: s * 20, height: 10 };
        }
        const { el, bounds } = makeMocks({
            bounds: { x: 0, y: 0, width: 100, height: 100 },
            elementBBoxes,
        });

        const result = autoFontSize({
            el: el,
            bounds,
            currentFontSize: 10,
            minFontSize: 6,
            attempts: 10,
            padding: 0,
        });

        expect(result).toBe(6);
        expect(parseInt(el.style.fontSize, 10)).toBe(6);
    });
});

describe('setOpacityIfWithinBBox', () => {
    function mockBBox({ x, y, width, height }) {
        return { x, y, width, height };
    }

    function createMockElement(bbox) {
        return {
            getBBox: () => bbox,
            style: { opacity: '' },
        };
    }

    test('does nothing if el is missing', () => {
        const container = createMockElement(
            mockBBox({ x: 0, y: 0, width: 100, height: 100 }),
        );
        expect(() =>
            setOpacityIfWithinBBox({ el: null, container }),
        ).not.toThrow();
    });

    test('does nothing if container is missing', () => {
        const el = createMockElement(
            mockBBox({ x: 10, y: 10, width: 10, height: 10 }),
        );
        expect(() =>
            setOpacityIfWithinBBox({ el, container: null }),
        ).not.toThrow();
    });

    test('sets opacity to 1 if el is fully inside container (no padding)', () => {
        const el = createMockElement(
            mockBBox({ x: 10, y: 10, width: 10, height: 10 }),
        );
        const container = createMockElement(
            mockBBox({ x: 0, y: 0, width: 100, height: 100 }),
        );
        setOpacityIfWithinBBox({ el, container, padding: 0 });
        expect(el.style.opacity).toBe('1');
    });

    test('sets opacity to 0 if el overflows left edge', () => {
        const el = createMockElement(
            mockBBox({ x: 0, y: 10, width: 10, height: 10 }),
        );
        const container = createMockElement(
            mockBBox({ x: 5, y: 0, width: 100, height: 100 }),
        );
        setOpacityIfWithinBBox({ el, container });
        expect(el.style.opacity).toBe('0');
    });

    test('sets opacity to 0 if el overflows top edge', () => {
        const el = createMockElement(
            mockBBox({ x: 10, y: 0, width: 10, height: 10 }),
        );
        const container = createMockElement(
            mockBBox({ x: 0, y: 5, width: 100, height: 100 }),
        );

        setOpacityIfWithinBBox({ el, container });
        expect(el.style.opacity).toBe('0');
    });

    test('sets opacity to 0 if el overflows right edge', () => {
        const el = createMockElement(
            mockBBox({ x: 95, y: 10, width: 10, height: 10 }),
        );
        const container = createMockElement(
            mockBBox({ x: 0, y: 0, width: 100, height: 100 }),
        );
        setOpacityIfWithinBBox({ el, container });
        expect(el.style.opacity).toBe('0');
    });

    test('sets opacity to 0 if el overflows bottom edge', () => {
        const el = createMockElement(
            mockBBox({ x: 10, y: 95, width: 10, height: 10 }),
        );
        const container = createMockElement(
            mockBBox({ x: 0, y: 0, width: 100, height: 100 }),
        );
        setOpacityIfWithinBBox({ el, container });
        expect(el.style.opacity).toBe('0');
    });

    test('respects custom padding', () => {
        const el = createMockElement(
            mockBBox({ x: 5, y: 5, width: 10, height: 10 }),
        );
        const container = createMockElement(
            mockBBox({ x: 0, y: 0, width: 20, height: 20 }),
        );
        setOpacityIfWithinBBox({ el, container, padding: 6 });
        expect(el.style.opacity).toBe('0');
    });

    test('defaults to padding = 1', () => {
        const el = createMockElement(
            mockBBox({ x: 1, y: 1, width: 18, height: 18 }),
        );
        const container = createMockElement(
            mockBBox({ x: 0, y: 0, width: 20, height: 20 }),
        );
        setOpacityIfWithinBBox({ el, container });
        expect(el.style.opacity).toBe('1');
    });
});

describe('formatSmallValue()', () => {
    test('returns "0" for zero values', () => {
        expect(formatSmallValue({ value: 0 })).toBe('0');
        expect(formatSmallValue({ value: 0, maxDecimals: 2 })).toBe('0');
        const fb0 = vi.fn((v) => `X${v}`);
        expect(formatSmallValue({ value: 0, fallbackFormatter: fb0 })).toBe(
            '0',
        );
        expect(fb0).not.toHaveBeenCalled();
    });

    test('values ≥ 1 without fallbackFormatter are stringified', () => {
        expect(formatSmallValue({ value: 1 })).toBe('1');
        expect(formatSmallValue({ value: 1.61803 })).toBe('1.618');
        expect(formatSmallValue({ value: 1.6181 })).toBe('1.6181');
        expect(formatSmallValue({ value: 1.6181, maxDecimals: 2 })).toBe(
            '1.62',
        );
        expect(formatSmallValue({ value: -99 })).toBe('-99');
    });

    test('values ≥ 1 use fallbackFormatter when provided', () => {
        const fb1 = vi.fn((v) => `P${v.toFixed(1)}S`);
        expect(formatSmallValue({ value: 1.618, fallbackFormatter: fb1 })).toBe(
            'P1.6S',
        );
        expect(fb1).toHaveBeenCalledTimes(1);
        expect(fb1).toHaveBeenCalledWith(1.618);
    });

    test('small positive values < 1 are formatted to the right number of decimals', () => {
        expect(formatSmallValue({ value: 0.5 })).toBe('0.5');
        expect(formatSmallValue({ value: 0.0123 })).toBe('0.012');
        expect(formatSmallValue({ value: 0.0000123 })).toBe('0');
    });

    test('small negative values < 1 keep their sign and correct decimals', () => {
        expect(formatSmallValue({ value: -0.05 })).toBe('-0.05');
    });

    test('respects custom maxDecimals for very small values', () => {
        expect(formatSmallValue({ value: 0.00000123 })).toBe('0');
        expect(formatSmallValue({ value: 0.00000123, maxDecimals: 2 })).toBe(
            '0',
        );
        expect(formatSmallValue({ value: 0.00000123, maxDecimals: 6 })).toBe(
            '0.000001',
        );
    });

    test('fallbackFormatter is ignored for small values < 1', () => {
        const fb2 = vi.fn((v) => 'SHOULD_NOT_BE_USED');
        expect(
            formatSmallValue({ value: 0.1234, fallbackFormatter: fb2 }),
        ).toBe('0.12');
        expect(fb2).not.toHaveBeenCalled();
    });

    test('exact boundary values (1 and -1) behave like ≥1 cases', () => {
        expect(formatSmallValue({ value: 1 })).toBe('1');
        expect(formatSmallValue({ value: -1 })).toBe('-1');
        const fb3 = vi.fn((v) => `P${v}S`);
        expect(formatSmallValue({ value: 1, fallbackFormatter: fb3 })).toBe(
            'P1S',
        );
        expect(fb3).toHaveBeenCalledTimes(1);
    });

    test('preserves trailing zeros when removeTrailingZero is false for small values', () => {
        expect(
            formatSmallValue({ value: 0.5, removeTrailingZero: false }),
        ).toBe('0.50');
        expect(
            formatSmallValue({ value: 0.0000123, removeTrailingZero: false }),
        ).toBe('0.0000');
    });
});

describe('wrapText', () => {
    test('does not error on empy string', () => {
        expect(wrapText('')).toBe('');
    });

    test('preserves the original string if under maxChar', () => {
        expect(wrapText('Some normal text')).toBe('Some normal text');
    });

    test('adds a line break when the original string exceeds maxChar', () => {
        expect(wrapText('Some text that is too long')).toBe(
            'Some text that is\ntoo long',
        );
        expect(wrapText('Some normal text', 10)).toBe('Some\nnormal\ntext');
    });

    test('only wraps full words', () => {
        expect(wrapText('ABCDEFGHIJKLMNOPQRSTUVWXYZ')).toBe(
            'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
        );
    });
});

const GREEN = '#00FF00';
const RED = '#FF0000';

function allClosed(areas) {
    return areas.every((a) => a.d.startsWith('M') && a.d.trim().endsWith('Z'));
}

describe('buildInterLineAreas', () => {
    test('returns [] for invalid inputs', () => {
        expect(buildInterLineAreas({})).toEqual([]);
        expect(
            buildInterLineAreas({
                lineA: [],
                lineB: [],
                colorLineA: GREEN,
                colorLineB: RED,
            }),
        ).toEqual([]);
    });

    test('straight lines, no crossing: A always above ⇒ uses colorLineA', () => {
        const A = [
            { x: 0, y: 0, value: 1 },
            { x: 10, y: 0, value: 1 },
        ];
        const B = [
            { x: 0, y: 10, value: 1 },
            { x: 10, y: 10, value: 1 },
        ];
        const areas = buildInterLineAreas({
            lineA: A,
            lineB: B,
            colorLineA: GREEN,
            colorLineB: RED,
            smoothA: false,
            smoothB: false,
            sampleStepPx: 2,
            merge: true,
        });
        expect(areas.length).toBeGreaterThan(0);
        expect(areas.every((a) => a.color === GREEN)).toBe(true);
        expect(allClosed(areas)).toBe(true);
    });

    test('straight lines, one crossing: color flips from B to A across the crossing', () => {
        const A = [
            { x: 0, y: 12, value: 1 },
            { x: 10, y: 0, value: 1 },
        ];
        const B = [
            { x: 0, y: 0, value: 1 },
            { x: 10, y: 12, value: 1 },
        ];
        const areas = buildInterLineAreas({
            lineA: A,
            lineB: B,
            colorLineA: GREEN,
            colorLineB: RED,
            smoothA: false,
            smoothB: false,
            sampleStepPx: 2,
            merge: true,
        });
        expect(areas.length).toBe(2);
        expect(areas[0].color).toBe(RED);
        expect(areas[1].color).toBe(GREEN);
        expect(allClosed(areas)).toBe(true);
    });

    test('smooth lines behave like straight lines for color / region logic', () => {
        const A = [
            { x: 0, y: 12, value: 1 },
            { x: 10, y: 0, value: 1 },
        ];
        const B = [
            { x: 0, y: 0, value: 1 },
            { x: 10, y: 12, value: 1 },
        ];
        const smoothAreas = buildInterLineAreas({
            lineA: A,
            lineB: B,
            colorLineA: GREEN,
            colorLineB: RED,
            smoothA: true,
            smoothB: true,
            sampleStepPx: 2,
            merge: true,
        });
        expect(smoothAreas.length).toBe(2);
        expect(smoothAreas[0].color).toBe(RED);
        expect(smoothAreas[1].color).toBe(GREEN);
        expect(allClosed(smoothAreas)).toBe(true);
    });

    test('mixed smoothness (A smooth, B straight) still yields correct colors', () => {
        const A = [
            { x: 0, y: 12, value: 1 },
            { x: 10, y: 0, value: 1 },
        ];
        const B = [
            { x: 0, y: 0, value: 1 },
            { x: 10, y: 12, value: 1 },
        ];
        const areas = buildInterLineAreas({
            lineA: A,
            lineB: B,
            colorLineA: GREEN,
            colorLineB: RED,
            smoothA: true,
            smoothB: false,
            sampleStepPx: 2,
            merge: true,
        });
        expect(areas.length).toBe(2);
        expect(areas[0].color).toBe(RED);
        expect(areas[1].color).toBe(GREEN);
        expect(allClosed(areas)).toBe(true);
    });

    test('cutNullValues=true drops trailing single point segments', () => {
        const A = [
            { x: 0, y: 0, value: 1 },
            { x: 4, y: 0, value: 1 },
            { x: 5, y: 0, value: null },
            { x: 6, y: 0, value: 1 },
        ];
        const B = [
            { x: 0, y: 10, value: 1 },
            { x: 4, y: 10, value: 1 },
            { x: 5, y: 10, value: null },
            { x: 6, y: 10, value: 1 },
        ];
        const withCuts = buildInterLineAreas({
            lineA: A,
            lineB: B,
            colorLineA: GREEN,
            colorLineB: RED,
            cutNullValues: true,
            merge: false,
            sampleStepPx: 2,
        });
        const noCuts = buildInterLineAreas({
            lineA: A,
            lineB: B,
            colorLineA: GREEN,
            colorLineB: RED,
            cutNullValues: false,
            merge: false,
            sampleStepPx: 2,
        });
        expect(withCuts.length).toBeGreaterThanOrEqual(1);
        expect(noCuts.length).toBeGreaterThan(withCuts.length);
        const allClosed = (arr) =>
            arr.every((a) => a.d.startsWith('M') && a.d.trim().endsWith('Z'));
        expect(allClosed(withCuts)).toBe(true);
        expect(allClosed(noCuts)).toBe(true);
    });

    test('merge=false yields more/smaller polygons than merge=true', () => {
        const A = [
            { x: 0, y: 2, value: 1 },
            { x: 20, y: 2, value: 1 },
        ];
        const B = [
            { x: 0, y: 10, value: 1 },
            { x: 20, y: 10, value: 1 },
        ];
        const perInterval = buildInterLineAreas({
            lineA: A,
            lineB: B,
            colorLineA: GREEN,
            colorLineB: RED,
            smoothA: false,
            smoothB: false,
            sampleStepPx: 2,
            merge: false,
        });
        const merged = buildInterLineAreas({
            lineA: A,
            lineB: B,
            colorLineA: GREEN,
            colorLineB: RED,
            smoothA: false,
            smoothB: false,
            sampleStepPx: 2,
            merge: true,
        });
        expect(perInterval.length).toBeGreaterThan(merged.length);
        expect(merged.length).toBeGreaterThan(0);
        expect(perInterval.every((a) => a.color === GREEN)).toBe(true);
        expect(merged.every((a) => a.color === GREEN)).toBe(true);
        expect(allClosed(perInterval)).toBe(true);
        expect(allClosed(merged)).toBe(true);
    });

    test('stepperA uses horizontal-then-vertical geometry instead of straight interpolation', () => {
        const A = [
            { x: 0, y: 10, value: 1 },
            { x: 10, y: 0, value: 1 },
            { x: 20, y: 10, value: 1 },
        ];
        const B = [
            { x: 0, y: 5, value: 1 },
            { x: 20, y: 5, value: 1 },
        ];

        const steppedAreas = buildInterLineAreas({
            lineA: A,
            lineB: B,
            colorLineA: GREEN,
            colorLineB: RED,
            stepperA: true,
            sampleStepPx: 1,
            merge: true,
        });
        const straightAreas = buildInterLineAreas({
            lineA: A,
            lineB: B,
            colorLineA: GREEN,
            colorLineB: RED,
            sampleStepPx: 1,
            merge: true,
        });

        expect(steppedAreas.map(({ color }) => color)).toStrictEqual([
            RED,
            GREEN,
        ]);
        expect(straightAreas.map(({ color }) => color)).toStrictEqual([
            RED,
            GREEN,
            RED,
        ]);
        expect(steppedAreas).not.toStrictEqual(straightAreas);
        expect(allClosed(steppedAreas)).toBe(true);
    });

    test('stepperA and stepperB can be applied together', () => {
        const A = [
            { x: 0, y: 10, value: 1 },
            { x: 10, y: 0, value: 1 },
            { x: 20, y: 10, value: 1 },
        ];
        const B = [
            { x: 0, y: 0, value: 1 },
            { x: 10, y: 10, value: 1 },
            { x: 20, y: 0, value: 1 },
        ];

        const steppedAreas = buildInterLineAreas({
            lineA: A,
            lineB: B,
            colorLineA: GREEN,
            colorLineB: RED,
            stepperA: true,
            stepperB: true,
            sampleStepPx: 1,
            merge: true,
        });
        const straightAreas = buildInterLineAreas({
            lineA: A,
            lineB: B,
            colorLineA: GREEN,
            colorLineB: RED,
            sampleStepPx: 1,
            merge: true,
        });

        expect(steppedAreas.map(({ color }) => color)).toStrictEqual([
            RED,
            GREEN,
        ]);
        expect(straightAreas.map(({ color }) => color)).toStrictEqual([
            RED,
            GREEN,
            RED,
        ]);
        expect(allClosed(steppedAreas)).toBe(true);
    });

    test('stepper mode takes precedence over smooth mode for the same line', () => {
        const A = [
            { x: 0, y: 10, value: 1 },
            { x: 10, y: 0, value: 1 },
            { x: 20, y: 10, value: 1 },
        ];
        const B = [
            { x: 0, y: 5, value: 1 },
            { x: 20, y: 5, value: 1 },
        ];

        const steppedAreas = buildInterLineAreas({
            lineA: A,
            lineB: B,
            colorLineA: GREEN,
            colorLineB: RED,
            stepperA: true,
            smoothA: false,
            sampleStepPx: 1,
            merge: true,
        });
        const steppedAndSmoothAreas = buildInterLineAreas({
            lineA: A,
            lineB: B,
            colorLineA: GREEN,
            colorLineB: RED,
            stepperA: true,
            smoothA: true,
            sampleStepPx: 1,
            merge: true,
        });

        expect(steppedAndSmoothAreas).toStrictEqual(steppedAreas);
    });

    test('stepper lines preserve null gaps when cutNullValues is enabled', () => {
        const A = [
            { x: 0, y: 0, value: 1 },
            { x: 10, y: 0, value: 1 },
            { x: 15, y: 0, value: null },
            { x: 20, y: 0, value: 1 },
            { x: 30, y: 0, value: 1 },
        ];
        const B = [
            { x: 0, y: 10, value: 1 },
            { x: 10, y: 10, value: 1 },
            { x: 15, y: 10, value: null },
            { x: 20, y: 10, value: 1 },
            { x: 30, y: 10, value: 1 },
        ];

        const withCuts = buildInterLineAreas({
            lineA: A,
            lineB: B,
            colorLineA: GREEN,
            colorLineB: RED,
            stepperA: true,
            stepperB: true,
            cutNullValues: true,
            sampleStepPx: 2,
            merge: false,
        });
        const withoutCuts = buildInterLineAreas({
            lineA: A,
            lineB: B,
            colorLineA: GREEN,
            colorLineB: RED,
            stepperA: true,
            stepperB: true,
            cutNullValues: false,
            sampleStepPx: 2,
            merge: false,
        });

        expect(withCuts).toHaveLength(12);
        expect(withoutCuts).toHaveLength(18);
        expect(withCuts.some(({ d }) => d.includes('M10,0 L12,0'))).toBe(false);
        expect(withoutCuts.some(({ d }) => d.includes('M10,0 L12,0'))).toBe(
            true,
        );
        expect(allClosed(withCuts)).toBe(true);
        expect(allClosed(withoutCuts)).toBe(true);
    });

    test('paths are valid SVG polygons for a simple case', () => {
        const A = [
            { x: 0, y: 0, value: 1 },
            { x: 10, y: 0, value: 1 },
        ];
        const B = [
            { x: 0, y: 5, value: 1 },
            { x: 10, y: 5, value: 1 },
        ];
        const areas = buildInterLineAreas({
            lineA: A,
            lineB: B,
            colorLineA: GREEN,
            colorLineB: RED,
            sampleStepPx: 2,
            merge: true,
        });
        expect(areas.length).toBeGreaterThan(0);
        expect(allClosed(areas)).toBe(true);
    });
});

describe('escapeHtml', () => {
    describe('HTML special characters', () => {
        test.each([
            ['ampersand', '&', '&amp;'],
            ['less-than sign', '<', '&lt;'],
            ['greater-than sign', '>', '&gt;'],
            ['double quote', '"', '&quot;'],
            ['single quote', "'", '&#39;'],
        ])('escapes %s', (_, input, expected) => {
            expect(escapeHtml(input)).toBe(expected);
        });

        test('escapes all special characters in one string', () => {
            expect(escapeHtml(`&<>"'`)).toBe('&amp;&lt;&gt;&quot;&#39;');
        });

        test('escapes repeated special characters', () => {
            expect(escapeHtml('&&<<>>""\'\'')).toBe(
                '&amp;&amp;&lt;&lt;&gt;&gt;&quot;&quot;&#39;&#39;',
            );
        });

        test('escapes HTML tags', () => {
            expect(escapeHtml('<div>Hello</div>')).toBe(
                '&lt;div&gt;Hello&lt;/div&gt;',
            );
        });

        test('escapes HTML attributes', () => {
            expect(escapeHtml('<a href="test">Click</a>')).toBe(
                '&lt;a href=&quot;test&quot;&gt;Click&lt;/a&gt;',
            );
        });

        test('escapes ampersands in existing HTML entities', () => {
            expect(escapeHtml('&amp; &lt; &#39;')).toBe(
                '&amp;amp; &amp;lt; &amp;#39;',
            );
        });
    });

    describe('non-special characters', () => {
        test.each([
            ['empty string', ''],
            ['plain text', 'Hello world'],
            ['numbers as text', '123456'],
            ['punctuation', '.,;:!?()-_'],
            ['whitespace', '  \t\n  '],
            ['Unicode', 'Café résumé'],
            ['emoji', 'Hello 🌍'],
        ])('preserves %s', (_, input) => {
            expect(escapeHtml(input)).toBe(input);
        });

        test('preserves text surrounding special characters', () => {
            expect(escapeHtml('A & B <3')).toBe('A &amp; B &lt;3');
        });

        test('preserves line breaks', () => {
            expect(escapeHtml('Line 1\nLine 2')).toBe('Line 1\nLine 2');
        });
    });

    describe('type coercion', () => {
        test.each([
            ['null', null, 'null'],
            ['undefined', undefined, 'undefined'],
            ['zero', 0, '0'],
            ['positive number', 42, '42'],
            ['negative number', -42, '-42'],
            ['decimal number', 3.14, '3.14'],
            ['NaN', NaN, 'NaN'],
            ['Infinity', Infinity, 'Infinity'],
            ['true', true, 'true'],
            ['false', false, 'false'],
            ['empty array', [], ''],
            ['number array', [1, 2, 3], '1,2,3'],
            ['plain object', {}, '[object Object]'],
        ])('converts %s to a string', (_, input, expected) => {
            expect(escapeHtml(input)).toBe(expected);
        });

        test('escapes special characters after array coercion', () => {
            expect(escapeHtml(['<div>', '&', '"test"'])).toBe(
                '&lt;div&gt;,&amp;,&quot;test&quot;',
            );
        });

        test('escapes special characters from custom toString', () => {
            const value = {
                toString: () => '<span>"Hello" & goodbye</span>',
            };
            expect(escapeHtml(value)).toBe(
                '&lt;span&gt;&quot;Hello&quot; &amp; goodbye&lt;/span&gt;',
            );
        });
    });

    describe('behavior', () => {
        test('always returns a string', () => {
            expect(typeof escapeHtml('Hello')).toBe('string');
            expect(typeof escapeHtml(42)).toBe('string');
            expect(typeof escapeHtml(null)).toBe('string');
        });

        test('does not mutate the input', () => {
            const input = ['<div>', '&'];
            escapeHtml(input);
            expect(input).toEqual(['<div>', '&']);
        });

        test('handles long strings', () => {
            const input = '<>&"\''.repeat(1000);
            const expected = '&lt;&gt;&amp;&quot;&#39;'.repeat(1000);
            expect(escapeHtml(input)).toBe(expected);
        });

        test('escapes newly generated entity ampersands only once', () => {
            expect(escapeHtml('&')).toBe('&amp;');
            expect(escapeHtml('<')).toBe('&lt;');
        });
    });
});

describe('escapeXml', () => {
    test('handles empty string', () => {
        expect(escapeXml('')).toBe('');
    });
    test('escapes &, <, >', () => {
        expect(escapeXml('&<>')).toBe('&amp;&lt;&gt;');
    });
    test('does not escape double quotes', () => {
        expect(escapeXml('"')).toBe('"');
        expect(escapeXml('some "attr" & <tag>')).toBe(
            'some "attr" &amp; &lt;tag&gt;',
        );
    });
    test('leaves safe characters unchanged', () => {
        expect(escapeXml('abc 123_-.:,')).toBe('abc 123_-.:,');
    });
    test('coerces non-strings via String()', () => {
        expect(escapeXml(42)).toBe('42');
        expect(escapeXml(null)).toBe('null');
        expect(escapeXml(undefined)).toBe('undefined');
    });
    test('already-escaped entities get "&" re-escaped', () => {
        expect(escapeXml('&lt; &gt; &amp;')).toBe(
            '&amp;lt; &amp;gt; &amp;amp;',
        );
    });
});

describe('escapeXmlAttr', () => {
    test('handles empty string', () => {
        expect(escapeXmlAttr('')).toBe('');
    });
    test('escapes &, ", <, >', () => {
        expect(escapeXmlAttr('&"<>')).toBe('&amp;&quot;&lt;&gt;');
        expect(escapeXmlAttr('a & b "quote" <x>')).toBe(
            'a &amp; b &quot;quote&quot; &lt;x&gt;',
        );
    });
    test('does not escape single quote/apostrophe', () => {
        expect(escapeXmlAttr("abc'd efg")).toBe("abc'd efg");
    });
    test('leaves safe characters unchanged', () => {
        expect(escapeXmlAttr('abc 123_-.:,')).toBe('abc 123_-.:,');
    });
    test('coerces to string', () => {
        expect(escapeXmlAttr(0)).toBe('0');
        expect(escapeXmlAttr(false)).toBe('false');
    });
    test('already-escaped entities get "&" re-escaped', () => {
        expect(escapeXmlAttr('&lt; &gt; &quot; &amp;')).toBe(
            '&amp;lt; &amp;gt; &amp;quot; &amp;amp;',
        );
    });
});

describe('getLineCountFromString', () => {
    test('returns 1 for an empty string', () => {
        expect(getLineCountFromString('')).toBe(1);
    });
    test('returns 1 for an invalid input', () => {
        expect(getLineCountFromString(undefined)).toBe(1);
        expect(getLineCountFromString(null)).toBe(1);
        expect(getLineCountFromString(NaN)).toBe(1);
        expect(getLineCountFromString(Infinity)).toBe(1);
    });
    test('returns 2 for a line break', () => {
        expect(getLineCountFromString('A\nB')).toBe(2);
    });
    test('returns 3 for a 2 line breaks', () => {
        expect(getLineCountFromString('A\nB\nC')).toBe(3);
    });
});

describe('OKLCH utilities', () => {
    test('clampToUnitInterval clamps to [0..1] and returns 0 for non-finite', () => {
        expect(clampToUnitInterval(NaN)).toBe(0);
        expect(clampToUnitInterval(Infinity)).toBe(0);
        expect(clampToUnitInterval(-Infinity)).toBe(0);

        expect(clampToUnitInterval(-0.1)).toBe(0);
        expect(clampToUnitInterval(0)).toBe(0);
        expect(clampToUnitInterval(0.5)).toBe(0.5);
        expect(clampToUnitInterval(1)).toBe(1);
        expect(clampToUnitInterval(1.1)).toBe(1);
    });

    test('clampToByte clamps to [0..255], rounds, and returns 0 for non-finite', () => {
        expect(clampToByte(NaN)).toBe(0);
        expect(clampToByte(Infinity)).toBe(0);
        expect(clampToByte(-Infinity)).toBe(0);

        expect(clampToByte(-10)).toBe(0);
        expect(clampToByte(0)).toBe(0);
        expect(clampToByte(0.49)).toBe(0);
        expect(clampToByte(0.5)).toBe(1);
        expect(clampToByte(12.2)).toBe(12);
        expect(clampToByte(12.5)).toBe(13);
        expect(clampToByte(255)).toBe(255);
        expect(clampToByte(300)).toBe(255);
    });

    test('srgbEncodeFromLinear follows the piecewise sRGB transfer function', () => {
        // At 0
        expect(srgbEncodeFromLinear(0)).toBe(0);

        // Below threshold: linear segment
        const below = 0.003;
        expect(srgbEncodeFromLinear(below)).toBeCloseTo(12.92 * below, 12);

        // Exactly at threshold: still linear branch
        const t = 0.0031308;
        expect(srgbEncodeFromLinear(t)).toBeCloseTo(12.92 * t, 12);

        // Above threshold: gamma curve branch
        const above = 0.01;
        const expected = 1.055 * Math.pow(above, 1 / 2.4) - 0.055;
        expect(srgbEncodeFromLinear(above)).toBeCloseTo(expected, 12);
    });

    test('convertOklabToSrgb returns byte RGB values in [0..255]', () => {
        const rgb = convertOklabToSrgb(0.7, 0.1, 0.05);
        expect(Array.isArray(rgb)).toBe(true);
        expect(rgb).toHaveLength(3);

        for (const channel of rgb) {
            expect(Number.isInteger(channel)).toBe(true);
            expect(channel).toBeGreaterThanOrEqual(0);
            expect(channel).toBeLessThanOrEqual(255);
        }
    });

    test('convertOklchToRgb normalizes hue degrees (hue wrap equivalence)', () => {
        const rgbA = convertOklchToRgb(0.75, 0.12, 10);
        const rgbB = convertOklchToRgb(0.75, 0.12, 370);
        const rgbC = convertOklchToRgb(0.75, 0.12, -350);
        expect(rgbA).toEqual(rgbB);
        expect(rgbA).toEqual(rgbC);
    });

    test('convertOklchToRgb matches convertOklabToSrgb for equivalent a/b derived from hue', () => {
        const lightness = 0.62;
        const chroma = 0.18;
        const hueDegrees = 166.95;
        const hueRadians = (((hueDegrees % 360) + 360) % 360) * (Math.PI / 180);
        const labA = chroma * Math.cos(hueRadians);
        const labB = chroma * Math.sin(hueRadians);
        const rgbFromOklch = convertOklchToRgb(lightness, chroma, hueDegrees);
        const rgbFromOklab = convertOklabToSrgb(lightness, labA, labB);

        expect(rgbFromOklch).toEqual(rgbFromOklab);
    });

    test('parseCssAlpha returns 1 when undefined', () => {
        expect(parseCssAlpha(undefined)).toBe(1);
    });

    test('parseCssAlpha parses percent strings and clamps to [0..1]', () => {
        expect(parseCssAlpha('0%')).toBe(0);
        expect(parseCssAlpha('50%')).toBe(0.5);
        expect(parseCssAlpha('100%')).toBe(1);
        expect(parseCssAlpha('120%')).toBe(1);
        expect(parseCssAlpha('-10%')).toBe(0);
    });

    test('parseCssAlpha parses numbers/strings and clamps to [0..1]', () => {
        expect(parseCssAlpha(0)).toBe(0);
        expect(parseCssAlpha(0.25)).toBe(0.25);
        expect(parseCssAlpha(1)).toBe(1);
        expect(parseCssAlpha(2)).toBe(1);
        expect(parseCssAlpha(-1)).toBe(0);
        expect(parseCssAlpha('0.3')).toBe(0.3);
        expect(parseCssAlpha('2')).toBe(1);
        expect(parseCssAlpha('-0.5')).toBe(0);
    });

    test('parseCssAlpha returns null for truly unparseable values', () => {
        expect(parseCssAlpha('abc')).toBeNull();
        expect(parseCssAlpha('NaN')).toBeNull();
        expect(parseCssAlpha('%')).toBeNull();
        expect(parseCssAlpha('%%')).toBeNull();
    });

    test('parseCssAlpha percent parsing only applies when string ends with %', () => {
        expect(parseCssAlpha('10%%')).toBe(0.1); // percent branch
        expect(parseCssAlpha('10%foo')).toBe(1); // numeric branch → clamped
    });

    test('normalizeOklchLightness parses, accepts 0..1, converts 0..100 to unit interval, and clamps', () => {
        expect(normalizeOklchLightness(0)).toBe(0);
        expect(normalizeOklchLightness(0.75)).toBe(0.75);
        expect(normalizeOklchLightness(1)).toBe(1);
        expect(normalizeOklchLightness(50)).toBe(0.5);
        expect(normalizeOklchLightness(100)).toBe(1);
        expect(normalizeOklchLightness(120)).toBe(1.2 > 1 ? 1 : 1.2); // after /100 => 1.2 then clamped to 1
        expect(normalizeOklchLightness(120)).toBe(1);
        expect(normalizeOklchLightness(-10)).toBe(0);
    });

    test('normalizeOklchLightness returns null for non-finite', () => {
        expect(normalizeOklchLightness('abc')).toBeNull();
        expect(normalizeOklchLightness(NaN)).toBeNull();
        expect(normalizeOklchLightness(Infinity)).toBeNull();
    });

    test('normalizeOklchChroma parses, accepts >= 0, converts >1 as percent, and does not clamp upper bound', () => {
        expect(normalizeOklchChroma(0)).toBe(0);
        expect(normalizeOklchChroma(0.2)).toBe(0.2);
        expect(normalizeOklchChroma(-1)).toBe(0);
        expect(normalizeOklchChroma(10)).toBe(0.1);
        expect(normalizeOklchChroma(150)).toBe(1.5);
        expect(normalizeOklchChroma('0.42')).toBe(0.42);
    });

    test('normalizeOklchChroma returns null for non-finite', () => {
        expect(normalizeOklchChroma('abc')).toBeNull();
        expect(normalizeOklchChroma(NaN)).toBeNull();
        expect(normalizeOklchChroma(Infinity)).toBeNull();
    });

    test('normalizeHueDegrees returns numeric hue or null for non-finite', () => {
        expect(normalizeHueDegrees(0)).toBe(0);
        expect(normalizeHueDegrees(180)).toBe(180);
        expect(normalizeHueDegrees(-45)).toBe(-45);
        expect(normalizeHueDegrees('270')).toBe(270);
        expect(normalizeHueDegrees('abc')).toBeNull();
        expect(normalizeHueDegrees(NaN)).toBeNull();
        expect(normalizeHueDegrees(Infinity)).toBeNull();
    });
});

describe('createStepperPath', () => {
    test('creates a stepper path from valid points', () => {
        const points = [
            { x: 1, y: 10, value: 10 },
            { x: 2, y: 20, value: 20 },
            { x: 3, y: 5, value: 5 },
        ];
        expect(createStepperPath(points)).toBe('1,10 L2,10 L2,20 L3,20 L3,5');
    });

    test('creates a closed stepper area path when zero is provided', () => {
        const points = [
            { x: 1, y: 10, value: 10 },
            { x: 2, y: 20, value: 20 },
            { x: 3, y: 5, value: 5 },
        ];
        expect(createStepperPath(points, 100)).toBe(
            '1,100 1,10 L2,10 L2,20 L3,20 L3,5 3,100',
        );
    });

    test('cuts the stepper path on null values', () => {
        const points = [
            { x: 1, y: 10, value: 10 },
            { x: 2, y: 20, value: null },
            { x: 3, y: 5, value: 5 },
            { x: 4, y: 15, value: 15 },
        ];
        expect(createStepperPath(points)).toBe('1,10;3,5 L4,5 L4,15');
    });

    test('cuts the stepper area path on null values when zero is provided', () => {
        const points = [
            { x: 1, y: 10, value: 10 },
            { x: 2, y: 20, value: null },
            { x: 3, y: 5, value: 5 },
            { x: 4, y: 15, value: 15 },
        ];
        expect(createStepperPath(points, 100)).toBe(
            '1,100 1,10 1,100;3,100 3,5 L4,5 L4,15 4,100',
        );
    });

    test('returns an empty string when all points are invalid', () => {
        const points = [
            { x: 1, y: 10, value: null },
            { x: 2, y: 20, value: undefined },
            { x: NaN, y: 30, value: 30 },
        ];
        expect(createStepperPath(points)).toBe('');
    });
});

describe('slugify', () => {
    test('lowercases, trims and hyphenates ASCII text', () => {
        expect(slugify('  Hello World  ')).toBe('hello-world');
        expect(slugify('Hello   World')).toBe('hello-world');
    });

    test('keeps Unicode letters and numbers instead of dropping them', () => {
        expect(slugify('日本語')).toBe('日本語');
        expect(slugify('한국어')).toBe('한국어');
        expect(slugify('Café')).toBe('café');
        expect(slugify('Ø2')).toBe('ø2');
    });

    test('produces distinct ids for distinct non-ASCII labels', () => {
        expect(slugify('日本')).not.toBe(slugify('한국'));
        expect(slugify('Москва')).not.toBe(slugify('Київ'));
    });

    test('still removes punctuation and symbols', () => {
        expect(slugify('a@b!c')).toBe('abc');
        expect(slugify('hot 🔥 take')).toBe('hot-take');
    });
});

describe('createCatmullRomPath', () => {
    test('returns an empty string when there are no points', () => {
        expect(createCatmullRomPath([])).toBe('');
    });

    test('returns the single point coordinates when there is only one point', () => {
        expect(createCatmullRomPath([{ x: 10, y: 20 }])).toBe('10 20');
    });

    test('creates a cubic curve between two points', () => {
        const points = [
            { x: 0, y: 0 },
            { x: 6, y: 6 },
        ];
        expect(createCatmullRomPath(points)).toBe('0 0 C 1 1, 5 5, 6 6');
    });

    test('creates consecutive cubic curves through multiple points', () => {
        const points = [
            { x: 0, y: 0 },
            { x: 6, y: 6 },
            { x: 12, y: 0 },
        ];
        expect(createCatmullRomPath(points)).toBe(
            '0 0 C 1 1, 4 6, 6 6 C 8 6, 11 1, 12 0',
        );
    });

    test('applies the provided tension to control points', () => {
        const points = [
            { x: 0, y: 0 },
            { x: 6, y: 6 },
        ];
        expect(createCatmullRomPath(points, 0.5)).toBe(
            '0 0 C 0.5 0.5, 5.5 5.5, 6 6',
        );
    });

    test('supports a higher tension value', () => {
        const points = [
            { x: 0, y: 0 },
            { x: 6, y: 6 },
        ];
        expect(createCatmullRomPath(points, 2)).toBe('0 0 C 2 2, 4 4, 6 6');
    });

    test('does not mutate the input points', () => {
        const points = [
            { x: 0, y: 0 },
            { x: 6, y: 6 },
            { x: 12, y: 0 },
        ];
        const originalPoints = structuredClone(points);
        createCatmullRomPath(points);
        expect(points).toEqual(originalPoints);
    });
});

describe('createColorWheel', () => {
    const expectedFourColors = [
        '#ff0000ff',
        '#80ff00ff',
        '#00ffffff',
        '#7f00ffff',
    ];

    test('returns a given number of colors', () => {
        expect(createColorWheel('#FF0000', 6)).toHaveLength(6);
    });

    test('returns expected colors', () => {
        expect(createColorWheel('#FF0000', 4)).toStrictEqual(
            expectedFourColors,
        );

        expect(createColorWheel('#00FF00', 10)).toStrictEqual([
            '#00ff00ff',
            '#00ff99ff',
            '#00ccffff',
            '#0033ffff',
            '#6600ffff',
            '#ff00ffff',
            '#ff0066ff',
            '#ff3300ff',
            '#ffcc00ff',
            '#99ff00ff',
        ]);
    });

    test('returns the normalized starting color when count is 1', () => {
        const color = '#ff0000ff';
        expect(createColorWheel(color, 1)).toStrictEqual([color]);
    });

    test('works with rgb', () => {
        expect(createColorWheel('rgb(255, 0, 0)', 4)).toStrictEqual(
            expectedFourColors,
        );
    });

    test('works with rgba', () => {
        expect(createColorWheel('rgba(255, 0, 0, 1)', 4)).toStrictEqual(
            expectedFourColors,
        );
        expect(createColorWheel('rgba(255, 0, 0, 0.5)', 4)).toStrictEqual(
            expectedFourColors.map((c) => c.slice(0, -2) + '80'),
        );
    });

    test('works with oklch', () => {
        expect(createColorWheel('oklch(0.628 0.2577 29.23)', 4)).toStrictEqual(
            expectedFourColors,
        );
        expect(
            createColorWheel('oklch(0.628 0.2577 29.23 / 50.2%)', 4),
        ).toStrictEqual(expectedFourColors.map((c) => c.slice(0, -2) + '80'));
    });

    test('works with hsl', () => {
        expect(createColorWheel('hsl(0 100% 50%)', 4)).toStrictEqual(
            expectedFourColors,
        );
        expect(createColorWheel('hsla(0 100% 50% / 0.5)', 4)).toStrictEqual(
            expectedFourColors.map((c) => c.slice(0, -2) + '80'),
        );
    });

    test('preserves alpha from hex colors', () => {
        expect(createColorWheel('#ff000050', 4)).toStrictEqual(
            expectedFourColors.map((c) => c.slice(0, -2) + '50'),
        );
    });

    test('returns an empty array when count is not positive', () => {
        expect(createColorWheel('#FF0000', 0)).toStrictEqual([]);
        expect(createColorWheel('#FF0000', -1)).toStrictEqual([]);
    });

    test('floors decimal counts', () => {
        expect(createColorWheel('#FF0000', 3.9)).toHaveLength(3);
    });

    test('returns an empty array when the starting color is invalid', () => {
        expect(createColorWheel('wat', 4)).toStrictEqual([]);
    });

    test('logs an error and returns an empty array when the starting color is invalid', () => {
        const consoleError = vi
            .spyOn(console, 'error')
            .mockImplementation(() => {});

        expect(createColorWheel('wat', 4)).toStrictEqual([]);
        expect(consoleError).toHaveBeenCalledWith(
            'Vue Data Ui - createColorWheel - Invalid starting color: null',
        );

        consoleError.mockRestore();
    });
});

describe('applyEllipsis', () => {
    const testCases = [
        { value: '', threshold: 0, expected: '' },
        { value: '', threshold: 1, expected: '' },
        { value: '', threshold: null, expected: '' },
        { value: 'booya', threshold: null, expected: 'booya' },
        { value: 'booya', threshold: 3, expected: 'boo...' },
        { value: 'boo ya', threshold: 4, expected: 'boo ...' },
        { value: 'boo ya', threshold: 5, expected: 'boo y...' },
    ];
    test('applies ellipsis to str inputs', () => {
        testCases.forEach((_case) => {
            expect(applyEllipsis(_case.value, _case.threshold)).toBe(
                _case.expected,
            );
        });
    });
});

describe('lerp', () => {
    test('lerps', () => {
        expect(lerp(2, 1, 1)).toEqual(1);
        expect(lerp(2, 1, 0.5)).toEqual(1.5);
        expect(lerp(2, 1, 0.3)).toEqual(1.7);
        expect(lerp(2, 1, 0)).toEqual(2);
    });
});

describe('easeOutCubic', () => {
    test('eases out', () => {
        expect(easeOutCubic(0)).toEqual(0);
        expect(easeOutCubic(1)).toEqual(1);
        expect(easeOutCubic(2)).toEqual(2);
        expect(easeOutCubic(3)).toEqual(9);
        expect(easeOutCubic(4)).toEqual(28);
        expect(easeOutCubic(5)).toEqual(65);
    });
});

describe('easeInOutCubic', () => {
    test('eases in out', () => {
        expect(easeInOutCubic(0)).toEqual(0);
        expect(easeInOutCubic(0.2)).toBeCloseTo(0.032);
        expect(easeInOutCubic(0.4)).toBeCloseTo(0.256);
        expect(easeInOutCubic(1)).toEqual(1);
        expect(easeInOutCubic(-1)).toEqual(-4);
        expect(easeInOutCubic(2)).toEqual(5);
        expect(easeInOutCubic(3)).toEqual(33);
        expect(easeInOutCubic(4)).toEqual(109);
        expect(easeInOutCubic(5)).toEqual(257);
    });
});

describe('createSmoothSegmentsByEdgeStarts', () => {
    test('returns an empty array when points is not an array', () => {
        expect(createSmoothSegmentsByEdgeStarts(null, [])).toEqual([]);
        expect(createSmoothSegmentsByEdgeStarts(undefined, [])).toEqual([]);
        expect(createSmoothSegmentsByEdgeStarts({}, [])).toEqual([]);
    });

    test('returns an empty array when there are fewer than two points', () => {
        expect(createSmoothSegmentsByEdgeStarts([], [])).toEqual([]);
        expect(createSmoothSegmentsByEdgeStarts([{ x: 0, y: 0 }], [])).toEqual(
            [],
        );
    });

    test('returns one solid segment when no dashed edge is provided', () => {
        const points = [
            { x: 0, y: 0 },
            { x: 3, y: 3 },
            { x: 6, y: 6 },
        ];

        expect(createSmoothSegmentsByEdgeStarts(points, [])).toEqual([
            {
                path: '0,0 C1,1 2,2 3,3 C4,4 5,5 6,6',
                dashed: false,
            },
        ]);
    });

    test('accepts an omitted dashedEdgeStarts argument', () => {
        const points = [
            { x: 0, y: 0 },
            { x: 3, y: 3 },
        ];

        expect(createSmoothSegmentsByEdgeStarts(points)).toEqual([
            {
                path: '0,0 C1,1 2,2 3,3',
                dashed: false,
            },
        ]);
    });

    test('accepts dashed edge starts as an array', () => {
        const points = [
            { x: 0, y: 0 },
            { x: 3, y: 3 },
            { x: 6, y: 6 },
        ];

        expect(createSmoothSegmentsByEdgeStarts(points, [1])).toEqual([
            {
                path: '0,0 C1,1 2,2 3,3',
                dashed: false,
            },
            {
                path: '3,3 C4,4 5,5 6,6',
                dashed: true,
            },
        ]);
    });

    test('accepts dashed edge starts as a Set', () => {
        const points = [
            { x: 0, y: 0 },
            { x: 3, y: 3 },
            { x: 6, y: 6 },
        ];

        expect(createSmoothSegmentsByEdgeStarts(points, new Set([1]))).toEqual([
            {
                path: '0,0 C1,1 2,2 3,3',
                dashed: false,
            },
            {
                path: '3,3 C4,4 5,5 6,6',
                dashed: true,
            },
        ]);
    });

    test('returns one dashed segment when all edges are dashed', () => {
        const points = [
            { x: 0, y: 0 },
            { x: 3, y: 3 },
            { x: 6, y: 6 },
        ];

        expect(createSmoothSegmentsByEdgeStarts(points, [0, 1])).toEqual([
            {
                path: '0,0 C1,1 2,2 3,3 C4,4 5,5 6,6',
                dashed: true,
            },
        ]);
    });

    test('creates separate runs when dashed state changes', () => {
        const points = [
            { x: 0, y: 0 },
            { x: 3, y: 3 },
            { x: 6, y: 6 },
            { x: 9, y: 9 },
        ];

        expect(createSmoothSegmentsByEdgeStarts(points, [0, 2])).toEqual([
            {
                path: '0,0 C1,1 2,2 3,3',
                dashed: true,
            },
            {
                path: '3,3 C4,4 5,5 6,6',
                dashed: false,
            },
            {
                path: '6,6 C7,7 8,8 9,9',
                dashed: true,
            },
        ]);
    });

    test('merges consecutive dashed edges into a single run', () => {
        const points = [
            { x: 0, y: 0 },
            { x: 3, y: 3 },
            { x: 6, y: 6 },
            { x: 9, y: 9 },
        ];

        expect(createSmoothSegmentsByEdgeStarts(points, [1, 2])).toEqual([
            {
                path: '0,0 C1,1 2,2 3,3',
                dashed: false,
            },
            {
                path: '3,3 C4,4 5,5 6,6 C7,7 8,8 9,9',
                dashed: true,
            },
        ]);
    });

    test('merges consecutive solid edges into a single run', () => {
        const points = [
            { x: 0, y: 0 },
            { x: 3, y: 3 },
            { x: 6, y: 6 },
            { x: 9, y: 9 },
        ];

        expect(createSmoothSegmentsByEdgeStarts(points, [0])).toEqual([
            {
                path: '0,0 C1,1 2,2 3,3',
                dashed: true,
            },
            {
                path: '3,3 C4,4 5,5 6,6 C7,7 8,8 9,9',
                dashed: false,
            },
        ]);
    });

    test('uses monotone tangents when the slope changes direction', () => {
        const points = [
            { x: 0, y: 0 },
            { x: 3, y: 3 },
            { x: 6, y: 0 },
        ];

        expect(createSmoothSegmentsByEdgeStarts(points, [])).toEqual([
            {
                path: '0,0 C1,1 2,3 3,3 C4,3 5,1 6,0',
                dashed: false,
            },
        ]);
    });

    test('keeps the same smooth geometry when an edge is split into a dashed run', () => {
        const points = [
            { x: 0, y: 0 },
            { x: 3, y: 3 },
            { x: 6, y: 0 },
        ];

        expect(createSmoothSegmentsByEdgeStarts(points, [1])).toEqual([
            {
                path: '0,0 C1,1 2,3 3,3',
                dashed: false,
            },
            {
                path: '3,3 C4,3 5,1 6,0',
                dashed: true,
            },
        ]);
    });

    test('ignores dashed edge indices that do not correspond to an edge', () => {
        const points = [
            { x: 0, y: 0 },
            { x: 3, y: 3 },
            { x: 6, y: 6 },
        ];

        expect(createSmoothSegmentsByEdgeStarts(points, [-1, 2, 10])).toEqual([
            {
                path: '0,0 C1,1 2,2 3,3 C4,4 5,5 6,6',
                dashed: false,
            },
        ]);
    });
});

describe('createStepperSegmentsByEdgeStarts', () => {
    test('returns an empty array when points is not an array', () => {
        expect(createStepperSegmentsByEdgeStarts(null, [])).toEqual([]);
        expect(createStepperSegmentsByEdgeStarts(undefined, [])).toEqual([]);
        expect(createStepperSegmentsByEdgeStarts({}, [])).toEqual([]);
    });

    test('returns an empty array when there are fewer than two points', () => {
        expect(createStepperSegmentsByEdgeStarts([], [])).toEqual([]);
        expect(
            createStepperSegmentsByEdgeStarts([{ x: 0, y: 10, value: 10 }], []),
        ).toEqual([]);
    });

    test('creates a solid stepper segment when no dashed edge is provided', () => {
        const points = [
            { x: 0, y: 10, value: 10 },
            { x: 10, y: 20, value: 20 },
        ];

        expect(createStepperSegmentsByEdgeStarts(points, [])).toEqual([
            {
                path: '0,10 L10,10 L10,20',
                dashed: false,
            },
        ]);
    });

    test('creates the expected horizontal then vertical step shape', () => {
        const points = [
            { x: 5, y: 20, value: 20 },
            { x: 15, y: 5, value: 5 },
        ];

        expect(createStepperSegmentsByEdgeStarts(points, [])).toEqual([
            {
                path: '5,20 L15,20 L15,5',
                dashed: false,
            },
        ]);
    });

    test('accepts an omitted dashedEdgeStarts argument', () => {
        const points = [
            { x: 0, y: 10, value: 10 },
            { x: 10, y: 20, value: 20 },
        ];

        expect(createStepperSegmentsByEdgeStarts(points)).toEqual([
            {
                path: '0,10 L10,10 L10,20',
                dashed: false,
            },
        ]);
    });

    test('accepts dashed edge starts as an array', () => {
        const points = [
            { x: 0, y: 10, value: 10 },
            { x: 10, y: 20, value: 20 },
            { x: 20, y: 30, value: 30 },
        ];

        expect(createStepperSegmentsByEdgeStarts(points, [1])).toEqual([
            {
                path: '0,10 L10,10 L10,20',
                dashed: false,
            },
            {
                path: '10,20 L20,20 L20,30',
                dashed: true,
            },
        ]);
    });

    test('accepts dashed edge starts as a Set', () => {
        const points = [
            { x: 0, y: 10, value: 10 },
            { x: 10, y: 20, value: 20 },
            { x: 20, y: 30, value: 30 },
        ];

        expect(createStepperSegmentsByEdgeStarts(points, new Set([1]))).toEqual(
            [
                {
                    path: '0,10 L10,10 L10,20',
                    dashed: false,
                },
                {
                    path: '10,20 L20,20 L20,30',
                    dashed: true,
                },
            ],
        );
    });

    test('merges consecutive solid edges into a single path', () => {
        const points = [
            { x: 0, y: 10, value: 10 },
            { x: 10, y: 20, value: 20 },
            { x: 20, y: 15, value: 15 },
            { x: 30, y: 30, value: 30 },
        ];

        expect(createStepperSegmentsByEdgeStarts(points, [])).toEqual([
            {
                path: [
                    '0,10',
                    'L10,10',
                    'L10,20',
                    'L20,20',
                    'L20,15',
                    'L30,15',
                    'L30,30',
                ].join(' '),
                dashed: false,
            },
        ]);
    });

    test('merges consecutive dashed edges into a single path', () => {
        const points = [
            { x: 0, y: 10, value: 10 },
            { x: 10, y: 20, value: 20 },
            { x: 20, y: 15, value: 15 },
            { x: 30, y: 30, value: 30 },
        ];

        expect(createStepperSegmentsByEdgeStarts(points, [0, 1, 2])).toEqual([
            {
                path: [
                    '0,10',
                    'L10,10',
                    'L10,20',
                    'L20,20',
                    'L20,15',
                    'L30,15',
                    'L30,30',
                ].join(' '),
                dashed: true,
            },
        ]);
    });

    test('creates separate runs when the dashed state changes', () => {
        const points = [
            { x: 0, y: 10, value: 10 },
            { x: 10, y: 20, value: 20 },
            { x: 20, y: 15, value: 15 },
            { x: 30, y: 30, value: 30 },
        ];

        expect(createStepperSegmentsByEdgeStarts(points, [0, 2])).toEqual([
            {
                path: '0,10 L10,10 L10,20',
                dashed: true,
            },
            {
                path: '10,20 L20,20 L20,15',
                dashed: false,
            },
            {
                path: '20,15 L30,15 L30,30',
                dashed: true,
            },
        ]);
    });

    test('starts a new run after the dashed state changes back to solid', () => {
        const points = [
            { x: 0, y: 10, value: 10 },
            { x: 10, y: 20, value: 20 },
            { x: 20, y: 15, value: 15 },
            { x: 30, y: 30, value: 30 },
            { x: 40, y: 25, value: 25 },
        ];

        expect(createStepperSegmentsByEdgeStarts(points, [1, 2])).toEqual([
            {
                path: '0,10 L10,10 L10,20',
                dashed: false,
            },
            {
                path: ['10,20', 'L20,20', 'L20,15', 'L30,15', 'L30,30'].join(
                    ' ',
                ),
                dashed: true,
            },
            {
                path: '30,30 L40,30 L40,25',
                dashed: false,
            },
        ]);
    });

    test('cuts the stepper path at null values', () => {
        const points = [
            { x: 0, y: 10, value: 10 },
            { x: 10, y: 20, value: 20 },
            { x: 20, y: 20, value: null },
            { x: 30, y: 30, value: 30 },
            { x: 40, y: 15, value: 15 },
        ];

        expect(createStepperSegmentsByEdgeStarts(points, [])).toEqual([
            {
                path: '0,10 L10,10 L10,20',
                dashed: false,
            },
            {
                path: '30,30 L40,30 L40,15',
                dashed: false,
            },
        ]);
    });

    test('cuts the stepper path at undefined values', () => {
        const points = [
            { x: 0, y: 10, value: 10 },
            { x: 10, y: 20, value: 20 },
            { x: 20, y: 20, value: undefined },
            { x: 30, y: 30, value: 30 },
            { x: 40, y: 15, value: 15 },
        ];

        expect(createStepperSegmentsByEdgeStarts(points, [])).toEqual([
            {
                path: '0,10 L10,10 L10,20',
                dashed: false,
            },
            {
                path: '30,30 L40,30 L40,15',
                dashed: false,
            },
        ]);
    });

    test('does not connect points across consecutive null values', () => {
        const points = [
            { x: 0, y: 10, value: 10 },
            { x: 10, y: 20, value: 20 },
            { x: 20, y: 0, value: null },
            { x: 30, y: 0, value: null },
            { x: 40, y: 30, value: 30 },
            { x: 50, y: 40, value: 40 },
        ];

        expect(createStepperSegmentsByEdgeStarts(points, [])).toEqual([
            {
                path: '0,10 L10,10 L10,20',
                dashed: false,
            },
            {
                path: '40,30 L50,30 L50,40',
                dashed: false,
            },
        ]);
    });

    test('does not generate a segment for an isolated valid point between null values', () => {
        const points = [
            { x: 0, y: 10, value: null },
            { x: 10, y: 20, value: 20 },
            { x: 20, y: 30, value: null },
        ];

        expect(createStepperSegmentsByEdgeStarts(points, [])).toEqual([]);
    });

    test('treats a point without a value property as invalid', () => {
        const points = [
            { x: 0, y: 10, value: 10 },
            { x: 10, y: 20 },
            { x: 20, y: 30, value: 30 },
        ];

        expect(createStepperSegmentsByEdgeStarts(points, [])).toEqual([]);
    });

    test('cuts the path when x is not finite', () => {
        const points = [
            { x: 0, y: 10, value: 10 },
            { x: 10, y: 20, value: 20 },
            { x: NaN, y: 30, value: 30 },
            { x: 30, y: 40, value: 40 },
            { x: 40, y: 50, value: 50 },
        ];

        expect(createStepperSegmentsByEdgeStarts(points, [])).toEqual([
            {
                path: '0,10 L10,10 L10,20',
                dashed: false,
            },
            {
                path: '30,40 L40,40 L40,50',
                dashed: false,
            },
        ]);
    });

    test('cuts the path when y is not finite', () => {
        const points = [
            { x: 0, y: 10, value: 10 },
            { x: 10, y: 20, value: 20 },
            { x: 20, y: Infinity, value: 30 },
            { x: 30, y: 40, value: 40 },
            { x: 40, y: 50, value: 50 },
        ];

        expect(createStepperSegmentsByEdgeStarts(points, [])).toEqual([
            {
                path: '0,10 L10,10 L10,20',
                dashed: false,
            },
            {
                path: '30,40 L40,40 L40,50',
                dashed: false,
            },
        ]);
    });

    test('preserves the correct dashed state on each side of a null gap', () => {
        const points = [
            { x: 0, y: 10, value: 10 },
            { x: 10, y: 20, value: 20 },
            { x: 20, y: 0, value: null },
            { x: 30, y: 30, value: 30 },
            { x: 40, y: 15, value: 15 },
        ];

        expect(createStepperSegmentsByEdgeStarts(points, [0, 3])).toEqual([
            {
                path: '0,10 L10,10 L10,20',
                dashed: true,
            },
            {
                path: '30,30 L40,30 L40,15',
                dashed: true,
            },
        ]);
    });

    test('ignores dashed edge indices that do not correspond to a valid edge', () => {
        const points = [
            { x: 0, y: 10, value: 10 },
            { x: 10, y: 20, value: 20 },
            { x: 20, y: 30, value: 30 },
        ];

        expect(createStepperSegmentsByEdgeStarts(points, [-1, 2, 10])).toEqual([
            {
                path: ['0,10', 'L10,10', 'L10,20', 'L20,20', 'L20,30'].join(
                    ' ',
                ),
                dashed: false,
            },
        ]);
    });

    test('uses edge-start indices rather than point indices', () => {
        const points = [
            { x: 0, y: 10, value: 10 },
            { x: 10, y: 20, value: 20 },
            { x: 20, y: 30, value: 30 },
            { x: 30, y: 40, value: 40 },
        ];

        expect(createStepperSegmentsByEdgeStarts(points, [1])).toEqual([
            {
                path: '0,10 L10,10 L10,20',
                dashed: false,
            },
            {
                path: '10,20 L20,20 L20,30',
                dashed: true,
            },
            {
                path: '20,30 L30,30 L30,40',
                dashed: false,
            },
        ]);
    });
});

describe('createStraightSegmentsByEdgeStarts', () => {
    test('returns an empty array when points is not an array', () => {
        expect(createStraightSegmentsByEdgeStarts(null, [])).toEqual([]);
        expect(createStraightSegmentsByEdgeStarts(undefined, [])).toEqual([]);
        expect(createStraightSegmentsByEdgeStarts({}, [])).toEqual([]);
    });

    test('returns an empty array when there are fewer than two points', () => {
        expect(createStraightSegmentsByEdgeStarts([], [])).toEqual([]);
        expect(
            createStraightSegmentsByEdgeStarts([{ x: 0, y: 10 }], []),
        ).toEqual([]);
    });

    test('creates one solid segment when no dashed edge is provided', () => {
        const points = [
            { x: 0, y: 10 },
            { x: 10, y: 20 },
            { x: 20, y: 30 },
        ];

        expect(createStraightSegmentsByEdgeStarts(points, [])).toEqual([
            {
                path: '0,10 L10,20 L20,30',
                dashed: false,
            },
        ]);
    });

    test('accepts an omitted dashedEdgeStarts argument', () => {
        const points = [
            { x: 0, y: 10 },
            { x: 10, y: 20 },
        ];

        expect(createStraightSegmentsByEdgeStarts(points)).toEqual([
            {
                path: '0,10 L10,20',
                dashed: false,
            },
        ]);
    });

    test('creates one dashed segment when the only edge is dashed', () => {
        const points = [
            { x: 0, y: 10 },
            { x: 10, y: 20 },
        ];

        expect(createStraightSegmentsByEdgeStarts(points, [0])).toEqual([
            {
                path: '0,10 L10,20',
                dashed: true,
            },
        ]);
    });

    test('accepts dashed edge starts as an array', () => {
        const points = [
            { x: 0, y: 10 },
            { x: 10, y: 20 },
            { x: 20, y: 30 },
        ];

        expect(createStraightSegmentsByEdgeStarts(points, [1])).toEqual([
            {
                path: '0,10 L10,20',
                dashed: false,
            },
            {
                path: '10,20 L20,30',
                dashed: true,
            },
        ]);
    });

    test('accepts dashed edge starts as a Set', () => {
        const points = [
            { x: 0, y: 10 },
            { x: 10, y: 20 },
            { x: 20, y: 30 },
        ];

        expect(
            createStraightSegmentsByEdgeStarts(points, new Set([1])),
        ).toEqual([
            {
                path: '0,10 L10,20',
                dashed: false,
            },
            {
                path: '10,20 L20,30',
                dashed: true,
            },
        ]);
    });

    test('returns one dashed run when all edges are dashed', () => {
        const points = [
            { x: 0, y: 10 },
            { x: 10, y: 20 },
            { x: 20, y: 30 },
            { x: 30, y: 40 },
        ];

        expect(createStraightSegmentsByEdgeStarts(points, [0, 1, 2])).toEqual([
            {
                path: '0,10 L10,20 L20,30 L30,40',
                dashed: true,
            },
        ]);
    });

    test('merges consecutive solid edges into one run', () => {
        const points = [
            { x: 0, y: 10 },
            { x: 10, y: 20 },
            { x: 20, y: 30 },
            { x: 30, y: 40 },
        ];

        expect(createStraightSegmentsByEdgeStarts(points, [2])).toEqual([
            {
                path: '0,10 L10,20 L20,30',
                dashed: false,
            },
            {
                path: '20,30 L30,40',
                dashed: true,
            },
        ]);
    });

    test('merges consecutive dashed edges into one run', () => {
        const points = [
            { x: 0, y: 10 },
            { x: 10, y: 20 },
            { x: 20, y: 30 },
            { x: 30, y: 40 },
        ];

        expect(createStraightSegmentsByEdgeStarts(points, [1, 2])).toEqual([
            {
                path: '0,10 L10,20',
                dashed: false,
            },
            {
                path: '10,20 L20,30 L30,40',
                dashed: true,
            },
        ]);
    });

    test('creates separate runs whenever dashed state changes', () => {
        const points = [
            { x: 0, y: 10 },
            { x: 10, y: 20 },
            { x: 20, y: 30 },
            { x: 30, y: 40 },
        ];

        expect(createStraightSegmentsByEdgeStarts(points, [0, 2])).toEqual([
            {
                path: '0,10 L10,20',
                dashed: true,
            },
            {
                path: '10,20 L20,30',
                dashed: false,
            },
            {
                path: '20,30 L30,40',
                dashed: true,
            },
        ]);
    });

    test('creates alternating solid and dashed runs correctly', () => {
        const points = [
            { x: 0, y: 0 },
            { x: 10, y: 10 },
            { x: 20, y: 20 },
            { x: 30, y: 30 },
            { x: 40, y: 40 },
            { x: 50, y: 50 },
        ];

        expect(createStraightSegmentsByEdgeStarts(points, [1, 3])).toEqual([
            {
                path: '0,0 L10,10',
                dashed: false,
            },
            {
                path: '10,10 L20,20',
                dashed: true,
            },
            {
                path: '20,20 L30,30',
                dashed: false,
            },
            {
                path: '30,30 L40,40',
                dashed: true,
            },
            {
                path: '40,40 L50,50',
                dashed: false,
            },
        ]);
    });

    test('duplicates the boundary point when starting a new run', () => {
        const points = [
            { x: 0, y: 10 },
            { x: 10, y: 20 },
            { x: 20, y: 30 },
        ];

        const result = createStraightSegmentsByEdgeStarts(points, [1]);

        expect(result).toEqual([
            {
                path: '0,10 L10,20',
                dashed: false,
            },
            {
                path: '10,20 L20,30',
                dashed: true,
            },
        ]);

        expect(result[0].path.endsWith('10,20')).toBe(true);
        expect(result[1].path.startsWith('10,20')).toBe(true);
    });

    test('uses edge-start indices rather than destination point indices', () => {
        const points = [
            { x: 0, y: 10 },
            { x: 10, y: 20 },
            { x: 20, y: 30 },
            { x: 30, y: 40 },
        ];

        expect(createStraightSegmentsByEdgeStarts(points, [1])).toEqual([
            {
                path: '0,10 L10,20',
                dashed: false,
            },
            {
                path: '10,20 L20,30',
                dashed: true,
            },
            {
                path: '20,30 L30,40',
                dashed: false,
            },
        ]);
    });

    test('correctly dashes the first edge only', () => {
        const points = [
            { x: 0, y: 10 },
            { x: 10, y: 20 },
            { x: 20, y: 30 },
            { x: 30, y: 40 },
        ];

        expect(createStraightSegmentsByEdgeStarts(points, [0])).toEqual([
            {
                path: '0,10 L10,20',
                dashed: true,
            },
            {
                path: '10,20 L20,30 L30,40',
                dashed: false,
            },
        ]);
    });

    test('correctly dashes the last edge only', () => {
        const points = [
            { x: 0, y: 10 },
            { x: 10, y: 20 },
            { x: 20, y: 30 },
            { x: 30, y: 40 },
        ];

        expect(createStraightSegmentsByEdgeStarts(points, [2])).toEqual([
            {
                path: '0,10 L10,20 L20,30',
                dashed: false,
            },
            {
                path: '20,30 L30,40',
                dashed: true,
            },
        ]);
    });

    test('ignores dashed edge indices outside the available edge range', () => {
        const points = [
            { x: 0, y: 10 },
            { x: 10, y: 20 },
            { x: 20, y: 30 },
        ];

        expect(createStraightSegmentsByEdgeStarts(points, [-1, 2, 10])).toEqual(
            [
                {
                    path: '0,10 L10,20 L20,30',
                    dashed: false,
                },
            ],
        );
    });

    test('ignores duplicate dashed edge indices', () => {
        const points = [
            { x: 0, y: 10 },
            { x: 10, y: 20 },
            { x: 20, y: 30 },
        ];

        expect(createStraightSegmentsByEdgeStarts(points, [1, 1, 1])).toEqual([
            {
                path: '0,10 L10,20',
                dashed: false,
            },
            {
                path: '10,20 L20,30',
                dashed: true,
            },
        ]);
    });

    test('supports negative coordinates', () => {
        const points = [
            { x: -20, y: -10 },
            { x: -10, y: 0 },
            { x: 0, y: 10 },
        ];

        expect(createStraightSegmentsByEdgeStarts(points, [0])).toEqual([
            {
                path: '-20,-10 L-10,0',
                dashed: true,
            },
            {
                path: '-10,0 L0,10',
                dashed: false,
            },
        ]);
    });

    test('supports decimal coordinates', () => {
        const points = [
            { x: 0.5, y: 10.25 },
            { x: 12.75, y: 20.5 },
        ];

        expect(createStraightSegmentsByEdgeStarts(points, [])).toEqual([
            {
                path: '0.5,10.25 L12.75,20.5',
                dashed: false,
            },
        ]);
    });
});

describe('mapSampledSeriesToSourceIndices', () => {
    test('returns an empty array when sourceSeries is not an array', () => {
        expect(mapSampledSeriesToSourceIndices(null, [])).toEqual([]);
        expect(mapSampledSeriesToSourceIndices(undefined, [])).toEqual([]);
        expect(mapSampledSeriesToSourceIndices({}, [])).toEqual([]);
    });

    test('returns an empty array when sampledSeries is not an array', () => {
        expect(mapSampledSeriesToSourceIndices([], null)).toEqual([]);
        expect(mapSampledSeriesToSourceIndices([], undefined)).toEqual([]);
        expect(mapSampledSeriesToSourceIndices([], {})).toEqual([]);
    });

    test('returns an empty array when sampledSeries is empty', () => {
        expect(mapSampledSeriesToSourceIndices([10, 20, 30], [])).toEqual([]);
    });

    test('maps sampled primitive values to their source indices', () => {
        const sourceSeries = [10, 20, 30, 40, 50];
        const sampledSeries = [10, 30, 50];

        expect(
            mapSampledSeriesToSourceIndices(sourceSeries, sampledSeries),
        ).toEqual([0, 2, 4]);
    });

    test('maps all values when sampledSeries is identical to sourceSeries', () => {
        const sourceSeries = [10, 20, 30];

        expect(
            mapSampledSeriesToSourceIndices(sourceSeries, sourceSeries),
        ).toEqual([0, 1, 2]);
    });

    test('returns -1 for sampled values that do not exist in sourceSeries', () => {
        const sourceSeries = [10, 20, 30];
        const sampledSeries = [10, 99, 30];

        expect(
            mapSampledSeriesToSourceIndices(sourceSeries, sampledSeries),
        ).toEqual([0, -1, 2]);
    });

    test('continues searching from the current source cursor after an unmatched value', () => {
        const sourceSeries = [10, 20, 30, 40];
        const sampledSeries = [20, 999, 40];

        expect(
            mapSampledSeriesToSourceIndices(sourceSeries, sampledSeries),
        ).toEqual([1, -1, 3]);
    });

    test('maps duplicate primitive values in source order', () => {
        const sourceSeries = [10, 20, 20, 20, 30];
        const sampledSeries = [20, 20, 30];

        expect(
            mapSampledSeriesToSourceIndices(sourceSeries, sampledSeries),
        ).toEqual([1, 2, 4]);
    });

    test('does not reuse an earlier duplicate source value', () => {
        const sourceSeries = [10, 20, 20];
        const sampledSeries = [20, 20, 20];

        expect(
            mapSampledSeriesToSourceIndices(sourceSeries, sampledSeries),
        ).toEqual([1, 2, -1]);
    });

    test('preserves source order when matching repeated values', () => {
        const sourceSeries = [1, 2, 1, 2, 1];
        const sampledSeries = [1, 2, 1];

        expect(
            mapSampledSeriesToSourceIndices(sourceSeries, sampledSeries),
        ).toEqual([0, 1, 2]);
    });

    test('does not search backwards in sourceSeries', () => {
        const sourceSeries = [10, 20, 30];
        const sampledSeries = [30, 10];

        expect(
            mapSampledSeriesToSourceIndices(sourceSeries, sampledSeries),
        ).toEqual([2, -1]);
    });

    test('matches NaN values because Object.is is used', () => {
        const sourceSeries = [10, NaN, 30];
        const sampledSeries = [NaN];

        expect(
            mapSampledSeriesToSourceIndices(sourceSeries, sampledSeries),
        ).toEqual([1]);
    });

    test('distinguishes positive zero and negative zero because Object.is is used', () => {
        const sourceSeries = [0, -0, 10];

        expect(mapSampledSeriesToSourceIndices(sourceSeries, [-0])).toEqual([
            1,
        ]);

        expect(mapSampledSeriesToSourceIndices(sourceSeries, [0])).toEqual([0]);
    });

    test('matches null and undefined values', () => {
        const sourceSeries = [10, null, undefined, 20];
        const sampledSeries = [null, undefined];

        expect(
            mapSampledSeriesToSourceIndices(sourceSeries, sampledSeries),
        ).toEqual([1, 2]);
    });

    test('matches strings and booleans using Object.is semantics', () => {
        const sourceSeries = ['a', true, false, 'b'];
        const sampledSeries = [true, false, 'b'];

        expect(
            mapSampledSeriesToSourceIndices(sourceSeries, sampledSeries),
        ).toEqual([1, 2, 3]);
    });

    test('matches objects only when they are the same reference', () => {
        const first = { value: 10 };
        const second = { value: 20 };

        const sourceSeries = [first, second];
        const sampledSeries = [second];

        expect(
            mapSampledSeriesToSourceIndices(sourceSeries, sampledSeries),
        ).toEqual([1]);
    });

    test('does not match structurally equal objects with different references', () => {
        const sourceSeries = [{ value: 10 }, { value: 20 }];

        const sampledSeries = [{ value: 10 }];

        expect(
            mapSampledSeriesToSourceIndices(sourceSeries, sampledSeries),
        ).toEqual([-1]);
    });

    test('maps repeated object references in source order', () => {
        const point = { value: 10 };

        const sourceSeries = [point, { value: 20 }, point];

        const sampledSeries = [point, point];

        expect(
            mapSampledSeriesToSourceIndices(sourceSeries, sampledSeries),
        ).toEqual([0, 2]);
    });

    test('returns -1 once no matching source occurrence remains', () => {
        const point = { value: 10 };

        const sourceSeries = [point, point];
        const sampledSeries = [point, point, point];

        expect(
            mapSampledSeriesToSourceIndices(sourceSeries, sampledSeries),
        ).toEqual([0, 1, -1]);
    });

    test('handles a source series shorter than the sampled series', () => {
        const sourceSeries = [10, 20];
        const sampledSeries = [10, 20, 30, 40];

        expect(
            mapSampledSeriesToSourceIndices(sourceSeries, sampledSeries),
        ).toEqual([0, 1, -1, -1]);
    });

    test('returns only -1 values when sourceSeries is empty', () => {
        expect(mapSampledSeriesToSourceIndices([], [10, 20, 30])).toEqual([
            -1, -1, -1,
        ]);
    });
});

describe('deepClone', () => {
    describe('primitive values', () => {
        test('returns null as-is', () => {
            expect(deepClone(null)).toBeNull();
        });

        test('returns undefined as-is', () => {
            expect(deepClone(undefined)).toBeUndefined();
        });

        test('returns strings as-is', () => {
            expect(deepClone('we are still here')).toBe('we are still here');
        });

        test('returns numbers as-is', () => {
            expect(deepClone(42)).toBe(42);
        });

        test('returns NaN as-is', () => {
            expect(deepClone(NaN)).toBeNaN();
        });

        test('returns Infinity as-is', () => {
            expect(deepClone(Infinity)).toBe(Infinity);
        });

        test('returns booleans as-is', () => {
            expect(deepClone(true)).toBe(true);
            expect(deepClone(false)).toBe(false);
        });

        test('returns bigint values as-is', () => {
            expect(deepClone(123n)).toBe(123n);
        });

        test('returns symbols as-is', () => {
            const symbol = Symbol('test');

            expect(deepClone(symbol)).toBe(symbol);
        });

        test('returns functions as-is', () => {
            const fn = () => 'we are still here';

            expect(deepClone(fn)).toBe(fn);
        });
    });

    describe('plain objects', () => {
        test('clones a plain object', () => {
            const source = {
                A: 'A',
                B: 2,
            };

            const cloned = deepClone(source);

            expect(cloned).toEqual(source);
            expect(cloned).not.toBe(source);
        });

        test('deeply clones nested objects', () => {
            const source = {
                user: {
                    profile: {
                        A: 'A',
                    },
                },
            };

            const cloned = deepClone(source);

            expect(cloned).toEqual(source);
            expect(cloned).not.toBe(source);
            expect(cloned.user).not.toBe(source.user);
            expect(cloned.user.profile).not.toBe(source.user.profile);
        });

        test('does not mutate the source object', () => {
            const source = {
                nested: {
                    value: 1,
                },
            };

            const cloned = deepClone(source);

            cloned.nested.value = 2;

            expect(source.nested.value).toBe(1);
            expect(cloned.nested.value).toBe(2);
        });

        test('only clones enumerable own string properties', () => {
            const prototype = {
                inherited: 'inherited',
            };

            const source = Object.create(prototype);

            source.own = 'own';

            Object.defineProperty(source, 'hidden', {
                enumerable: false,
                value: 'hidden',
            });

            const cloned = deepClone(source);

            expect(cloned).toEqual({
                own: 'own',
            });

            expect('inherited' in cloned).toBe(false);
            expect('hidden' in cloned).toBe(false);
        });

        test('does not clone symbol properties', () => {
            const symbol = Symbol('secret');

            const source = {
                value: 1979,
                [symbol]: 'secret',
            };

            const cloned = deepClone(source);

            expect(cloned.value).toBe(1979);
            expect(cloned[symbol]).toBeUndefined();
        });

        test('evaluates enumerable getters and clones their returned value', () => {
            const source = {
                get nested() {
                    return {
                        value: 1979,
                    };
                },
            };

            const cloned = deepClone(source);

            expect(cloned).toEqual({
                nested: {
                    value: 1979,
                },
            });

            expect(cloned.nested).not.toBe(source.nested);
        });
    });

    describe('arrays', () => {
        test('clones an array', () => {
            const source = [1, 2, 3];

            const cloned = deepClone(source);

            expect(cloned).toEqual(source);
            expect(cloned).not.toBe(source);
        });

        test('deeply clones array items', () => {
            const source = [
                {
                    value: 1,
                },
                {
                    value: 2,
                },
            ];

            const cloned = deepClone(source);

            expect(cloned).toEqual(source);
            expect(cloned[0]).not.toBe(source[0]);
            expect(cloned[1]).not.toBe(source[1]);
        });

        test('clones nested arrays', () => {
            const source = [
                [1, 2],
                [3, 4],
            ];

            const cloned = deepClone(source);

            expect(cloned).toEqual(source);
            expect(cloned[0]).not.toBe(source[0]);
            expect(cloned[1]).not.toBe(source[1]);
        });

        test('preserves shared object references inside arrays', () => {
            const shared = { value: 1979 };
            const source = [shared, shared];
            const cloned = deepClone(source);
            expect(cloned[0]).not.toBe(shared);
            expect(cloned[0]).toBe(cloned[1]);
        });
    });

    describe('Date', () => {
        test('clones Date instances', () => {
            const source = new Date('2042-01-01T12:00:00.000Z');
            const cloned = deepClone(source);
            expect(cloned).toBeInstanceOf(Date);
            expect(cloned).not.toBe(source);
            expect(cloned.getTime()).toBe(source.getTime());
        });

        test('cloned Date can be modified independently', () => {
            const source = new Date('2042-01-01T12:00:00.000Z');
            const cloned = deepClone(source);
            cloned.setFullYear(2030);
            expect(source.getFullYear()).not.toBe(2030);
        });
    });

    describe('RegExp', () => {
        test('clones RegExp instances', () => {
            const source = /fukkit/giu;
            const cloned = deepClone(source);
            expect(cloned).toBeInstanceOf(RegExp);
            expect(cloned).not.toBe(source);
            expect(cloned.source).toBe(source.source);
            expect(cloned.flags).toBe(source.flags);
        });
    });

    describe('Map', () => {
        test('clones a Map', () => {
            const source = new Map([
                ['a', 1],
                ['b', 2],
            ]);

            const cloned = deepClone(source);

            expect(cloned).toBeInstanceOf(Map);
            expect(cloned).not.toBe(source);
            expect([...cloned.entries()]).toEqual([
                ['a', 1],
                ['b', 2],
            ]);
        });

        test('deeply clones Map values', () => {
            const value = {
                nested: {
                    value: 1979,
                },
            };
            const source = new Map([['item', value]]);
            const cloned = deepClone(source);
            const clonedValue = cloned.get('item');
            expect(clonedValue).toEqual(value);
            expect(clonedValue).not.toBe(value);
            expect(clonedValue.nested).not.toBe(value.nested);
        });

        test('deeply clones Map object keys', () => {
            const key = {
                id: 1,
            };

            const source = new Map([[key, 'value']]);
            const cloned = deepClone(source);
            const clonedKey = [...cloned.keys()][0];
            expect(clonedKey).toEqual(key);
            expect(clonedKey).not.toBe(key);
            expect(cloned.get(clonedKey)).toBe('value');
            expect(cloned.has(key)).toBe(false);
        });

        test('preserves shared references between Map keys and values', () => {
            const shared = {
                value: 1979,
            };

            const source = new Map([[shared, shared]]);
            const cloned = deepClone(source);
            const [clonedKey, clonedValue] = [...cloned.entries()][0];
            expect(clonedKey).not.toBe(shared);
            expect(clonedKey).toBe(clonedValue);
        });

        test('supports a Map containing itself', () => {
            const source = new Map();
            source.set('self', source);
            const cloned = deepClone(source);
            expect(cloned).not.toBe(source);
            expect(cloned.get('self')).toBe(cloned);
        });

        test('supports a Map using itself as a key', () => {
            const source = new Map();
            source.set(source, 'self');
            const cloned = deepClone(source);
            expect(cloned).not.toBe(source);
            expect(cloned.get(cloned)).toBe('self');
        });
    });

    describe('Set', () => {
        test('clones a Set', () => {
            const source = new Set([1, 2, 3]);
            const cloned = deepClone(source);
            expect(cloned).toBeInstanceOf(Set);
            expect(cloned).not.toBe(source);
            expect([...cloned]).toEqual([1, 2, 3]);
        });

        test('deeply clones Set values', () => {
            const value = {
                nested: {
                    value: 1979,
                },
            };
            const source = new Set([value]);
            const cloned = deepClone(source);
            const clonedValue = [...cloned][0];
            expect(clonedValue).toEqual(value);
            expect(clonedValue).not.toBe(value);
            expect(clonedValue.nested).not.toBe(value.nested);
        });

        test('supports a Set containing itself', () => {
            const source = new Set();
            source.add(source);
            const cloned = deepClone(source);
            expect(cloned).not.toBe(source);
            expect(cloned.has(cloned)).toBe(true);
            expect(cloned.has(source)).toBe(false);
        });
    });

    describe('shared references', () => {
        test('preserves shared references', () => {
            const shared = {
                value: 1979,
            };
            const source = {
                first: shared,
                second: shared,
            };
            const cloned = deepClone(source);
            expect(cloned.first).not.toBe(shared);
            expect(cloned.first).toBe(cloned.second);
        });

        test('preserves shared references across nested structures', () => {
            const shared = {
                value: 1979,
            };
            const source = {
                object: shared,
                array: [shared],
                map: new Map([['value', shared]]),
                set: new Set([shared]),
            };
            const cloned = deepClone(source);
            expect(cloned.object).toBe(cloned.array[0]);
            expect(cloned.object).toBe(cloned.map.get('value'));
            expect([...cloned.set][0]).toBe(cloned.object);
        });
    });

    describe('circular references', () => {
        test('clones an object that references itself', () => {
            const source = {
                name: 'root',
            };

            source.self = source;
            const cloned = deepClone(source);
            expect(cloned).not.toBe(source);
            expect(cloned.name).toBe('root');
            expect(cloned.self).toBe(cloned);
        });

        test('clones mutually circular objects', () => {
            const first = { name: 'A' };
            const second = { name: 'B' };
            first.other = second;
            second.other = first;
            const cloned = deepClone(first);
            expect(cloned).not.toBe(first);
            expect(cloned.other).not.toBe(second);
            expect(cloned.name).toBe('A');
            expect(cloned.other.name).toBe('B');
            expect(cloned.other.other).toBe(cloned);
        });

        test('clones a circular array', () => {
            const source = [];
            source.push(source);
            const cloned = deepClone(source);
            expect(cloned).not.toBe(source);
            expect(cloned[0]).toBe(cloned);
        });

        test('clones circular references across object and array boundaries', () => {
            const source = { children: [] };
            source.children.push(source);
            const cloned = deepClone(source);
            expect(cloned.children).not.toBe(source.children);
            expect(cloned.children[0]).toBe(cloned);
        });

        test('clones circular references involving Map', () => {
            const source = { map: new Map() };
            source.map.set('owner', source);
            const cloned = deepClone(source);
            expect(cloned.map.get('owner')).toBe(cloned);
        });

        test('clones circular references involving Set', () => {
            const source = { set: new Set() };
            source.set.add(source);
            const cloned = deepClone(source);
            expect(cloned.set.has(cloned)).toBe(true);
        });
    });

    describe('Vue refs', () => {
        test('unwraps a ref containing a primitive', () => {
            const source = ref(1979);
            const cloned = deepClone(source);
            expect(cloned).toBe(1979);
        });

        test('unwraps and deeply clones a ref containing an object', () => {
            const value = {
                nested: {
                    value: 1979,
                },
            };
            const source = ref(value);
            const cloned = deepClone(source);
            expect(cloned).toEqual(value);
            expect(cloned).not.toBe(value);
            expect(cloned.nested).not.toBe(value.nested);
        });

        test('unwraps refs nested inside objects', () => {
            const source = {
                A: ref('A'),
                B: ref(2),
            };

            const cloned = deepClone(source);

            expect(cloned).toEqual({
                A: 'A',
                B: 2,
            });
        });

        test('unwraps refs nested inside arrays', () => {
            const source = [
                ref(1),
                ref(2),
                ref({
                    value: 3,
                }),
            ];

            const cloned = deepClone(source);

            expect(cloned).toEqual([
                1,
                2,
                {
                    value: 3,
                },
            ]);
        });

        test('unwraps a shallowRef', () => {
            const value = {
                nested: {
                    value: 1979,
                },
            };
            const source = shallowRef(value);
            const cloned = deepClone(source);
            expect(cloned).toEqual(value);
            expect(cloned).not.toBe(value);
            expect(cloned.nested).not.toBe(value.nested);
        });

        test('does not clone Vue ref internals', () => {
            const source = ref({ value: 1979 });
            const cloned = deepClone(source);
            expect(cloned).toEqual({ value: 1979 });
            expect(cloned.dep).toBeUndefined();
            expect(cloned.__v_isRef).toBeUndefined();
        });
    });

    describe('Vue computed refs', () => {
        test('unwraps a computed primitive value', () => {
            const count = ref(1);
            const doubled = computed(() => count.value * 2);
            expect(deepClone(doubled)).toBe(2);
        });

        test('unwraps and clones a computed object', () => {
            const count = ref(1979);
            const source = computed(() => ({
                count: count.value,
                nested: {
                    enabled: true,
                },
            }));
            const cloned = deepClone(source);
            expect(cloned).toEqual({
                count: 1979,
                nested: {
                    enabled: true,
                },
            });
            expect(cloned).not.toBe(source.value);
            expect(cloned.nested).not.toBe(source.value.nested);
        });

        test('unwraps computed refs nested inside objects', () => {
            const A = ref('A');
            const B = ref('B');
            const AB = computed(() => `${A.value} ${B.value}`);
            const source = { AB };
            expect(deepClone(source)).toEqual({ AB: 'A B' });
        });

        test('does not clone ComputedRefImpl internals', () => {
            const count = ref(1);
            const source = computed(() => count.value * 2);
            const cloned = deepClone({ computedValue: source });
            expect(cloned).toEqual({ computedValue: 2 });
            expect(() => JSON.stringify(cloned)).not.toThrow();
        });

        test('produces JSON-safe output from ordinary computed config values', () => {
            const labels = computed(() => ['January', 'February']);
            const source = {
                chart: {
                    labels,
                },
            };
            const cloned = deepClone(source);
            expect(cloned).toEqual({
                chart: {
                    labels: ['January', 'February'],
                },
            });
            expect(() => JSON.stringify(cloned)).not.toThrow();
        });
    });

    describe('Vue reactive objects', () => {
        test('clones a reactive object as a plain object', () => {
            const source = reactive({
                name: 'A',
                nested: {
                    value: 2,
                },
            });
            const cloned = deepClone(source);
            expect(cloned).toEqual({
                name: 'A',
                nested: {
                    value: 2,
                },
            });
            expect(cloned).not.toBe(source);
            expect(isReactive(cloned)).toBe(false);
            expect(isProxy(cloned)).toBe(false);
        });

        test('deeply clones nested reactive objects', () => {
            const source = reactive({
                nested: {
                    value: 1979,
                },
            });
            const cloned = deepClone(source);
            expect(cloned.nested).not.toBe(source.nested);
            expect(cloned.nested).toEqual({ value: 1979 });
        });

        test('handles refs contained inside reactive objects', () => {
            const count = ref(1979);
            const source = reactive({ count });
            const cloned = deepClone(source);
            expect(cloned).toEqual({ count: 1979 });
        });

        test('handles computed values contained inside reactive objects', () => {
            const count = ref(1);
            const doubled = computed(() => count.value * 2);
            const source = reactive({ doubled });
            const cloned = deepClone(source);
            expect(cloned).toEqual({ doubled: 2 });
            expect(() => JSON.stringify(cloned)).not.toThrow();
        });

        test('preserves circular references in reactive objects', () => {
            const raw = { name: 'fukkit' };
            raw.self = raw;
            const source = reactive(raw);
            const cloned = deepClone(source);
            expect(cloned).not.toBe(source);
            expect(cloned.name).toBe('fukkit');
            expect(cloned.self).toBe(cloned);
        });
    });

    describe('mixed structures', () => {
        test('clones a complex mixed structure', () => {
            const shared = { value: 2 };
            const count = ref(1);
            const source = reactive({
                title: 'Chart',
                enabled: true,
                count,
                doubled: computed(() => count.value * 2),
                createdAt: new Date('2042-01-01T12:00:00.000Z'),
                matcher: /chart/gi,
                values: [1, 2, shared],
                metadata: {
                    shared,
                },
                map: new Map([['shared', shared]]),
                set: new Set([shared]),
            });
            const cloned = deepClone(source);
            expect(cloned.title).toBe('Chart');
            expect(cloned.enabled).toBe(true);
            expect(cloned.count).toBe(1);
            expect(cloned.doubled).toBe(2);
            expect(cloned.createdAt).toBeInstanceOf(Date);
            expect(cloned.createdAt).not.toBe(source.createdAt);
            expect(cloned.matcher).toBeInstanceOf(RegExp);
            expect(cloned.matcher.source).toBe('chart');
            expect(cloned.matcher.flags).toBe('gi');
            expect(cloned.values[2]).toBe(cloned.metadata.shared);
            expect(cloned.map.get('shared')).toBe(cloned.metadata.shared);
            expect([...cloned.set][0]).toBe(cloned.metadata.shared);
        });

        test('handles circular mixed structures', () => {
            const source = {
                array: [],
                map: new Map(),
                set: new Set(),
            };
            source.array.push(source);
            source.map.set('root', source);
            source.set.add(source);
            const cloned = deepClone(source);
            expect(cloned.array[0]).toBe(cloned);
            expect(cloned.map.get('root')).toBe(cloned);
            expect(cloned.set.has(cloned)).toBe(true);
        });
    });

    describe('structural config serialization regression', () => {
        test('can JSON.stringify a cloned config containing computed refs', () => {
            const tooltipEnabled = ref(true);
            const source = {
                chart: {
                    tooltip: {
                        show: tooltipEnabled,
                    },
                    title: {
                        text: computed(() => 'FUKKIT'),
                    },
                },
            };
            const cloned = deepClone(source);
            expect(() => JSON.stringify(cloned)).not.toThrow();
            expect(JSON.parse(JSON.stringify(cloned))).toEqual({
                chart: {
                    tooltip: {
                        show: true,
                    },
                    title: {
                        text: 'FUKKIT',
                    },
                },
            });
        });

        test('can JSON.stringify a cloned config containing reactive and computed values', () => {
            const locale = ref('en');
            const source = reactive({
                chart: {
                    locale,
                    labels: computed(() => ['A', 'B', 'C']),
                },
            });
            const cloned = deepClone(source);
            expect(() => JSON.stringify(cloned)).not.toThrow();
            expect(JSON.parse(JSON.stringify(cloned))).toEqual({
                chart: {
                    locale: 'en',
                    labels: ['A', 'B', 'C'],
                },
            });
        });
    });

    // TODO
    describe('known edge cases', () => {
        test.todo(
            'preserves shared identity when the same Date instance appears multiple times',
        );

        test.todo(
            'preserves shared identity when the same RegExp instance appears multiple times',
        );

        test.todo(
            'handles a ref whose value directly references the ref itself',
        );
    });
});

describe('convertConfigColors', () => {
    describe('color detection', () => {
        test.each([
            ['named color', 'red', '#FF0000ff'],
            ['hex shorthand', '#abc', '#aabbccff'],
            ['hex', '#123456', '#123456ff'],
            ['hex with alpha', '#12345680', '#12345680'],
            ['rgb', 'rgb(255, 0, 0)', '#ff0000ff'],
            ['rgba', 'rgba(255, 0, 0, 0.5)', '#ff000080'],
            ['rgb with percentages', 'rgb(100% 0% 0%)', '#ff0000ff'],
            ['hsl', 'hsl(120, 100%, 50%)', '#00ff00ff'],
            ['hsla', 'hsla(120, 100%, 50%, 0.5)', '#00ff0080'],
            ['oklch', 'oklch(0% 0 0)', '#000000ff'],
            ['transparent', 'transparent', '#FFFFFF00'],
        ])('converts %s', (_, input, expected) => {
            const config = { color: input };
            convertConfigColors(config);
            expect(config.color).toBe(expected);
        });

        test('converts color fields and preserves arbitrary string fields', () => {
            const config = {
                backgroundColor: 'red',
                stroke: 'blue',
                customProperty: '#fff',
                arbitraryKey: 'rgb(0, 255, 0)',
            };

            convertConfigColors(config);

            expect(config).toEqual({
                backgroundColor: '#FF0000ff',
                stroke: '#0000FFff',
                customProperty: '#fff',
                arbitraryKey: 'rgb(0, 255, 0)',
            });
        });

        test('preserves valid color names in non-color properties', () => {
            const config = {
                status: 'red',
                label: 'blue',
            };
            convertConfigColors(config);
            expect(config.status).toBe('red');
            expect(config.label).toBe('blue');
        });
    });

    describe('non-color values', () => {
        test.each([
            ['empty string', ''],
            ['regular text', 'My chart'],
            ['unknown color', 'not-a-color'],
            ['invalid hex', '#xyz'],
            ['invalid rgb', 'rgb(invalid)'],
            ['CSS variable', 'var(--primary-color)'],
            ['number', 42],
            ['zero', 0],
            ['boolean', true],
            ['null', null],
            ['undefined', undefined],
            ['NaN', NaN],
        ])('preserves %s', (_, value) => {
            const config = { value };
            convertConfigColors(config);
            expect(config.value).toEqual(value);
        });

        test('preserves functions', () => {
            const fn = () => 'red';
            const config = { callback: fn };
            convertConfigColors(config);
            expect(config.callback).toBe(fn);
        });

        test('preserves non-plain objects', () => {
            const date = new Date();
            const map = new Map([['color', 'red']]);
            const set = new Set(['blue']);
            const config = { date, map, set };
            convertConfigColors(config);
            expect(config.date).toBe(date);
            expect(config.map).toBe(map);
            expect(config.set).toBe(set);
            expect(map.get('color')).toBe('red');
            expect(set.has('blue')).toBe(true);
        });
    });

    describe('recursive traversal', () => {
        test('converts deeply nested colors', () => {
            const config = {
                theme: {
                    chart: {
                        elements: {
                            stroke: {
                                color: 'red',
                                width: 2,
                            },
                        },
                    },
                },
            };

            convertConfigColors(config);
            expect(config.theme.chart.elements.stroke).toEqual({
                color: '#FF0000ff',
                width: 2,
            });
        });

        test('converts color strings inside arrays', () => {
            const config = {
                palette: ['red', '#fff', 'rgb(0, 0, 255)', 'invalid'],
            };

            convertConfigColors(config);
            expect(config.palette).toEqual([
                '#FF0000ff',
                '#ffffffff',
                '#0000ffff',
                'invalid',
            ]);
        });

        test('converts nested arrays and objects', () => {
            const config = {
                series: [
                    {
                        color: 'red',
                        values: [1, 2, 3],
                    },
                    {
                        color: 'blue',
                        nested: [
                            'green',
                            {
                                fill: '#abc',
                                stroke: {
                                    color: 'transparent',
                                },
                            },
                        ],
                    },
                ],
            };

            convertConfigColors(config);
            expect(config.series[0].color).toBe('#FF0000ff');
            expect(config.series[0].values).toEqual([1, 2, 3]);
            expect(config.series[1].color).toBe('#0000FFff');
            expect(config.series[1].nested[0]).toBe('green');
            expect(config.series[1].nested[1].fill).toBe('#aabbccff');
            expect(config.series[1].nested[1].stroke.color).toBe('#FFFFFF00');
        });

        test('supports a root-level array', () => {
            const config = ['red', { fill: 'blue' }, ['#fff', 'invalid']];
            const result = convertConfigColors(config);
            expect(result).toEqual([
                'red',
                { fill: '#0000FFff' },
                ['#fff', 'invalid'],
            ]);
        });
    });

    describe('Vue reactivity', () => {
        test('supports a reactive root config', () => {
            const config = reactive({
                color: 'red',
                nested: {
                    fill: 'blue',
                },
            });
            const result = convertConfigColors(config);
            expect(result).toBe(toRaw(config));
            expect(config.color).toBe('#FF0000ff');
            expect(config.nested.fill).toBe('#0000FFff');
        });

        test('converts string refs stored in plain objects', () => {
            const color = ref('red');
            const config = { color };
            convertConfigColors(config);
            expect(config.color).toBe('#FF0000ff');
            expect(color.value).toBe('red');
        });

        test('preserves non-color refs', () => {
            const label = ref('My chart');
            const config = { label };
            convertConfigColors(config);
            expect(config.label).toBe(label);
            expect(label.value).toBe('My chart');
        });

        test('traverses plain objects inside shallow refs', () => {
            const theme = shallowRef({
                fill: 'red',
                stroke: 'blue',
            });
            const config = { theme };
            convertConfigColors(config);
            expect(config.theme).toBe(theme);
            expect(theme.value).toEqual({
                fill: '#FF0000ff',
                stroke: '#0000FFff',
            });
        });

        test('skips nested reactive objects', () => {
            const nested = reactive({ color: 'red' });
            const config = { nested };
            convertConfigColors(config);
            expect(config.nested).toBe(nested);
            expect(nested.color).toBe('red');
        });
    });

    describe('references and mutation', () => {
        test('mutates the original config', () => {
            const config = { color: 'red' };
            const result = convertConfigColors(config);
            expect(result).toBe(config);
            expect(config.color).toBe('#FF0000ff');
        });

        test('preserves nested object and array references', () => {
            const nested = { color: 'red' };
            const palette = ['blue'];
            const config = { nested, palette };
            convertConfigColors(config);
            expect(config.nested).toBe(nested);
            expect(config.palette).toBe(palette);
            expect(nested.color).toBe('#FF0000ff');
            expect(palette[0]).toBe('#0000FFff');
        });

        test('handles circular references', () => {
            const config = { color: 'red' };
            config.self = config;
            expect(() => convertConfigColors(config)).not.toThrow();
            expect(config.color).toBe('#FF0000ff');
            expect(config.self).toBe(config);
        });

        test('handles shared object references', () => {
            const shared = { fill: 'blue' };
            const config = {
                first: shared,
                second: shared,
            };
            convertConfigColors(config);
            expect(config.first).toBe(shared);
            expect(config.second).toBe(shared);
            expect(shared.fill).toBe('#0000FFff');
        });

        test('remains unvaried', () => {
            const config = {
                color: 'red',
                palette: ['blue', '#fff'],
            };
            convertConfigColors(config);
            const firstResult = structuredClone(config);
            convertConfigColors(config);
            expect(config).toEqual(firstResult);
        });

        test('respects a provided WeakSet', () => {
            const config = { color: 'red' };
            const seen = new WeakSet([config]);
            convertConfigColors(config, seen);
            expect(config.color).toBe('red');
        });

        test('handles null and undefined root values', () => {
            expect(convertConfigColors(null)).toBeNull();
            expect(convertConfigColors(undefined)).toBeUndefined();
        });
    });
});
