import { toRaw, isRef, unref } from 'vue';
import errors from './errors.json';

export function makeDonut(
    item,
    cx,
    cy,
    rx,
    ry,
    piProportion = 1.99999,
    piMult = 2,
    arcAmpl = 1.45,
    degrees = 360,
    rotation = 105.25,
    size = 0,
) {
    const { series } = item;
    if (!series || series.length === 0) {
        return [];
    }

    const sum = series.reduce((total, s) => total + s.value, 0);

    const ratios = [];
    let acc = 0;

    for (let i = 0; i < series.length; i++) {
        const rawVal = series[i].value;
        const isSingle = series.length === 1;

        // Force 360° when single datapoint
        const proportion = isSingle ? 1 : sum > 0 ? rawVal / sum : 0;
        const ratio = proportion * (Math.PI * piProportion);
        const midProportion = isSingle ? 0.5 : sum > 0 ? rawVal / 2 / sum : 0.5;
        const midRatio = midProportion * (Math.PI * piMult);
        const { startX, startY, endX, endY, path } = createArc(
            [cx, cy],
            [rx, ry],
            [acc, ratio],
            rotation,
            degrees,
            piMult,
        );
        const inner = createArc(
            [cx, cy],
            [rx - size, ry - size],
            [acc, ratio],
            rotation,
            degrees,
            piMult,
            true,
        );
        const center = createArc(
            [cx, cy],
            [rx * arcAmpl, ry * arcAmpl],
            [acc, midRatio],
            rotation,
            degrees,
            piMult,
        );
        ratios.push({
            arcSlice: `${path} L ${inner.startX} ${inner.startY} ${inner.path} L ${startX} ${startY}`,
            cx: checkNaN(cx),
            cy: checkNaN(cy),
            ...series[i],
            proportion: checkNaN(proportion),
            ratio: checkNaN(ratio),
            path: path.replaceAll('NaN', '0'),
            startX: checkNaN(startX),
            startY: checkNaN(startY),
            endX: checkNaN(endX),
            endY: checkNaN(endY),
            separator: {
                x: inner.startX,
                y: inner.startY,
            },
            firstSeparator: {
                x: Number(inner.path.split(' ').at(-2)),
                y: Number(inner.path.split(' ').at(-1)),
            },
            center,
        });
        acc += ratio;
    }
    return ratios;
}

export function addVector([a1, a2], [b1, b2]) {
    return [a1 + b1, a2 + b2];
}

export function matrixTimes([[a, b], [c, d]], [x, y]) {
    return [a * x + b * y, c * x + d * y];
}

export function rotateMatrix(x) {
    return [
        [Math.cos(x), -Math.sin(x)],
        [Math.sin(x), Math.cos(x)],
    ];
}

export function createArc(
    [cx, cy],
    [rx, ry],
    [position, ratio],
    phi,
    degrees = 360,
    piMult = 2,
    reverse = false,
) {
    ratio = ratio % (piMult * Math.PI);
    const rotMatrix = rotateMatrix(phi);
    const [sX, sY] = addVector(
        matrixTimes(rotMatrix, [
            rx * Math.cos(position),
            ry * Math.sin(position),
        ]),
        [cx, cy],
    );
    const [eX, eY] = addVector(
        matrixTimes(rotMatrix, [
            rx * Math.cos(position + ratio),
            ry * Math.sin(position + ratio),
        ]),
        [cx, cy],
    );
    const fA = ratio > Math.PI ? 1 : 0;
    const fS = ratio > 0 ? (reverse ? 0 : 1) : reverse ? 1 : 0;
    return {
        startX: reverse ? checkNaN(eX) : checkNaN(sX),
        startY: reverse ? checkNaN(eY) : checkNaN(sY),
        endX: reverse ? checkNaN(sX) : checkNaN(eX),
        endY: reverse ? checkNaN(sY) : checkNaN(eY),
        path: `M${reverse ? checkNaN(eX) : checkNaN(sX)} ${reverse ? checkNaN(eY) : checkNaN(sY)} A ${[
            checkNaN(rx),
            checkNaN(ry),
            checkNaN((phi / (piMult * Math.PI)) * degrees),
            checkNaN(fA),
            checkNaN(fS),
            reverse ? checkNaN(sX) : checkNaN(eX),
            reverse ? checkNaN(sY) : checkNaN(eY),
        ].join(' ')}`,
    };
}

export function treeShake({ defaultConfig, userConfig }) {
    const finalConfig = { ...defaultConfig };

    Object.keys(finalConfig).forEach((key) => {
        if (Object.hasOwn(userConfig, key)) {
            const currentVal = userConfig[key];
            if (currentVal === null) {
                finalConfig[key] = null;
            } else if (['boolean', 'function'].includes(typeof currentVal)) {
                finalConfig[key] = currentVal;
            } else if (['string', 'number'].includes(typeof currentVal)) {
                if (isValidUserValue(currentVal)) {
                    finalConfig[key] = currentVal;
                }
            } else if (Array.isArray(finalConfig[key])) {
                if (checkArray({ userConfig, key })) {
                    finalConfig[key] = currentVal;
                }
            } else if (checkObj({ userConfig, key })) {
                finalConfig[key] = treeShake({
                    defaultConfig: finalConfig[key],
                    userConfig: currentVal,
                });
            }
        }
    });

    // Allow override of default empty objects in config
    Object.keys(userConfig).forEach((key) => {
        if (!Object.hasOwn(finalConfig, key)) {
            const val = userConfig[key];
            finalConfig[key] =
                val && typeof val === 'object' && !Array.isArray(val)
                    ? { ...val }
                    : val;
        }
    });

    return finalConfig;
}

export function checkArray({ userConfig, key }) {
    return (
        Object.hasOwn(userConfig, key) &&
        Array.isArray(userConfig[key]) &&
        userConfig[key].length >= 0
    );
}

export function checkObj({ userConfig, key }) {
    return (
        Object.hasOwn(userConfig, key) &&
        !Array.isArray(userConfig[key]) &&
        typeof userConfig[key] === 'object'
    );
}

export function isValidUserValue(val) {
    return ![null, undefined, NaN, Infinity, -Infinity].includes(val);
}

export function isSafeValue(val) {
    return ![undefined, NaN, Infinity, -Infinity].includes(val);
}

export function forceValidValue(val, fallback = 0) {
    return isValidUserValue(val) ? val : fallback;
}

export function checkNaN(val, fallback = 0) {
    if (isNaN(val)) {
        return fallback;
    } else {
        return val;
    }
}

export const palette = [
    '#1f77b4',
    '#aec7e8',
    '#ff7f0e',
    '#ffbb78',
    '#2ca02c',
    '#98df8a',
    '#d62728',
    '#ff9896',
    '#9467bd',
    '#c5b0d5',
    '#8c564b',
    '#c49c94',
    '#e377c2',
    '#f7b6d2',
    '#7f7f7f',
    '#c7c7c7',
    '#bcbd22',
    '#dbdb8d',
    '#17becf',
    '#9edae5',
    '#393b79',
    '#5254a3',
    '#6b6ecf',
    '#9c9ede',
    '#637939',
    '#8ca252',
    '#b5cf6b',
    '#cedb9c',
    '#8c6d31',
    '#bd9e39',
    '#e7ba52',
    '#e7cb94',
    '#843c39',
    '#ad494a',
    '#d6616b',
    '#e7969c',
    '#7b4173',
    '#a55194',
    '#ce6dbd',
    '#de9ed6',
];

// When adding themes, also update useThemeOptions and useThemeCheck composables

/**
 * Get the color palette for a given theme
 */
export function getPalette(palette = 'default') {
    switch (palette) {
        case 'hack':
            return themePalettes.hack;

        case 'zen':
            return themePalettes.zen;

        case 'concrete':
            return themePalettes.concrete;

        case 'celebration':
            return themePalettes.celebration;

        case 'celebrationNight':
            return themePalettes.celebrationNight;

        case 'minimal':
            return themePalettes.minimal;

        case 'minimalDark':
            return themePalettes.minimalDark;

        default:
            return themePalettes.default;
    }
}

// When adding themes, also update useThemeOptions and useThemeCheck composables

export const themePalettes = {
    default: palette,
    dark: palette,
    minimal: [
        '#2A2929',
        '#454862',
        '#65698E',
        '#8D99AE',
        '#678681',
        '#7FA09B',
        '#9CBCA8',
        '#76645D',
        '#877675',
        '#A9998C',
        '#C6B7AB',
        '#906C70',
        '#B08C91',
        '#C9ACB0',
        '#9F816B',
        '#B39783',
        '#D8C3B3',
        '#825E76',
        '#9D7D92',
        '#C2A6B9',
    ],
    minimalDark: [
        '#524f4f',
        '#454862',
        '#65698E',
        '#8D99AE',
        '#678681',
        '#7FA09B',
        '#9CBCA8',
        '#76645D',
        '#877675',
        '#A9998C',
        '#C6B7AB',
        '#906C70',
        '#B08C91',
        '#C9ACB0',
        '#9F816B',
        '#B39783',
        '#D8C3B3',
        '#825E76',
        '#9D7D92',
        '#C2A6B9',
    ],
    celebration: [
        '#D32F2F',
        '#E64A19',
        '#F57C00',
        '#FF9800',
        '#FF5722',
        '#FFC107',
        '#FFEB3B',
        '#FFD54F',
        '#FF6F00',
        '#D84315',
        '#BF360C',
        '#C62828',
        '#B71C1C',
        '#FF7043',
        '#FF8A65',
        '#FFB74D',
        '#FFA726',
        '#FFCC80',
        '#FFE082',
        '#FFECB3',
    ],
    celebrationNight: [
        '#D32F2F',
        '#E64A19',
        '#F57C00',
        '#FF9800',
        '#FF5722',
        '#FFC947',
        '#FFEB3B',
        '#FFD95B',
        '#FF8800',
        '#FF5722',
        '#DD2C00',
        '#F44336',
        '#C62828',
        '#FF6E6E',
        '#FF867C',
        '#FFB547',
        '#FFA837',
        '#FFD180',
        '#FFE57F',
        '#FFF59D',
    ],
    concrete: [
        '#4A6A75',
        '#6C94A0',
        '#7DA9B5',
        '#8EBFCA',
        '#9FD4E0',
        '#B0E9F5',
        '#C1FFFF',
        '#5C6B5B',
        '#6D7D6D',
        '#7E8F7E',
        '#8FA290',
        '#A1B5A3',
        '#B2C7B5',
        '#C3DAC8',
        '#D4ECDA',
        '#E6FFF0',
        '#8A9CA5',
        '#9AA7B0',
        '#ABB1BC',
        '#BBCBC7',
        '#CCD6D3',
        '#DEE1DE',
        '#EFECEC',
        '#404C4D',
        '#50605F',
        '#617472',
        '#718885',
        '#829C98',
        '#92B0AB',
        '#A3C4BE',
        '#B3D8D2',
        '#C4EDE5',
        '#D4F1E8',
        '#404C5A',
        '#50606C',
        '#61747E',
        '#718890',
        '#829CA2',
        '#92B0B5',
    ],
    hack: [
        '#004C00',
        '#006600',
        '#008000',
        '#009900',
        '#00B300',
        '#00CC00',
        '#00E600',
        '#00FF00',
        '#33FF33',
        '#33E633',
        '#33CC33',
        '#33B333',
        '#339933',
        '#338033',
        '#336633',
        '#334C33',
        '#333333',
        '#00AF19',
        '#19E619',
        '#19CC19',
        '#19B319',
        '#199919',
        '#198019',
        '#196619',
        '#194C19',
        '#193319',
        '#191919',
        '#66FF66',
        '#66E666',
        '#66CC66',
        '#66B366',
        '#669966',
        '#668066',
        '#666666',
        '#4CFF4C',
        '#4CE64C',
        '#4CCC4C',
        '#4CB34C',
    ],
    zen: [
        '#B9B99D',
        '#E0CFC3',
        '#DFCA99',
        '#DCB482',
        '#C09E85',
        '#8F837A',
        '#858480',
        '#B0B9A8',
        '#606C5A',
        '#5E5E5E',
        '#4F5B75',
        '#647393',
        '#818EA9',
        '#9FA9BE',
        '#BBC4D3',
        '#DCDFE7',
        '#928A98',
        '#8A9892',
        '#B1A7AD',
        '#C5B8A7',
        '#EBD6CC',
        '#D7E0D2',
        '#E0D2D7',
        '#E0DBD2',
        '#D2E0DB',
        '#DBD2E0',
        '#C1B7A5',
        '#A5AFC1',
        '#E0DBD2',
        '#D2D7E0',
        '#F7EDE2',
        '#97ACB7',
        '#C4CBBC',
        '#C3C5C5',
        '#A0AC94',
    ],
};

export const opacity = Array.from({ length: 101 }, (_, percentage) =>
    Math.round((percentage / 100) * 255)
        .toString(16)
        .padStart(2, '0')
        .toUpperCase(),
);

export function convertColorToHex(color) {
    const hexRegex = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})?$/i;
    const shorthandRegex = /^#?([a-f\d])([a-f\d])([a-f\d])([a-f\d])?$/i;
    const rgbRegex =
        /^rgba?\(\s*([+\-]?\d*\.?\d+%?)(?:\s*,\s*|\s+)([+\-]?\d*\.?\d+%?)(?:\s*,\s*|\s+)([+\-]?\d*\.?\d+%?)(?:\s*(?:,|\/)\s*([+\-]?\d*\.?\d+%?))?\s*\)$/i;
    const hslRegex =
        /^hsla?\(\s*([+\-]?\d*\.?\d+(?:deg)?)(?:\s*,\s*|\s+)([\d.]+)%(?:\s*,\s*|\s+)([\d.]+)%(?:\s*(?:,|\/)\s*([\d.]+%?))?\s*\)$/i;
    const oklchRegex =
        /^oklch\(\s*([\d.]+)%?\s*[, ]\s*([\d.]+)%?\s*[, ]\s*([\d.]+)(?:deg)?\s*(?:\/\s*([\d.]+%?)\s*)?\)$/i;
    const lchRegex = /^lch\(/i;

    if (
        color === undefined ||
        color === null ||
        (typeof color === 'number' && isNaN(color))
    ) {
        return null;
    }

    color = isRef?.(color) ? unref(color) : color;
    color = convertNameColorToHex(color);

    if (Array.isArray(color)) {
        const [red, green, blue, alpha = 1] = color;
        color = `rgba(${red},${green},${blue},${alpha})`;
    } else if (typeof color === 'object') {
        if (
            Number.isFinite(color.r) &&
            Number.isFinite(color.g) &&
            Number.isFinite(color.b)
        ) {
            const alpha = Number.isFinite(color.a) ? color.a : 1;
            color = `rgba(${color.r},${color.g},${color.b},${alpha})`;
        } else {
            return null;
        }
    } else if (typeof color === 'number') {
        const numberValue = color >>> 0;
        const hex = numberValue
            .toString(16)
            .padStart(numberValue <= 0xffffff ? 6 : 8, '0');
        return `#${hex.length === 6 ? hex + 'ff' : hex}`;
    } else if (typeof color !== 'string') {
        return null;
    }

    color = color.trim();

    if (lchRegex.test(color)) {
        console.warn(
            '[convertColorToHex] lch() colors are not supported. Use oklch() instead.',
        );
        return null;
    }

    if (color.toLowerCase() === 'transparent') {
        return '#FFFFFF00';
    }

    color = color.replace(shorthandRegex, (_, red, green, blue, alpha) => {
        return `#${red}${red}${green}${green}${blue}${blue}${alpha ? alpha + alpha : ''}`;
    });

    let match;

    if ((match = color.match(hexRegex))) {
        const [, red, green, blue, alpha] = match;
        const normalizedAlpha = alpha ? parseInt(alpha, 16) / 255 : 1;
        return `#${red}${green}${blue}${decimalToHex(Math.round(clampToUnitInterval(normalizedAlpha) * 255))}`;
    }

    if ((match = color.match(rgbRegex))) {
        const [, redRaw, greenRaw, blueRaw, alphaRaw] = match;

        const red = parseRgbChannel(redRaw);
        const green = parseRgbChannel(greenRaw);
        const blue = parseRgbChannel(blueRaw);
        const alpha = alphaRaw ? parseCssAlpha(alphaRaw) : 1;

        if (red === null || green === null || blue === null || alpha === null) {
            return null;
        }

        return `#${decimalToHex(red)}${decimalToHex(green)}${decimalToHex(blue)}${decimalToHex(Math.round(clampToUnitInterval(alpha) * 255))}`;
    }

    if ((match = color.match(hslRegex))) {
        const [, hueRaw, saturationRaw, lightnessRaw, alphaRaw] = match;
        const hue = parseFloat(hueRaw);
        const saturation = Number(saturationRaw);
        const lightness = Number(lightnessRaw);
        const alpha = alphaRaw ? parseCssAlpha(alphaRaw) : 1;

        if (
            !Number.isFinite(hue) ||
            !Number.isFinite(saturation) ||
            !Number.isFinite(lightness) ||
            alpha === null
        ) {
            return null;
        }

        const [red, green, blue] = hslToRgba(hue, saturation, lightness);
        return `#${decimalToHex(red)}${decimalToHex(green)}${decimalToHex(blue)}${decimalToHex(Math.round(clampToUnitInterval(alpha) * 255))}`;
    }

    if ((match = color.match(oklchRegex))) {
        const [, lightnessRaw, chromaRaw, hueRaw, alphaRaw] = match;

        const lightness = normalizeOklchLightness(lightnessRaw);
        if (lightness === null) return null;

        const chroma = normalizeOklchChroma(chromaRaw);
        if (chroma === null) return null;

        const hueDegrees = normalizeHueDegrees(hueRaw);
        if (hueDegrees === null) return null;

        const alpha = parseCssAlpha(alphaRaw);
        if (alpha === null) return null;

        const [red, green, blue] = convertOklchToRgb(
            lightness,
            chroma,
            hueDegrees,
        );

        return `#${decimalToHex(red)}${decimalToHex(green)}${decimalToHex(blue)}${decimalToHex(Math.round(clampToUnitInterval(alpha) * 255))}`;
    }

    return null;
}

function parseRgbChannel(value) {
    if (typeof value !== 'string') {
        return null;
    }

    if (value.endsWith('%')) {
        const percentage = parseFloat(value);
        if (!Number.isFinite(percentage)) {
            return null;
        }

        return Math.round(clampToUnitInterval(percentage / 100) * 255);
    }

    const numericValue = parseFloat(value);
    if (!Number.isFinite(numericValue)) {
        return null;
    }

    if (numericValue < 0) return 0;
    if (numericValue > 255) return 255;
    return Math.round(numericValue);
}

// OKLCH utility
export function clampToUnitInterval(value) {
    if (!Number.isFinite(value)) return 0;
    return value < 0 ? 0 : value > 1 ? 1 : value;
}

// OKLCH utility
export function clampToByte(value) {
    if (!Number.isFinite(value)) return 0;
    if (value < 0) return 0;
    if (value > 255) return 255;
    return Math.round(value);
}

// OKLCH utility
export function srgbEncodeFromLinear(linear) {
    return linear <= 0.0031308
        ? 12.92 * linear
        : 1.055 * Math.pow(linear, 1 / 2.4) - 0.055;
}

// OKLCH --> sRGB (D65) conversion
// // Steps: OKLCH --> OKLab --> LMS' --> linear sRGB --> gamma sRGB
export function convertOklchToRgb(lightness, chroma, hueDegrees) {
    const hueRadians = (((hueDegrees % 360) + 360) % 360) * (Math.PI / 180);
    const labA = chroma * Math.cos(hueRadians);
    const labB = chroma * Math.sin(hueRadians);
    return convertOklabToSrgb(lightness, labA, labB);
}

// OKLCH utility
export function convertOklabToSrgb(lightness, labA, labB) {
    const lPrime = lightness + 0.3963377774 * labA + 0.2158037573 * labB;
    const mPrime = lightness - 0.1055613458 * labA - 0.0638541728 * labB;
    const sPrime = lightness - 0.0894841775 * labA - 1.291485548 * labB;
    const lCube = lPrime * lPrime * lPrime;
    const mCube = mPrime * mPrime * mPrime;
    const sCube = sPrime * sPrime * sPrime;
    let redLinear =
        +4.0767416621 * lCube - 3.3077115913 * mCube + 0.2309699292 * sCube;
    let greenLinear =
        -1.2684380046 * lCube + 2.6097574011 * mCube - 0.3413193965 * sCube;
    let blueLinear =
        -0.0041960863 * lCube - 0.7034186147 * mCube + 1.707614701 * sCube;
    redLinear = clampToUnitInterval(redLinear);
    greenLinear = clampToUnitInterval(greenLinear);
    blueLinear = clampToUnitInterval(blueLinear);
    const red = srgbEncodeFromLinear(redLinear) * 255;
    const green = srgbEncodeFromLinear(greenLinear) * 255;
    const blue = srgbEncodeFromLinear(blueLinear) * 255;
    return [clampToByte(red), clampToByte(green), clampToByte(blue)];
}

// OKLCH utility
export function parseCssAlpha(alphaRaw) {
    if (alphaRaw === undefined) return 1;
    if (typeof alphaRaw === 'string' && alphaRaw.endsWith('%')) {
        const percent = parseFloat(alphaRaw);
        if (!Number.isFinite(percent)) return null;
        return clampToUnitInterval(percent / 100);
    }
    const value = parseFloat(alphaRaw);
    if (!Number.isFinite(value)) return null;
    return clampToUnitInterval(value);
}

// OKLCH utility
export function normalizeOklchLightness(lightnessRaw) {
    let lightness = Number(lightnessRaw);
    if (!Number.isFinite(lightness)) return null;
    if (lightness > 1) lightness = lightness / 100;
    return clampToUnitInterval(lightness);
}

// OKLCH utility
export function normalizeOklchChroma(chromaRaw) {
    let chroma = Number(chromaRaw);
    if (!Number.isFinite(chroma)) return null;
    if (chroma > 1) chroma = chroma / 100;
    return chroma < 0 ? 0 : chroma;
}

// OKLCH utility
export function normalizeHueDegrees(hueRaw) {
    const hue = Number(hueRaw);
    if (!Number.isFinite(hue)) return null;
    return hue;
}

export function decimalToHex(decimal) {
    const hex = Number(decimal).toString(16);
    return hex.length === 1 ? '0' + hex : hex;
}

export function hslToRgba(h, s, l, alpha = 1) {
    h /= 360;
    s /= 100;
    l /= 100;

    let r, g, b;

    if (s === 0) {
        r = g = b = l; // Achromatic (gray)
    } else {
        const hueToRgb = (p, q, t) => {
            if (t < 0) t += 1;
            if (t > 1) t -= 1;
            if (t < 1 / 6) return p + (q - p) * 6 * t;
            if (t < 1 / 2) return q;
            if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
            return p;
        };

        const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
        const p = 2 * l - q;
        r = hueToRgb(p, q, h + 1 / 3);
        g = hueToRgb(p, q, h);
        b = hueToRgb(p, q, h - 1 / 3);
    }

    return [
        Math.round(r * 255),
        Math.round(g * 255),
        Math.round(b * 255),
        alpha,
    ];
}

export function shiftHue(hexColor, shiftAmount) {
    const nakedHex =
        hexColor.length === 9 ? hexColor.substring(0, 7) : hexColor;
    const alphaChannel =
        hexColor.length === 9 ? hexColor.substring(7, 9) : null;

    const hexToRgb = (hex) => ({
        r: parseInt(hex.substring(1, 3), 16),
        g: parseInt(hex.substring(3, 5), 16),
        b: parseInt(hex.substring(5, 7), 16),
    });

    const rgbToHsl = ({ r, g, b }) => {
        r /= 255;
        g /= 255;
        b /= 255;
        const max = Math.max(r, g, b);
        const min = Math.min(r, g, b);
        let h,
            s,
            l = (max + min) / 2;

        if (max === min) {
            h = s = 0;
        } else {
            const d = max - min;
            s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
            switch (max) {
                case r:
                    h = (g - b) / d + (g < b ? 6 : 0);
                    break;
                case g:
                    h = (b - r) / d + 2;
                    break;
                case b:
                    h = (r - g) / d + 4;
                    break;
            }
            h /= 6;
        }
        return { h, s, l };
    };

    const hslToRgb = ({ h, s, l }) => {
        let r, g, b;

        if (s === 0) {
            r = g = b = l;
        } else {
            const hue2rgb = (p, q, t) => {
                if (t < 0) t += 1;
                if (t > 1) t -= 1;
                if (t < 1 / 6) return p + (q - p) * 6 * t;
                if (t < 1 / 2) return q;
                if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
                return p;
            };

            const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
            const p = 2 * l - q;
            r = hue2rgb(p, q, h + 1 / 3);
            g = hue2rgb(p, q, h);
            b = hue2rgb(p, q, h - 1 / 3);
        }

        return {
            r: Math.round(r * 255),
            g: Math.round(g * 255),
            b: Math.round(b * 255),
        };
    };

    const rgbColor = hexToRgb(nakedHex || '#000000');
    const hslColor = rgbToHsl(rgbColor);
    hslColor.h += shiftAmount;
    hslColor.h = (hslColor.h + 1) % 1;

    const shiftedRgbColor = hslToRgb(hslColor);
    const shiftedHexColor = `#${((shiftedRgbColor.r << 16) | (shiftedRgbColor.g << 8) | shiftedRgbColor.b).toString(16).padStart(6, '0')}`;

    return shiftedHexColor + (alphaChannel || '');
}

export function calcPolygonPoints({
    centerX,
    centerY,
    outerPoints,
    radius,
    rotation,
}) {
    const angle = Math.PI / outerPoints;
    const angleOffsetToCenter = rotation;
    let points = '';
    const coordinates = [];
    for (let i = 0; i < outerPoints * 2; i += 1) {
        let currX =
            centerX + Math.cos(i * angle + angleOffsetToCenter) * radius;
        let currY =
            centerY + Math.sin(i * angle + angleOffsetToCenter) * radius;
        points += `${currX},${currY} `;
        coordinates.push({ x: currX, y: currY });
    }
    return {
        path: `M${points}Z`,
        coordinates,
    };
}

export function createPolygonPath({ plot, radius, sides, rotation = 0 }) {
    const centerX = plot.x;
    const centerY = plot.y;
    const outerPoints = sides / 2;
    return calcPolygonPoints({
        centerX,
        centerY,
        outerPoints,
        radius: radius + 1,
        rotation,
    });
}

export function calcStarPoints({
    centerX,
    centerY,
    innerCirclePoints,
    innerRadius,
    outerRadius,
}) {
    const angle = Math.PI / innerCirclePoints;
    const angleOffsetToCenterStar = 60;
    const totalPoints = innerCirclePoints * 2;
    let points = '';
    for (let i = 0; i < totalPoints; i += 1) {
        let isEvenIndex = i % 2 == 0;
        let r = isEvenIndex ? outerRadius : innerRadius;
        let currX = centerX + Math.cos(i * angle + angleOffsetToCenterStar) * r;
        let currY = centerY + Math.sin(i * angle + angleOffsetToCenterStar) * r;
        points += `${currX},${currY} `;
    }
    return points;
}

export function createStar({ plot, radius, apexes = 5 }) {
    const centerX = plot.x;
    const centerY = plot.y;
    const innerCirclePoints = apexes;
    const innerRadius = (radius * 3.5) / innerCirclePoints;
    const innerOuterRadiusRatio = 2;
    const outerRadius = innerRadius * innerOuterRadiusRatio;
    return calcStarPoints({
        centerX,
        centerY,
        innerCirclePoints,
        innerRadius,
        outerRadius,
    });
}

export function giftWrap({ series }) {
    if (!Array.isArray(series) || series.length === 0) return '';

    const pts = Array.from(
        new Map(
            series
                .filter(
                    (p) => p && Number.isFinite(p.x) && Number.isFinite(p.y),
                )
                .map((p) => [`${p.x},${p.y}`, { x: +p.x, y: +p.y }]),
        ).values(),
    );
    if (pts.length === 0) return '';
    if (pts.length === 1)
        return `${Math.round(pts[0].x)},${Math.round(pts[0].y)} `;

    const dist2 = (a, b) => {
        const dx = a.x - b.x,
            dy = a.y - b.y;
        return dx * dx + dy * dy;
    };
    const cross = (o, a, b) =>
        (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);

    let start = pts[0];
    for (const p of pts) {
        if (p.x < start.x || (p.x === start.x && p.y < start.y)) start = p;
    }

    const hull = [start];
    let endpoint = start;

    const maxSteps = pts.length + 2;
    let steps = 0;

    while (true) {
        if (++steps > maxSteps) break;
        let candidate = pts[0] === endpoint ? pts[1] : pts[0];
        for (const p of pts) {
            if (p === endpoint || p === candidate) continue;
            const c = cross(endpoint, candidate, p);
            if (c < 0) continue;
            if (c > 0) {
                candidate = p;
            } else {
                if (dist2(endpoint, p) > dist2(endpoint, candidate)) {
                    candidate = p;
                }
            }
        }
        if (candidate === start) break;
        hull.push(candidate);
        endpoint = candidate;
    }

    let result = '';
    for (const p of hull) {
        result += `${Math.round(p.x)},${Math.round(p.y)} `;
    }
    return result;
}

export function degreesToRadians(degrees) {
    return (degrees * Math.PI) / 180;
}

export function clampNumber(value, min, max) {
    return Math.min(Math.max(value, min), max);
}

function parseRgbOrRgba(input) {
    const match = input
        .trim()
        .match(
            /^rgba?\(\s*([+\-]?\d+)\s*,\s*([+\-]?\d+)\s*,\s*([+\-]?\d+)\s*(?:,\s*([+\-]?[\d.]+)\s*)?\)$/i,
        );

    if (!match) return null;

    const red = clampNumber(Number.parseInt(match[1], 10), 0, 255);
    const green = clampNumber(Number.parseInt(match[2], 10), 0, 255);
    const blue = clampNumber(Number.parseInt(match[3], 10), 0, 255);
    const alpha =
        match[4] === undefined
            ? 1
            : clampNumber(Number.parseFloat(match[4]), 0, 1);

    return { red, green, blue, alpha };
}

function parseHex(input) {
    if (typeof input !== 'string') {
        return null;
    }
    const value = input.trim();
    if (!value.startsWith('#')) return null;

    const hex = value.slice(1);

    if (hex.length === 3) {
        const red = Number.parseInt(hex[0] + hex[0], 16);
        const green = Number.parseInt(hex[1] + hex[1], 16);
        const blue = Number.parseInt(hex[2] + hex[2], 16);
        return { red, green, blue, alpha: 1 };
    }

    if (hex.length === 6) {
        const red = Number.parseInt(hex.slice(0, 2), 16);
        const green = Number.parseInt(hex.slice(2, 4), 16);
        const blue = Number.parseInt(hex.slice(4, 6), 16);
        return { red, green, blue, alpha: 1 };
    }

    if (hex.length === 8) {
        const red = Number.parseInt(hex.slice(0, 2), 16);
        const green = Number.parseInt(hex.slice(2, 4), 16);
        const blue = Number.parseInt(hex.slice(4, 6), 16);
        const alpha = Number.parseInt(hex.slice(6, 8), 16) / 255;
        return { red, green, blue, alpha };
    }
    return null;
}

function computeRelativeLuminance(red8Bit, green8Bit, blue8Bit) {
    const red = red8Bit / 255;
    const green = green8Bit / 255;
    const blue = blue8Bit / 255;

    const linearize = (channel) => {
        if (channel <= 0.03928) return channel / 12.92;
        return Math.pow((channel + 0.055) / 1.055, 2.4);
    };

    const redLinear = linearize(red);
    const greenLinear = linearize(green);
    const blueLinear = linearize(blue);

    return 0.2126 * redLinear + 0.7152 * greenLinear + 0.0722 * blueLinear;
}

/**
 * Returns black or white text color depending on the provided background color.
 * Supports: hex (#RGB, #RRGGBB), rgb(), rgba(), and oklch(... / alpha).
 *
 * For semi-transparent colors, this assumes the background behind is white (same behavior as your original code).
 */
export function adaptColorToBackground(
    backgroundColor,
    options = { dark: '#000000', light: '#FFFFFF' },
) {
    if (!backgroundColor) return options?.dark ?? '#000000';
    const parsed = parseHex(convertColorToHex(backgroundColor));

    if (!parsed) {
        // Unknown format: default behavior
        return options?.dark ?? '#000000';
    }

    const relativeLuminance = computeRelativeLuminance(
        parsed.red,
        parsed.green,
        parsed.blue,
    );

    // If transparent, blend luminance over white (same logic as original)
    const blendedLuminance =
        parsed.alpha < 1
            ? parsed.alpha * relativeLuminance + (1 - parsed.alpha) * 1
            : relativeLuminance;

    return blendedLuminance > 0.3
        ? (options?.dark ?? '#000000')
        : (options?.light ?? '#FFFFFF');
}

function isPlainObject(x) {
    return (
        x !== null &&
        typeof x === 'object' &&
        Object.prototype.toString.call(x) === '[object Object]' &&
        (x.constructor === Object || x.constructor == null)
    );
}

// Vue reactivity objects often expose these fields; avoid descending into them
function looksLikeVueReactive(x) {
    return (
        !!x &&
        (x.__v_isRef ||
            x.__v_isReactive ||
            x.__v_isReadonly ||
            x.effect ||
            x.dep ||
            x.deps ||
            x.subs)
    );
}

export function convertConfigColors(config, seen = new WeakSet()) {
    // Config text can also be valid CSS colors or bare hex (e.g. "Bad", "2024").
    // Only normalize fields that represent colors, never arbitrary string values.
    const colorField = (key) =>
        /(?:color|colors|fill|stroke|palette)$/i.test(key) ||
        [
            'background',
            'underlayer',
            'strokeHovered',
            'colorBackground',
            'colorTextPrimary',
            'colorTextSecondary',
            'colorGrid',
            'colorBorder',
        ].includes(key);
    const colorMaps = new Set([
        'color',
        'colors',
        'evaluationColors',
        'heatmapColors',
        'selectedColor',
        'nodeCategoryColors',
    ]);
    const textMaps = new Set([
        'translations',
        'buttonTitles',
        'columnNames',
        'nodeCategories',
    ]);
    const visit = (value, isColor = false, key = '') => {
        if (isRef(value)) {
            const unwrapped = unref(value);
            if (typeof unwrapped === 'string') {
                return isColor
                    ? (convertColorToHex(unwrapped) ?? value)
                    : value;
            }
            visit(unwrapped, isColor, key);
            return value;
        }

        if (typeof value === 'string') {
            return isColor ? (convertColorToHex(value) ?? value) : value;
        }

        if (
            !value ||
            typeof value !== 'object' ||
            looksLikeVueReactive(value)
        ) {
            return value;
        }

        const raw = toRaw(value);

        if ((!isPlainObject(raw) && !Array.isArray(raw)) || seen.has(raw)) {
            return value;
        }

        seen.add(raw);

        for (const childKey of Object.keys(raw)) {
            if (!colorMaps.has(key) && textMaps.has(childKey)) continue;
            raw[childKey] = visit(
                raw[childKey],
                Array.isArray(raw)
                    ? isColor
                    : colorMaps.has(key) || colorField(childKey),
                Array.isArray(raw) ? key : childKey,
            );
        }

        return value;
    };

    const obj = toRaw(config);
    visit(obj);

    return obj;
}

export function calcLinearProgression(plots) {
    const len = plots?.length ?? 0;
    if (len < 2) return { x1: 0, y1: 0, x2: 0, y2: 0, slope: 0, trend: 0 };

    let sx = 0,
        sy = 0,
        sxy = 0,
        sxx = 0;
    for (const { x, y } of plots) {
        sx += x;
        sy += y;
        sxy += x * y;
        sxx += x * x;
    }
    const denomPx = len * sxx - sx * sx || 1;
    const slopePx = (len * sxy - sx * sy) / denomPx;
    const interceptPx = (sy - slopePx * sx) / len;

    const x1 = plots[0].x;
    const x2 = plots[len - 1].x;
    const y1 = slopePx * x1 + interceptPx;
    const y2 = slopePx * x2 + interceptPx;

    let vx = 0,
        vy = 0,
        vxy = 0,
        vxx = 0;
    for (let i = 0; i < len; i += 1) {
        vx += i;
        vy += plots[i].value;
        vxy += i * plots[i].value;
        vxx += i * i;
    }
    const denomV = len * vxx - vx * vx || 1;
    const slopeV = (len * vxy - vx * vy) / denomV;
    const interceptV = (vy - slopeV * vx) / len;

    const vStart = interceptV;
    const vEnd = slopeV * (len - 1) + interceptV;

    const EPS = 1e-9;
    const scale = Math.max(
        Math.abs(vStart),
        Math.abs(vy / len),
        Math.abs(vEnd),
        EPS,
    );
    const trend = (vEnd - vStart) / scale;

    return { x1, y1, x2, y2, slope: slopePx, trend };
}

export function calcMedian(arr) {
    if (!Array.isArray(arr) || arr.length === 0) {
        return null;
    }
    const valid = arr.filter(Number.isFinite);
    if (valid.length === 0) {
        return null;
    }
    if (valid.length === 1) {
        return valid[0];
    }
    valid.sort((a, b) => a - b);
    const mid = Math.floor(valid.length / 2);
    return valid.length % 2 === 1
        ? valid[mid]
        : valid[mid - 1] / 2 + valid[mid] / 2;
}

export function calcAverage(arr) {
    if (!Array.isArray(arr) || arr.length === 0) {
        return null;
    }
    let average = 0;
    let count = 0;
    for (const value of arr) {
        if (!Number.isFinite(value)) {
            continue;
        }
        count += 1;
        average = average * ((count - 1) / count) + value / count;
    }
    return count === 0 ? null : average;
}

/**
 * Serializes point coordinates for the points attribute of an SVG polyline.
 * @param {Array<{x: number, y: number}>} points - Ordered SVG coordinates.
 * @returns {string} Space-separated coordinate pairs, without SVG path commands.
 */
export function createStraightPath(points) {
    let arr = [];
    for (let i = 0; i < points.length; i += 1) {
        arr.push(`${checkNaN(points[i].x)},${checkNaN(points[i].y)} `);
    }
    return arr.join(' ').trim();
}

export function createStepperPath(points, zero = null) {
    const isValidPoint = (point) =>
        point &&
        point.value !== null &&
        point.value !== undefined &&
        Number.isFinite(point.x) &&
        Number.isFinite(point.y);

    const segments = [];
    let currentSegment = [];

    for (const point of points) {
        if (!isValidPoint(point)) {
            if (currentSegment.length) {
                segments.push(currentSegment);
            }
            currentSegment = [];
        } else {
            currentSegment.push(point);
        }
    }

    if (currentSegment.length) {
        segments.push(currentSegment);
    }

    return segments
        .map((segment) => {
            if (!segment.length) {
                return '';
            }

            const path = [
                `${checkNaN(segment[0].x)},${checkNaN(segment[0].y)}`,
            ];

            for (let i = 1; i < segment.length; i += 1) {
                const previousPoint = segment[i - 1];
                const currentPoint = segment[i];

                path.push(
                    `L${checkNaN(currentPoint.x)},${checkNaN(previousPoint.y)}`,
                    `L${checkNaN(currentPoint.x)},${checkNaN(currentPoint.y)}`,
                );
            }

            if (zero !== null && zero !== undefined) {
                path.unshift(`${checkNaN(segment[0].x)},${checkNaN(zero)}`);
                path.push(`${checkNaN(segment.at(-1).x)},${checkNaN(zero)}`);
            }

            return path.join(' ');
        })
        .filter(Boolean)
        .join(';');
}

// Monotone cubic interpolation
/**
 * Builds a monotone cubic spline from ordered SVG coordinates.
 * @param {Array<{x: number, y: number}>} points - Points to interpolate.
 * @returns {string} Path fragment to follow an M command; '0,0' for fewer than two points.
 */
export function createSmoothPath(points) {
    if (points.length < 2) return '0,0';

    const n = points.length - 1;
    const path = [`${checkNaN(points[0].x)},${checkNaN(points[0].y)}`];
    const dx = [],
        dy = [],
        slopes = [],
        tangents = [];

    for (let i = 0; i < n; i += 1) {
        dx[i] = points[i + 1].x - points[i].x;
        dy[i] = points[i + 1].y - points[i].y;
        slopes[i] = dy[i] / dx[i];
    }

    tangents[0] = slopes[0];
    tangents[n] = slopes[n - 1];

    for (let i = 1; i < n; i += 1) {
        if (slopes[i - 1] * slopes[i] <= 0) {
            tangents[i] = 0;
        } else {
            const harmonicMean =
                (2 * slopes[i - 1] * slopes[i]) / (slopes[i - 1] + slopes[i]);
            tangents[i] = harmonicMean;
        }
    }

    for (let i = 0; i < n; i += 1) {
        const x1 = points[i].x;
        const y1 = points[i].y;
        const x2 = points[i + 1].x;
        const y2 = points[i + 1].y;
        const m1 = tangents[i];
        const m2 = tangents[i + 1];
        const controlX1 = x1 + (x2 - x1) / 3;
        const controlY1 = y1 + (m1 * (x2 - x1)) / 3;
        const controlX2 = x2 - (x2 - x1) / 3;
        const controlY2 = y2 - (m2 * (x2 - x1)) / 3;

        path.push(
            `C ${checkNaN(controlX1)},${checkNaN(controlY1)} ${checkNaN(controlX2)},${checkNaN(controlY2)} ${checkNaN(x2)},${checkNaN(y2)}`,
        );
    }

    return path.join(' ');
}

export function createSmoothPathVertical(points, smoothing = 0.2) {
    function line(pointA, pointB) {
        const lengthX = pointB.x - pointA.x;
        const lengthY = pointB.y - pointA.y;
        return {
            length: Math.sqrt(Math.pow(lengthX, 2) + Math.pow(lengthY, 2)),
            angle: Math.atan2(lengthY, lengthX),
        };
    }
    function controlPoint(current, previous, next, reverse) {
        const p = previous || current;
        const n = next || current;
        const o = line(p, n);

        const angle = o.angle + (reverse ? Math.PI : 0);
        const length = o.length * smoothing;

        const x = current.x + Math.cos(angle) * length;
        const y = current.y + Math.sin(angle) * length;
        return { x, y };
    }
    function bezierCommand(point, i, a) {
        const cps = controlPoint(a[i - 1], a[i - 2], point);
        const cpe = controlPoint(point, a[i - 1], a[i + 1], true);
        return `C ${checkNaN(cps.x)},${checkNaN(cps.y)} ${checkNaN(cpe.x)},${checkNaN(cpe.y)} ${checkNaN(point.x)},${checkNaN(point.y)}`;
    }
    const d = points
        .filter((p) => !!p)
        .reduce(
            (acc, point, i, a) =>
                i === 0
                    ? `${checkNaN(point.x)},${checkNaN(point.y)} `
                    : `${acc} ${bezierCommand(point, i, a)} `,
            '',
        );

    return d;
}

export function createUid() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(
        /[xy]/g,
        function (c) {
            const r = (Math.random() * 16) | 0,
                v = c == 'x' ? r : (r & 0x3) | 0x8;
            return v.toString(16);
        },
    );
}

export function calcMarkerOffsetX(
    arc,
    isTitle = false,
    offset = 16,
    useCss = false,
) {
    let x = 0;
    let offsetX = isTitle ? offset : 0;
    let anchor = useCss ? 'center' : 'middle';
    if (arc.center.endX > arc.cx) {
        x = arc.center.endX + offset + offsetX;
        anchor = useCss ? 'left' : 'start';
    } else if (arc.center.endX < arc.cx) {
        x = arc.center.endX - offset - offsetX;
        anchor = useCss ? 'right' : 'end';
    } else {
        x = arc.centerX + offsetX;
        anchor = useCss ? 'center' : 'middle';
    }
    return { x, anchor };
}

export function calcMarkerOffsetY(arc, yOffsetTop = 16, yOffsetBottom = 16) {
    if (arc.center.endY > arc.cy) {
        return arc.center.endY + yOffsetBottom;
    } else if (arc.center.endY < arc.cy) {
        return arc.center.endY - yOffsetTop;
    } else {
        return arc.center.endY;
    }
}

export function offsetFromCenterPoint({
    initX,
    initY,
    offset,
    centerX,
    centerY,
}) {
    const angle = Math.atan2(initY - centerY, initX - centerX);
    return {
        x: initX + offset * Math.cos(angle),
        y: initY + offset * Math.sin(angle),
    };
}

export function findArcMidpoint(pathElement) {
    const el = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    el.setAttribute('d', pathElement);

    const length = el.getTotalLength();
    let start = 0;
    let end = length;
    let midpointParameter = length / 2;

    const epsilon = 0.01;
    while (end - start > epsilon) {
        const mid = (start + end) / 2;
        const midPoint = el.getPointAtLength(mid);
        const midLength = midPoint.x;

        if (Math.abs(midLength - midpointParameter) < epsilon) {
            midpointParameter = mid;
            break;
        } else if (midLength < midpointParameter) {
            start = mid;
        } else {
            end = mid;
        }
    }
    const { x, y } = el.getPointAtLength(midpointParameter);
    return { x, y };
}

export function getCloserPoint(centerX, centerY, x, y, arcSize) {
    if (x === centerX && y === centerY) {
        return { x: centerX, y: centerY };
    }
    const scaleFactor = getScaleFactorUsingArcSize(
        centerX,
        centerY,
        x,
        y,
        arcSize,
    );
    let deltaX = x - centerX;
    let deltaY = y - centerY;
    deltaX *= scaleFactor;
    deltaY *= scaleFactor;
    const newX = centerX + deltaX;
    const newY = centerY + deltaY;
    return { x: newX, y: newY };
}

export function getScaleFactorUsingArcSize(centerX, centerY, x, y, arcSize) {
    const euclidianDistance = Math.sqrt(
        (x - centerX) ** 2 + (y - centerY) ** 2,
    );
    const scaleFactor = 1 - arcSize / euclidianDistance;
    return scaleFactor;
}

export function calcNutArrowPath(
    arc,
    center = false,
    yOffsetTop = 16,
    yOffsetBottom = 16,
    toCenter = false,
    hideStart = false,
    arcSize = 0,
    flatLen = 12,
    curved = false,
) {
    const { x } = findArcMidpoint(arc.path);

    const start = `${calcMarkerOffsetX(arc).x},${calcMarkerOffsetY(arc, yOffsetTop, yOffsetBottom) - 4} `;

    let mid = '',
        midX,
        midY;
    if (x > arc.cx) {
        midX = calcMarkerOffsetX(arc).x - flatLen;
        midY = calcMarkerOffsetY(arc, yOffsetTop, yOffsetBottom) - 4;
        mid = `${midX},${midY}`;
    } else if (x < arc.cx) {
        midX = calcMarkerOffsetX(arc).x + flatLen;
        midY = calcMarkerOffsetY(arc, yOffsetTop, yOffsetBottom) - 4;
        mid = `${midX},${midY}`;
    } else {
        midX = calcMarkerOffsetX(arc).x + flatLen;
        midY = calcMarkerOffsetY(arc, yOffsetTop, yOffsetBottom) - 4;
        mid = `${midX},${midY}`;
    }

    const end = ` ${arc.center.endX},${arc.center.endY}`;

    if (curved) {
        if (hideStart) {
            return `M${mid} Q${mid} ${end}`;
        } else {
            return `M${start} Q${mid} ${end}`;
        }
    }

    return `M${hideStart ? '' : start}${mid}${end}`;
}

export function closestDecimal(num) {
    if (num === 0) return 0;
    const orderOfMagnitude = Math.floor(Math.log10(Math.abs(num)));
    const powerOf10 = 10 ** orderOfMagnitude;
    let roundedValue;
    if (num < 0) {
        roundedValue = Math.round(num / powerOf10) * powerOf10;
    } else {
        roundedValue = Math.round(num / powerOf10) * powerOf10;
    }
    return roundedValue;
}

export function canShowValue(num) {
    return ![null, undefined, NaN].includes(num);
}

export function sumByAttribute(arr, attr) {
    return [...arr].map((a) => a[attr]).reduce((a, b) => a + b, 0);
}

export function makePath(plots, closed = true, bare = false) {
    if (!plots.length) return 'M0,0';
    let path = '';
    plots.forEach((plot) => {
        if (!plot) return '';
        path += `${plot.x},${plot.y} `;
    });
    if (bare) {
        return path.trim();
    } else {
        return `M${path}${closed ? 'Z' : ''}`;
    }
}

export function downloadCsv({ csvContent, title = 'vue-data-ui' }) {
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `${title}.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(encodedUri);
}

/**
 *
 * @param {string[][]} rows
 * @returns
 */
export function createCsvContent(rows) {
    return `data:text/csv;charset=utf-8,${rows.map((r) => r.join(',')).join('\n')}`;
}

export function lightenHexColor(hexColor, percentLighter) {
    if (!/^#([0-9A-F]{3}){1,2}([0-9A-F]{2})?$/i.test(hexColor)) {
        console.warn('lightenHexColor : Invalid hex color format');
        return '#000000';
    }

    let color = hexColor.replace('#', '');

    if (color.length === 3) {
        color = color
            .split('')
            .map((c) => c + c)
            .join('');
    }

    const r = parseInt(color.substring(0, 2), 16);
    const g = parseInt(color.substring(2, 4), 16);
    const b = parseInt(color.substring(4, 6), 16);

    const newR = Math.min(255, r + (255 - r) * percentLighter);
    const newG = Math.min(255, g + (255 - g) * percentLighter);
    const newB = Math.min(255, b + (255 - b) * percentLighter);

    const lighterHex = `#${Math.round(newR).toString(16).padStart(2, '0')}${Math.round(newG).toString(16).padStart(2, '0')}${Math.round(newB).toString(16).padStart(2, '0')}`;

    if (color.length === 8) {
        const alpha = color.substring(6, 8);
        return lighterHex + alpha;
    }
    return lighterHex;
}

export function darkenHexColor(hexColor, percentDarker) {
    if (!/^#([0-9A-F]{3}){1,2}([0-9A-F]{2})?$/i.test(hexColor)) {
        console.warn('darkenHexColor: Invalid hex color format');
        return '#000000';
    }

    let color = hexColor.replace('#', '');

    if (color.length === 3) {
        color = color
            .split('')
            .map((c) => c + c)
            .join('');
    }

    const r = parseInt(color.substring(0, 2), 16);
    const g = parseInt(color.substring(2, 4), 16);
    const b = parseInt(color.substring(4, 6), 16);

    const newR = Math.max(0, r - r * percentDarker);
    const newG = Math.max(0, g - g * percentDarker);
    const newB = Math.max(0, b - b * percentDarker);

    const darkerHex = `#${Math.round(newR).toString(16).padStart(2, '0')}${Math.round(newG).toString(16).padStart(2, '0')}${Math.round(newB).toString(16).padStart(2, '0')}`;

    if (color.length === 8) {
        const alpha = color.substring(6, 8);
        return darkerHex + alpha;
    }

    return darkerHex;
}

export function niceNum(range, round) {
    const exponent = Math.floor(Math.log10(range));
    const fraction = range / Math.pow(10, exponent);
    let niceFraction;

    if (round) {
        if (fraction < 1.5) {
            niceFraction = 1;
        } else if (fraction < 3) {
            niceFraction = 2;
        } else if (fraction < 7) {
            niceFraction = 5;
        } else {
            niceFraction = 10;
        }
    } else {
        if (fraction <= 1) {
            niceFraction = 1;
        } else if (fraction <= 2) {
            niceFraction = 2;
        } else if (fraction <= 5) {
            niceFraction = 5;
        } else {
            niceFraction = 10;
        }
    }

    return niceFraction * Math.pow(10, exponent);
}

export function calculateNiceScale(
    minValue,
    maxValue,
    maxTicks,
    rough = false,
) {
    const range = rough
        ? maxValue - minValue
        : niceNum(maxValue - minValue, false);
    const tickSpacing = rough
        ? range / (maxTicks - 1)
        : niceNum(range / (maxTicks - 1), true);
    const niceMin = Math.floor(minValue / tickSpacing) * tickSpacing;
    const niceMax = Math.ceil(maxValue / tickSpacing) * tickSpacing;

    const ticks = [];
    for (let tick = niceMin; tick <= niceMax; tick += tickSpacing) {
        ticks.push(tick);
    }

    return {
        min: niceMin,
        max: niceMax,
        tickSize: tickSpacing,
        ticks,
    };
}

export function calculateNiceScaleWithExactExtremes(
    minValue,
    maxValue,
    maxTicks,
    rough = false,
) {
    const range = rough
        ? maxValue - minValue
        : niceNum(maxValue - minValue, false);
    const tickSpacing = rough
        ? range / (maxTicks - 1)
        : niceNum(range / (maxTicks - 1), true);
    const niceMin = Math.floor(minValue / tickSpacing) * tickSpacing;
    const niceMax = Math.ceil(maxValue / tickSpacing) * tickSpacing;
    let ticks = [];
    let tick = niceMin;

    while (tick <= niceMax) {
        if (tick >= minValue && tick <= maxValue) {
            ticks.push(tick);
        }
        tick += tickSpacing;
    }

    if (ticks[0] !== minValue) ticks[0] = minValue;
    if (ticks[ticks.length - 1] !== maxValue)
        ticks[ticks.length - 1] = maxValue;

    return {
        min: minValue,
        max: maxValue,
        tickSize: tickSpacing,
        ticks,
    };
}

function normalizeHexColor(hexColor) {
    if (typeof hexColor !== 'string') {
        console.error('hexColor must be a string');
        return '#000000ff';
    }

    const color = hexColor.trim();

    if (!color.startsWith('#')) {
        console.error('hexColor must start with #');
        return '#000000ff';
    }

    const rawColor = color.slice(1);

    if (![3, 4, 6, 8].includes(rawColor.length)) {
        console.error('hexColor must be #RGB, #RGBA, #RRGGBB, or #RRGGBBAA');
        return '#000000ff';
    }

    if (!/^[0-9a-fA-F]+$/.test(rawColor)) {
        console.error('hexColor contains invalid characters');
        return '#000000ff';
    }

    if (rawColor.length === 3 || rawColor.length === 4) {
        return `#${rawColor
            .split('')
            .map((character) => character + character)
            .join('')}`;
    }
    return color;
}

const hexToRgba = (hexColor) => {
    const normalizedHexColor = normalizeHexColor(hexColor);
    const red = parseInt(normalizedHexColor.substring(1, 3), 16);
    const green = parseInt(normalizedHexColor.substring(3, 5), 16);
    const blue = parseInt(normalizedHexColor.substring(5, 7), 16);
    const alpha =
        normalizedHexColor.length === 9
            ? parseInt(normalizedHexColor.substring(7, 9), 16) / 255
            : 1;
    return {
        r: red,
        g: green,
        b: blue,
        a: alpha,
    };
};

const rgba_to_hex = ({ r, g, b, a = 1 }) => {
    const alpha = clamp(a, 0, 1);
    const hexColor = `#${decimalToHex(r)}${decimalToHex(g)}${decimalToHex(b)}`;
    if (alpha < 1) return `${hexColor}${decimalToHex(alpha * 255)}`;
    return hexColor;
};

export function clamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
}

export function interpolate(from, to, amount) {
    const normalizedAmount = clamp(amount, 0, 1);

    return {
        r: from.r + (to.r - from.r) * normalizedAmount,
        g: from.g + (to.g - from.g) * normalizedAmount,
        b: from.b + (to.b - from.b) * normalizedAmount,
        a: from.a + (to.a - from.a) * normalizedAmount,
    };
}

export function interpolateColorHex(
    minColor,
    maxColor,
    minValue,
    maxValue,
    value,
) {
    const minColorRgb = hexToRgba(minColor);
    const maxColorRgb = hexToRgba(maxColor);

    value = Math.min(Math.max(value, minValue), maxValue);
    const normalizedValue = (value - minValue) / (maxValue - minValue);

    // Interpolate RGB components
    const interpolatedRgb = {
        r: Math.round(
            minColorRgb.r + (maxColorRgb.r - minColorRgb.r) * normalizedValue,
        ),
        g: Math.round(
            minColorRgb.g + (maxColorRgb.g - minColorRgb.g) * normalizedValue,
        ),
        b: Math.round(
            minColorRgb.b + (maxColorRgb.b - minColorRgb.b) * normalizedValue,
        ),
    };

    // Interpolate alpha channel if present
    const interpolatedAlpha =
        minColorRgb.a + (maxColorRgb.a - minColorRgb.a) * normalizedValue;

    return rgba_to_hex({ ...interpolatedRgb, a: interpolatedAlpha });
}

export function interpolateHexColors({ colors, ratio }) {
    if (!Array.isArray(colors)) {
        throw new Error('colors must be an array');
    }

    if (!colors.length) {
        throw new Error('colors must contain at least 1 hex color');
    }

    const toHexByte = (value) => {
        return Math.round(clamp(value, 0, 255))
            .toString(16)
            .padStart(2, '0');
    };

    const rgbaToHex = ({ r, g, b, a = 1 }) => {
        return `#${toHexByte(r)}${toHexByte(g)}${toHexByte(b)}${toHexByte(
            clamp(a, 0, 1) * 255,
        )}`;
    };

    if (colors.length === 1) {
        return rgbaToHex(hexToRgba(colors[0]));
    }

    const normalizedRatio = clamp(ratio, 0, 1);
    const rgbaColors = colors.map(hexToRgba);
    const segmentCount = rgbaColors.length - 1;
    const scaledRatio = normalizedRatio * segmentCount;
    const segmentIndex = Math.min(Math.floor(scaledRatio), segmentCount - 1);
    const localRatio = scaledRatio - segmentIndex;

    const startColor = rgbaColors[segmentIndex];
    const endColor = rgbaColors[segmentIndex + 1];

    return rgbaToHex({
        r: startColor.r + (endColor.r - startColor.r) * localRatio,
        g: startColor.g + (endColor.g - startColor.g) * localRatio,
        b: startColor.b + (endColor.b - startColor.b) * localRatio,
        a: startColor.a + (endColor.a - startColor.a) * localRatio,
    });
}

/**
 * @typedef DataLabel
 * @type {object}
 * @property {string=} p - prefix
 * @property {(number|string)} v - value
 * @property {string=} s - suffix
 * @property {number=} r - rounding
 * @property {boolean=} space  - space between elements
 * @property {boolean=} isAnimating
 * @property {RegExp=} regex - replacements when isAnimating is true
 * @property {string=} replacement - the replacement for regex result when isAnimating is true
 * @property {locale=} locale - the region code
 * @type {DataLabel}
 */
export function dataLabel({
    p = '',
    v,
    s = '',
    r = 0,
    space = false,
    isAnimating = false,
    regex = /[^%]/g,
    replacement = '-',
    locale = null,
}) {
    const num = locale
        ? Number(Number(v).toFixed(r)).toLocaleString(locale)
        : Number(Number(v).toFixed(r)).toLocaleString();
    const numStr = num === Infinity ? '∞' : num === -Infinity ? '-∞' : num;
    const result = `${p ?? ''}${space ? ' ' : ''}${[undefined, null].includes(v) ? '-' : numStr}${space ? ' ' : ''}${s ?? ''}`;
    return isAnimating ? result.replace(regex, replacement) : result;
}

/**
 * @typedef Abbreviation
 * @type {object}
 * @property {(number|string)} source - The string to abbreviate
 * @property {number=} length - The size of the abbreviation
 * @type {Abbreviation}
 */
export function abbreviate({ source, length = 3 }) {
    if (!source && source !== 0) {
        return '';
    }
    source = String(source);
    const sourceSplit = source.length > 1 ? source.split(' ') : [source];
    if (sourceSplit.length === 1 && sourceSplit[0].length === 1) {
        return String(source).toUpperCase();
    }
    if (sourceSplit.length === 1) {
        return source.slice(0, length).toUpperCase();
    } else {
        const result = [];
        sourceSplit.forEach((chunk, i) => {
            if (i < length) {
                result.push(chunk.slice(0, 1));
            }
        });
        return result.join().replaceAll(',', '').toUpperCase();
    }
}

export function isFunction(func) {
    return !!func && typeof func === 'function';
}

export function functionReturnsString(func) {
    return typeof func.apply(null, arguments) === 'string';
}

export function objectIsEmpty(obj) {
    if (Array.isArray(obj)) {
        return obj.length === 0;
    }
    if (!obj) return true;
    return Object.keys(obj).length === 0;
}

export function error({
    componentName,
    type,
    property = '',
    index = '',
    key = '',
    warn = true,
    debug = true,
}) {
    if (!debug) return;
    const message = `\n> ${errors[type].replace('#COMP#', componentName).replace('#ATTR#', property).replace('#INDX#', index).replace('#KEY#', key)}\n`;
    if (warn) {
        console.warn(message);
    } else {
        throw new Error(message);
    }
}

export function generateSpiralCoordinates({
    points,
    a,
    b,
    angleStep,
    startX,
    startY,
}) {
    const coordinates = [];

    for (let i = 0; i < points; i++) {
        const theta = angleStep * i;
        const r = a + b * theta;
        const x = r * Math.cos(theta) + startX;
        const y = r * Math.sin(theta) + startY;
        coordinates.push({ x, y });
    }

    return coordinates;
}

function boundsOf(points) {
    let minX = Infinity,
        minY = Infinity,
        maxX = -Infinity,
        maxY = -Infinity;
    for (const p of points) {
        if (p.x < minX) minX = p.x;
        if (p.y < minY) minY = p.y;
        if (p.x > maxX) maxX = p.x;
        if (p.y > maxY) maxY = p.y;
    }
    return {
        minX,
        minY,
        maxX,
        maxY,
        width: maxX - minX || 1,
        height: maxY - minY || 1,
    };
}

function getSmoothCurves(coordinates) {
    const curves = [];
    for (let i = 1; i < coordinates.length - 2; i += 2) {
        const p0 = coordinates[i - 1];
        const p1 = coordinates[i];
        const p2 = coordinates[i + 1];
        const p3 = coordinates[i + 2];
        curves.push([
            [(p0.x + p1.x) / 2, (p0.y + p1.y) / 2],
            [(p1.x + p2.x) / 2, (p1.y + p2.y) / 2],
            [(p2.x + p3.x) / 2, (p2.y + p3.y) / 2],
        ]);
    }
    return curves;
}

function cubicCommand(points) {
    return ` C${points.map(([x, y]) => `${x} ${y}`).join(', ')}`;
}

function splitCubicAt(start, [control1, control2, end], t) {
    const interpolate = ([ax, ay], [bx, by]) => [
        ax + (bx - ax) * t,
        ay + (by - ay) * t,
    ];
    const a = interpolate(start, control1);
    const b = interpolate(control1, control2);
    const c = interpolate(control2, end);
    const d = interpolate(a, b);
    const e = interpolate(b, c);
    return [a, d, interpolate(d, e)];
}

function createLengthBasedPath(coordinates, maxPoints) {
    let start = [coordinates[0].x, coordinates[0].y];
    let path = `M${start.join(' ')}`;
    let length = 0;
    const sampleCount = 16;
    const segments = getSmoothCurves(coordinates).map((curve) => {
        const segment = { start, curve, path, distances: [length] };
        let previous = start;
        for (let i = 1; i <= sampleCount; i += 1) {
            const point = splitCubicAt(start, curve, i / sampleCount)[2];
            length += Math.hypot(
                point[0] - previous[0],
                point[1] - previous[1],
            );
            segment.distances.push(length);
            previous = point;
        }
        start = curve[2];
        path += cubicCommand(curve);
        return segment;
    });
    function locate(points) {
        const target =
            (Math.min(Math.max(points, 0), maxPoints) / maxPoints) * length;
        const segment = segments.find(
            ({ distances }) => distances.at(-1) >= target,
        );
        if (!segment) return null;
        const { distances } = segment;
        const i = distances.findIndex((distance) => distance >= target);
        if (i <= 0) return { segment, t: 0 };
        const span = distances[i] - distances[i - 1];
        const fraction = (target - distances[i - 1]) / span;
        return { segment, t: (i - 1 + fraction) / sampleCount };
    }

    const toPath = (points) => {
        if (points >= maxPoints || !length) return path;
        const location = locate(points);
        if (!location) return path;
        const { segment, t } = location;
        return t === 0
            ? segment.path
            : segment.path +
                  cubicCommand(splitCubicAt(segment.start, segment.curve, t));
    };
    function pointAt(points) {
        if (!length) return null;
        const location = locate(points);
        if (!location) return null;
        const { segment, t } = location;
        const [x, y] = splitCubicAt(segment.start, segment.curve, t)[2];
        return { x, y };
    }
    return Object.assign(toPath, { totalLength: length, pointAt });
}

export function createSpiralPath({
    maxPoints,
    a = 6,
    b = 6,
    angleStep = 0.07,
    startX,
    startY,
    boxWidth,
    boxHeight,
    padding = 12,
    byLength = false,
}) {
    const raw = generateSpiralCoordinates({
        points: maxPoints,
        a,
        b,
        angleStep,
        startX: 0,
        startY: 0,
    });

    const { minX, minY, maxX, maxY, width, height } = boundsOf(raw);
    const cx = (minX + maxX) / 2;
    const cy = (minY + maxY) / 2;
    const availW = Math.max(1, boxWidth - 2 * padding);
    const availH = Math.max(1, boxHeight - 2 * padding);
    const s = Math.min(availW / width, availH / height);
    const tx = startX - cx * s;
    const ty = startY - cy * s;
    const fitted = raw.map((p) => ({ x: p.x * s + tx, y: p.y * s + ty }));

    if (byLength && fitted.length) {
        return createLengthBasedPath(fitted, maxPoints);
    }

    return function toPath(endPoints) {
        const n = Math.max(2, Math.min(Math.round(endPoints), raw.length));
        const coordinates = fitted.slice(0, n);
        if (!coordinates.length) return '';
        return (
            `M${coordinates[0].x} ${coordinates[0].y}` +
            getSmoothCurves(coordinates).map(cubicCommand).join('')
        );
    };
}

export function calculateDistance(point1, point2) {
    return Math.sqrt((point1.x - point2.x) ** 2 + (point1.y - point2.y) ** 2);
}

export function areCirclesOverlapping(circle1, circle2, threshold) {
    const distance = Math.sqrt(
        (circle2.x - circle1.x) ** 2 + (circle2.y - circle1.y) ** 2,
    );
    return distance < threshold;
}

export function calculateAverageDistance(points) {
    if (points.length < 2) return 0;

    let totalDistance = 0;
    let count = 0;

    for (let i = 0; i < points.length; i += 1) {
        for (let j = i + 1; j < points.length; j += 1) {
            totalDistance += calculateDistance(points[i], points[j]);
            count += 1;
        }
    }
    return totalDistance / count;
}

export function mergePointsByProximity(points, threshold = 0.15) {
    const clusters = [];
    const visited = new Array(points.length).fill(false);

    points.forEach((point, index) => {
        if (!visited[index]) {
            const cluster = [];
            const stack = [point];
            visited[index] = true;

            while (stack.length > 0) {
                const currentPoint = stack.pop();
                cluster.push(currentPoint);
                points.forEach((otherPoint, otherIndex) => {
                    if (
                        !visited[otherIndex] &&
                        areCirclesOverlapping(
                            currentPoint,
                            otherPoint,
                            threshold,
                        )
                    ) {
                        stack.push(otherPoint);
                        visited[otherIndex] = true;
                    }
                });
            }

            clusters.push(cluster);
        }
    });

    const result = clusters.map((cluster) => {
        const averageX =
            cluster.reduce((acc, p) => acc + p.x, 0) / cluster.length;
        const averageY =
            cluster.reduce((acc, p) => acc + p.y, 0) / cluster.length;
        return { x: averageX, y: averageY };
    });

    return result;
}

export function getMissingDatasetAttributes({
    datasetObject,
    requiredAttributes,
}) {
    let errors = [];
    requiredAttributes.forEach((attribute) => {
        if (!Object.hasOwn(datasetObject, attribute)) {
            errors.push(attribute);
        }
    });
    return errors;
}

const COLOR_MAP = {
    ALICEBLUE: '#F0F8FF',
    ANTIQUEWHITE: '#FAEBD7',
    AQUA: '#00FFFF',
    AQUAMARINE: '#7FFFD4',
    AZURE: '#F0FFFF',
    BEIGE: '#F5F5DC',
    BISQUE: '#FFE4C4',
    BLACK: '#000000',
    BLANCHEDALMOND: '#FFEBCD',
    BLUE: '#0000FF',
    BLUEVIOLET: '#8A2BE2',
    BROWN: '#A52A2A',
    BURLYWOOD: '#DEB887',
    CADETBLUE: '#5F9EA0',
    CHARTREUSE: '#7FFF00',
    CHOCOLATE: '#D2691E',
    CORAL: '#FF7F50',
    CORNFLOWERBLUE: '#6495ED',
    CORNSILK: '#FFF8DC',
    CRIMSON: '#DC143C',
    CYAN: '#00FFFF',
    DARKBLUE: '#00008B',
    DARKCYAN: '#008B8B',
    DARKGOLDENROD: '#B8860B',
    DARKGREY: '#A9A9A9',
    DARKGREEN: '#006400',
    DARKKHAKI: '#BDB76B',
    DARKMAGENTA: '#8B008B',
    DARKOLIVEGREEN: '#556B2F',
    DARKORANGE: '#FF8C00',
    DARKORCHID: '#9932CC',
    DARKRED: '#8B0000',
    DARKSALMON: '#E9967A',
    DARKSEAGREEN: '#8FBC8F',
    DARKSLATEBLUE: '#483D8B',
    DARKSLATEGREY: '#2F4F4F',
    DARKTURQUOISE: '#00CED1',
    DARKVIOLET: '#9400D3',
    DEEPPINK: '#FF1493',
    DEEPSKYBLUE: '#00BFFF',
    DIMGRAY: '#696969',
    DODGERBLUE: '#1E90FF',
    FIREBRICK: '#B22222',
    FLORALWHITE: '#FFFAF0',
    FORESTGREEN: '#228B22',
    FUCHSIA: '#FF00FF',
    GAINSBORO: '#DCDCDC',
    GHOSTWHITE: '#F8F8FF',
    GOLD: '#FFD700',
    GOLDENROD: '#DAA520',
    GREY: '#808080',
    GREEN: '#008000',
    GREENYELLOW: '#ADFF2F',
    HONEYDEW: '#F0FFF0',
    HOTPINK: '#FF69B4',
    INDIANRED: '#CD5C5C',
    INDIGO: '#4B0082',
    IVORY: '#FFFFF0',
    KHAKI: '#F0E68C',
    LAVENDER: '#E6E6FA',
    LAVENDERBLUSH: '#FFF0F5',
    LAWNGREEN: '#7CFC00',
    LEMONCHIFFON: '#FFFACD',
    LIGHTBLUE: '#ADD8E6',
    LIGHTCORAL: '#F08080',
    LIGHTCYAN: '#E0FFFF',
    LIGHTGOLDENRODYELLOW: '#FAFAD2',
    LIGHTGREY: '#D3D3D3',
    LIGHTGREEN: '#90EE90',
    LIGHTPINK: '#FFB6C1',
    LIGHTSALMON: '#FFA07A',
    LIGHTSEAGREEN: '#20B2AA',
    LIGHTSKYBLUE: '#87CEFA',
    LIGHTSLATEGREY: '#778899',
    LIGHTSTEELBLUE: '#B0C4DE',
    LIGHTYELLOW: '#FFFFE0',
    LIME: '#00FF00',
    LIMEGREEN: '#32CD32',
    LINEN: '#FAF0E6',
    MAGENTA: '#FF00FF',
    MAROON: '#800000',
    MEDIUMAQUAMARINE: '#66CDAA',
    MEDIUMBLUE: '#0000CD',
    MEDIUMORCHID: '#BA55D3',
    MEDIUMPURPLE: '#9370D8',
    MEDIUMSEAGREEN: '#3CB371',
    MEDIUMSLATEBLUE: '#7B68EE',
    MEDIUMSPRINGGREEN: '#00FA9A',
    MEDIUMTURQUOISE: '#48D1CC',
    MEDIUMVIOLETRED: '#C71585',
    MIDNIGHTBLUE: '#191970',
    MINTCREAM: '#F5FFFA',
    MISTYROSE: '#FFE4E1',
    MOCCASIN: '#FFE4B5',
    NAVAJOWHITE: '#FFDEAD',
    NAVY: '#000080',
    OLDLACE: '#FDF5E6',
    OLIVE: '#808000',
    OLIVEDRAB: '#6B8E23',
    ORANGE: '#FFA500',
    ORANGERED: '#FF4500',
    ORCHID: '#DA70D6',
    PALEGOLDENROD: '#EEE8AA',
    PALEGREEN: '#98FB98',
    PALETURQUOISE: '#AFEEEE',
    PALEVIOLETRED: '#D87093',
    PAPAYAWHIP: '#FFEFD5',
    PEACHPUFF: '#FFDAB9',
    PERU: '#CD853F',
    PINK: '#FFC0CB',
    PLUM: '#DDA0DD',
    POWDERBLUE: '#B0E0E6',
    PURPLE: '#800080',
    RED: '#FF0000',
    ROSYBROWN: '#BC8F8F',
    ROYALBLUE: '#4169E1',
    SADDLEBROWN: '#8B4513',
    SALMON: '#FA8072',
    SANDYBROWN: '#F4A460',
    SEAGREEN: '#2E8B57',
    SEASHELL: '#FFF5EE',
    SIENNA: '#A0522D',
    SILVER: '#C0C0C0',
    SKYBLUE: '#87CEEB',
    SLATEBLUE: '#6A5ACD',
    SLATEGREY: '#708090',
    SNOW: '#FFFAFA',
    SPRINGGREEN: '#00FF7F',
    STEELBLUE: '#4682B4',
    TAN: '#D2B48C',
    TEAL: '#008080',
    THISTLE: '#D8BFD8',
    TOMATO: '#FF6347',
    TURQUOISE: '#40E0D0',
    VIOLET: '#EE82EE',
    WHEAT: '#F5DEB3',
    WHITE: '#FFFFFF',
    WHITESMOKE: '#F5F5F5',
    YELLOW: '#FFFF00',
    YELLOWGREEN: '#9ACD32',
    REBECCAPURPLE: '#663399',
};

export function convertNameColorToHex(colorName) {
    const v = isRef?.(colorName) ? unref(colorName) : colorName;
    if (typeof v !== 'string') return v;
    const s = v.trim();
    if (s === '') return s;
    if (s[0] === '#') return s;
    if (s.toLowerCase() === 'transparent') return '#FFFFFF00';
    const upper = s.toUpperCase();
    const normalized = upper.replace(/GRAY/g, 'GREY');
    return COLOR_MAP[upper] || COLOR_MAP[normalized] || s;
}

export const XMLNS = 'http://www.w3.org/2000/svg';

export function calcTrend(numbers) {
    if (numbers.length < 2) {
        return 0;
    }

    let totalPercentageChange = 0;
    let pairsCount = 0;

    for (let i = 1; i < numbers.length; i++) {
        const initial = numbers[i - 1];
        const final = numbers[i];

        if ([null, undefined, 0, Infinity, -Infinity].includes(initial)) {
            continue;
        }

        const percentageChange = ((final - initial) / Math.abs(initial)) * 100;
        totalPercentageChange += percentageChange;
        pairsCount++;
    }

    if (pairsCount === 0) {
        return 0;
    }

    const averagePercentageChange = totalPercentageChange / pairsCount;

    return averagePercentageChange;
}

export function createTSpansFromLineBreaksOnX({
    content,
    fontSize,
    fill,
    x,
    y,
    translateY = false,
    stroke = 'none',
    strokeWidth = 3,
}) {
    const lines = (content ?? '').split('\n');
    const lineCount = lines.length;

    const totalHeight = lineCount * fontSize;
    const offsetY = translateY ? (totalHeight - fontSize) / 2 : 0;

    return lines
        .map(
            (line, idx) =>
                `<tspan x="${x}" y="${y - offsetY + idx * fontSize}" fill="${fill}" stroke="${stroke}" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round" paint-order="stroke fill">${line}</tspan>`,
        )
        .join('');
}

export function getLineCountFromString(content) {
    if (!isValidUserValue(content)) return 1;
    const tspans = createTSpansFromLineBreaksOnX({
        content,
        fontSize: 1,
        fill: '',
        x: 0,
        y: 0,
    });

    return (tspans.match(/<tspan\b/g) || []).length;
}

export function createTSpansFromLineBreaksOnY({
    content,
    fontSize,
    fill,
    x,
    autoOffset = false,
    stroke = 'none',
}) {
    const lines = (content ?? '').split('\n');

    const offset = !autoOffset ? 0 : ((lines.length - 1) * fontSize) / 2;

    return lines
        .map((line, idx) => {
            const dy = idx === 0 ? -offset : fontSize;
            return `<tspan x="${x}" dy="${dy}" fill="${fill}" stroke="${stroke}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" paint-order="stroke fill">${line}</tspan>`;
        })
        .join('');
}

/**
 * Builds SVG tspan markup by wrapping text after a fixed number of words.
 * Content is inserted as markup without escaping.
 * @param {object} options - Text content and SVG layout.
 * @param {string} options.content - Text to split on spaces.
 * @param {number} options.fontSize - Font size in SVG units.
 * @param {string} options.fill - Text fill color.
 * @param {number} options.maxWords - Positive number of words per line.
 * @param {number} options.x - Horizontal text position.
 * @param {number} options.y - Initial vertical text position.
 * @param {string} [options.stroke='none'] - Text stroke color.
 * @returns {string} Markup suitable for v-html inside an SVG text element.
 */
export function createTSpans({
    content,
    fontSize,
    fill,
    maxWords,
    x,
    y,
    stroke = 'none',
}) {
    function chunk(text, len) {
        const words = text.split(' ');
        const chunks = [];

        for (let i = 0; i < words.length; i += len) {
            chunks.push(words.slice(i, i + len).join(' '));
        }

        return chunks;
    }
    let tspans = '';
    const chunks = chunk(content ?? '', maxWords);

    chunks.forEach((c, i) => {
        const tspan = `<tspan x="${x}" y="${y + i * fontSize}" fill="${fill}" stroke="${stroke}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" paint-order="stroke fill">${c}</tspan>`;
        tspans += tspan;
    });

    return tspans;
}

export function convertCustomPalette(colors) {
    if (!colors.length) {
        return [];
    }
    return colors.map((c) => convertColorToHex(c));
}

/**
 * Creates a dataset suitable for a word cloud from a plain text input.
 * This function processes the text by removing punctuation, splitting into words,
 * and counting the occurrences of each word. It also allows for a callback function
 * to modify each word before it's included in the final dataset.
 *
 * @param {string} text - The plain text input to process. The function will remove
 *                        punctuation, handle CJK characters appropriately, and count
 *                        word frequencies.
 *
 * @param {function(string): string} [callback=null] - An optional callback function
 *                                                     to transform each word. The function
 *                                                     takes a word as input and returns
 *                                                     a transformed word. If provided,
 *                                                     the callback should return a string.
 *
 * @returns {Array<Object>} A dataset for a word cloud, where each object contains:
 *  - `name` (string): The word or its transformed version (if a callback is provided).
 *  - `value` (number): The frequency of the word in the input text.
 *
 * @example
 * // Basic usage without a callback
 * const text = "Hello world! Hello everyone.";
 * const dataset = createWordCloudDatasetFromPlainText(text);
 * console.log(dataset);
 * // Output: [ { name: 'Hello', value: 2 }, { name: 'world', value: 1 }, { name: 'everyone', value: 1 } ]
 *
 * @example
 * // Using a callback to convert words to uppercase
 * const text = "Hello world! Hello everyone.";
 * const dataset = createWordCloudDatasetFromPlainText(text, word => word.toUpperCase());
 * console.log(dataset);
 * // Output: [ { name: 'HELLO', value: 2 }, { name: 'WORLD', value: 1 }, { name: 'EVERYONE', value: 1 } ]
 *
 * @example
 * // Handling CJK text
 * const text = "你好，世界！你好，大家！";
 * const dataset = createWordCloudDatasetFromPlainText(text);
 * console.log(dataset);
 * // Output: [ { name: '你', value: 2 }, { name: '好', value: 2 }, { name: '世', value: 1 }, { name: '界', value: 1 }, { name: '大', value: 1 }, { name: '家', value: 1 } ]
 *
 */
export function createWordCloudDatasetFromPlainText(text, callback = null) {
    const textWithoutPunctuation = text.replace(/[\p{P}\p{S}]+/gu, ' ').trim();

    const isCJK =
        /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}\p{Script=Thai}\p{Script=Lao}\p{Script=Khmer}\p{Script=Tibetan}\p{Script=Myanmar}\p{Script=Devanagari}]/u.test(
            text,
        );

    const words = isCJK
        ? [...textWithoutPunctuation]
        : textWithoutPunctuation.split(/\s+/);

    const filteredWords = words.filter((word) => word.trim().length > 0);

    const wordCountMap = filteredWords.reduce((map, word) => {
        if (map[word]) {
            map[word] += 1;
        } else {
            map[word] = 1;
        }
        return map;
    }, {});

    return Object.keys(wordCountMap).map((word) => {
        let w = word;

        if (
            typeof callback === 'function' &&
            typeof callback(word) === 'string'
        ) {
            w = callback(word);
        }

        return {
            name: w,
            value: wordCountMap[word],
        };
    });
}

export function assignStackRatios(arr) {
    let providedRatioSum = arr.reduce(
        (sum, item) => sum + (item.stackRatio || 0),
        0,
    );
    let itemsWithoutRatio = arr.filter(
        (item) => item.stackRatio === undefined,
    ).length;
    let remainingRatio = 1 - providedRatioSum;
    let defaultRatio =
        itemsWithoutRatio > 0 ? remainingRatio / itemsWithoutRatio : 0;

    let output = arr.map((item) => ({
        ...item,
        stackRatio:
            item.stackRatio !== undefined ? item.stackRatio : defaultRatio,
    }));

    let cumulatedRatio = 0;
    output = output.map((item, i) => {
        cumulatedRatio += item.stackRatio;
        return {
            ...item,
            stackIndex: i,
            cumulatedStackRatio: cumulatedRatio,
        };
    });
    return output;
}

export function getPathLengthFromCoordinates(d) {
    function distance(x1, y1, x2, y2) {
        const dx = x2 - x1;
        const dy = y2 - y1;
        return Math.sqrt(dx * dx + dy * dy);
    }

    function bezierLength(p0, p1, p2, p3) {
        const steps = 100;
        let length = 0;
        let prevX = p0.x;
        let prevY = p0.y;

        for (let i = 1; i <= steps; i += 1) {
            const t = i / steps;
            const oneMinusT = 1 - t;
            const oneMinusTSquared = oneMinusT * oneMinusT;
            const tSquared = t * t;

            const x =
                oneMinusTSquared * oneMinusT * p0.x +
                3 * oneMinusTSquared * t * p1.x +
                3 * oneMinusT * tSquared * p2.x +
                tSquared * t * p3.x;
            const y =
                oneMinusTSquared * oneMinusT * p0.y +
                3 * oneMinusTSquared * t * p1.y +
                3 * oneMinusT * tSquared * p2.y +
                tSquared * t * p3.y;
            length += distance(prevX, prevY, x, y);
            prevX = x;
            prevY = y;
        }

        return length;
    }

    const commands = d.match(/[a-zA-Z][^a-zA-Z]*/g);
    let currentX = 0,
        currentY = 0;
    let startX = 0,
        startY = 0;
    let totalLength = 0;

    commands.forEach((command) => {
        const type = command[0];
        const values = command
            .slice(1)
            .trim()
            .split(/[\s,]+/)
            .map(Number);
        let i = 0;

        switch (type) {
            case 'M':
                currentX = values[i++];
                currentY = values[i++];
                startX = currentX;
                startY = currentY;
                while (i < values.length) {
                    totalLength += distance(
                        currentX,
                        currentY,
                        values[i],
                        values[i + 1],
                    );
                    currentX = values[i++];
                    currentY = values[i++];
                }
                break;

            case 'L':
                while (i < values.length) {
                    totalLength += distance(
                        currentX,
                        currentY,
                        values[i],
                        values[i + 1],
                    );
                    currentX = values[i++];
                    currentY = values[i++];
                }
                break;

            case 'H':
                while (i < values.length) {
                    totalLength += distance(
                        currentX,
                        currentY,
                        values[i],
                        currentY,
                    );
                    currentX = values[i++];
                }
                break;

            case 'V':
                while (i < values.length) {
                    totalLength += distance(
                        currentX,
                        currentY,
                        currentX,
                        values[i],
                    );
                    currentY = values[i++];
                }
                break;

            case 'C':
                while (i < values.length) {
                    totalLength += bezierLength(
                        { x: currentX, y: currentY },
                        { x: values[i], y: values[i + 1] },
                        { x: values[i + 2], y: values[i + 3] },
                        { x: values[i + 4], y: values[i + 5] },
                    );
                    currentX = values[i + 4];
                    currentY = values[i + 5];
                    i += 6;
                }
                break;

            case 'Z':
                totalLength += distance(currentX, currentY, startX, startY);
                currentX = startX;
                currentY = startY;
                break;
        }
    });

    return totalLength;
}

export function translateSize({
    relator,
    adjuster,
    source,
    threshold = 0,
    fallback,
    max = 24,
}) {
    const computedVal = relator / (adjuster / source);

    if (computedVal > max) {
        return max;
    }

    return computedVal < threshold ? fallback : computedVal;
}

export function sumSeries(source) {
    return source.reduce((acc, obj) => {
        obj.series.forEach((num, i) => {
            if (
                ![undefined, null, Infinity, -Infinity].includes(num) &&
                !isNaN(num)
            ) {
                acc[i] = (acc[i] || 0) + num;
            }
        });
        return acc;
    }, []);
}

export function checkFormatter(func, { value, config }) {
    let isValid = false;
    let formattedValue = value;

    if (typeof func === 'function') {
        try {
            // Ensure that the function is called with an object containing `value` and `config`
            formattedValue = func({ value, config });

            if (['number', 'string'].includes(typeof formattedValue)) {
                isValid = true;
            } else if (Array.isArray(formattedValue)) {
                formattedValue = formattedValue.map(String).join('\n');
                isValid = true;
            } else {
                formattedValue = value;
            }
        } catch (err) {
            console.warn('Formatter could not be applied:', err);
            isValid = false;
        }
    }

    return {
        isValid,
        value: formattedValue,
    };
}

export function applyDataLabel(func, data, fallbackValue, config) {
    const { isValid, value } = checkFormatter(func, { value: data, config });
    return isValid ? value : fallbackValue;
}

export function hasDeepProperty(obj, path) {
    return path.split('.').every((key) => {
        if (obj !== null && typeof obj === 'object' && key in obj) {
            obj = obj[key];
            return true;
        }
        return false;
    });
}

export function sanitizeArray(arr, keys = [], keepNull = false) {
    function sanitizeValue(value) {
        if (keepNull && value === null) return null;
        if (typeof value === 'string' && isNaN(Number(value))) return value;
        return typeof value === 'number' && isFinite(value) ? value : 0;
    }

    function sanitize(data) {
        if (Array.isArray(data)) {
            return data.map((item) => sanitize(item));
        } else if (typeof data === 'object' && data !== null) {
            let sanitizedObject = { ...data };
            keys.forEach((key) => {
                if (
                    sanitizedObject.hasOwnProperty(key) &&
                    ![
                        'NAME',
                        'name',
                        'TITLE',
                        'title',
                        'DESCRIPTION',
                        'description',
                        'LABEL',
                        'label',
                        'TIME',
                        'time',
                        'PERIOD',
                        'period',
                        'MONTH',
                        'month',
                        'YEAR',
                        'year',
                        'MONTHS',
                        'months',
                        'YEARS',
                        'years',
                        'DAY',
                        'day',
                        'DAYS',
                        'days',
                        'HOUR',
                        'hour',
                        'HOURS',
                        'hours',
                    ].includes(key) &&
                    Array.isArray(sanitizedObject[key])
                ) {
                    sanitizedObject[key] = sanitize(sanitizedObject[key]);
                }
            });
            return Object.fromEntries(
                Object.entries(sanitizedObject).map(([k, v]) => [
                    k,
                    sanitize(v),
                ]),
            );
        } else {
            return sanitizeValue(data);
        }
    }

    return sanitize(arr);
}

export function setOpacity(hex, opac = 100) {
    // Fractional percentages retain exact byte-level opacities such as 0x20.
    const alpha =
        opacity[opac] ??
        (Number.isFinite(opac) && opac >= 0 && opac <= 100
            ? Math.round((opac / 100) * 255)
                  .toString(16)
                  .padStart(2, '0')
                  .toUpperCase()
            : undefined);
    if (hex.length === 9) {
        return hex.substring(0, 7) + alpha;
    }
    return hex + alpha;
}

export function createPolarAreas({
    series,
    center,
    maxRadius,
    hasGhost = false,
}) {
    const totalSegments = series.length;
    const anglePerSegment = 360 / (totalSegments - (hasGhost ? 1 : 0));

    const paths = series.map((item, index) => {
        const proportion = item;
        const radius = proportion * maxRadius;

        const startAngle = index * anglePerSegment;
        const endAngle = startAngle + anglePerSegment;
        const middleAngle = startAngle + anglePerSegment / 2;

        const startAngleRad =
            degreesToRadians(startAngle) - degreesToRadians(90);
        const endAngleRad = degreesToRadians(endAngle) - degreesToRadians(90);
        const middleAngleRad =
            degreesToRadians(middleAngle) - degreesToRadians(90);

        const startX = center.x + radius * Math.cos(startAngleRad);
        const startY = center.y + radius * Math.sin(startAngleRad);
        const endX = center.x + radius * Math.cos(endAngleRad);
        const endY = center.y + radius * Math.sin(endAngleRad);
        const middleX = center.x + radius * Math.cos(middleAngleRad);
        const middleY = center.y + radius * Math.sin(middleAngleRad);

        const path = `
            M ${center.x} ${center.y} 
            L ${startX} ${startY} 
            A ${radius} ${radius} 0 0 1 ${endX} ${endY} 
            Z
        `;

        return {
            path: path.trim(),
            middlePoint: { x: middleX, y: middleY },
            radius,
        };
    });

    return paths;
}

export function createShadesOfGrey(startColor, steps) {
    if (!/^#([0-9A-F]{2})\1\1$/i.test(startColor)) {
        throw new Error('Invalid starting color. HEX must be used.');
    }
    const hexToDec = (hex) => parseInt(hex, 16);
    const decToHex = (dec) => dec.toString(16).padStart(2, '0');
    const baseValue = hexToDec(startColor.slice(1, 3));
    const increment = Math.floor(255 / (steps - 1));
    const shades = [];
    for (let i = 0; i < steps; i++) {
        let shadeValue = Math.min(
            255,
            Math.max(0, baseValue + increment * (i - Math.floor(steps / 2))),
        );
        let hexShade = `#${decToHex(shadeValue).repeat(3)}`;
        shades.push(hexShade);
    }
    return shades;
}

function lttbCoordinate(value) {
    return value === null || value === undefined ? NaN : Number(value);
}

/**
 * Largest-Triangle-Three-Buckets (Steinarsson, 2013) index selection.
 * The first and last points are always kept. The remaining points are split
 * into (threshold - 2) buckets; for each bucket, the point forming the largest
 * triangle with the previously selected point and the average point of the
 * next bucket is kept. Non-finite points are ignored in averages and never
 * win the area comparison; a bucket where no area can be computed keeps its
 * first point.
 * Internal helper; not part of the public API.
 * @param {number} length - Source length (must be > threshold >= 3)
 * @param {number} threshold - Target number of points
 * @param {(index: number) => number} getX
 * @param {(index: number) => number} getY
 * @returns {Array<number>} Selected source indices, in ascending order
 */
function lttbSelectIndices(length, threshold, getX, getY) {
    const indices = [0];
    const every = (length - 2) / (threshold - 2);
    let a = 0;

    for (let i = 0; i < threshold - 2; i += 1) {
        // Average point of the next bucket
        const avgStart = Math.floor((i + 1) * every) + 1;
        const avgEnd = Math.min(Math.floor((i + 2) * every) + 1, length);
        let avgX = 0;
        let avgY = 0;
        let avgCount = 0;
        for (let k = avgStart; k < avgEnd; k += 1) {
            const x = lttbCoordinate(getX(k));
            const y = lttbCoordinate(getY(k));
            if (Number.isFinite(x) && Number.isFinite(y)) {
                avgX += x;
                avgY += y;
                avgCount += 1;
            }
        }

        // Candidates of the current bucket
        const rangeStart = Math.floor(i * every) + 1;
        const rangeEnd = Math.min(Math.floor((i + 1) * every) + 1, length - 1);

        const ax = lttbCoordinate(getX(a));
        const ay = lttbCoordinate(getY(a));
        let nextA = rangeStart;

        if (avgCount > 0 && Number.isFinite(ax) && Number.isFinite(ay)) {
            avgX /= avgCount;
            avgY /= avgCount;
            let maxArea = -1;
            for (let j = rangeStart; j < rangeEnd; j += 1) {
                const x = lttbCoordinate(getX(j));
                const y = lttbCoordinate(getY(j));
                // Twice the triangle area (constant factor is irrelevant)
                const area = Math.abs(
                    (ax - avgX) * (y - ay) - (ax - x) * (avgY - ay),
                );
                if (area > maxArea) {
                    maxArea = area;
                    nextA = j;
                }
            }
        }

        indices.push(nextA);
        a = nextA;
    }

    indices.push(length - 1);
    return indices;
}

/**
 * LTTB algorithm for a ds with coordinates
 * @param {Array<Object>} data
 * @param {number} threshold
 * @returns {Array<Object>}
 */
export function largestTriangleThreeBuckets({ data, threshold }) {
    if (threshold >= data.length || threshold < 3) {
        return data;
    }
    return lttbSelectIndices(
        data.length,
        threshold,
        (i) => data[i]?.x,
        (i) => data[i]?.y,
    ).map((index) => data[index]);
}

/**
 * LTTB algorithm for an array of numbers.
 * @param {Array<number>} data
 * @param {number} threshold
 * @returns {Array<number>}
 */
export function largestTriangleThreeBucketsArray({ data, threshold }) {
    if (threshold >= data.length || threshold < 3) {
        return data;
    }
    return largestTriangleThreeBucketsArrayIndices({ data, threshold }).map(
        (index) => data[index],
    );
}

/**
 * LTTB algorithm for an array of numbers, returning the source index of each
 * sampled point (same selection as largestTriangleThreeBucketsArray).
 * @param {Array<number>} data
 * @param {number} threshold
 * @returns {Array<number>}
 */
export function largestTriangleThreeBucketsArrayIndices({ data, threshold }) {
    if (threshold >= data.length || threshold < 3) {
        return Array.from({ length: data.length }, (_, i) => i);
    }
    return lttbSelectIndices(
        data.length,
        threshold,
        (i) => i,
        (i) => data[i],
    );
}

/**
 * Downsamples x-axis label values so that label i matches sampled point i of
 * series downsampled with largestTriangleThreeBucketsArray. Source indices are
 * taken from the longest series (the one driving the x-axis length).
 * Values are returned untouched when no series exceeds the threshold.
 * @param {Object} params
 * @param {Array} params.values - Label values aligned with the source series
 * @param {Array<Array<number>>} params.seriesList - Source (non downsampled) series
 * @param {number} params.threshold - Downsample threshold
 * @param {Function} [params.getIndices] - Optional (memoized) indices resolver
 * @returns {Array}
 */
export function downsampleLabelsWithSeries({
    values,
    seriesList,
    threshold,
    getIndices = largestTriangleThreeBucketsArrayIndices,
}) {
    if (!Array.isArray(values) || !Array.isArray(seriesList)) return values;

    let reference = null;
    for (const series of seriesList) {
        if (
            Array.isArray(series) &&
            (!reference || series.length > reference.length)
        ) {
            reference = series;
        }
    }

    if (!reference || threshold >= reference.length || threshold < 3) {
        return values;
    }

    return getIndices({ data: reference, threshold }).map(
        (index) => values[index],
    );
}

/**
 * LTTB algorithm for an array of objects containing 'name' and 'value'.
 * @param {Array<{ name: string, value: number }>} data
 * @param {number} threshold
 * @returns {Array<{ name: string, value: number }>}
 */
export function largestTriangleThreeBucketsArrayObjects({
    data,
    threshold,
    key = 'value',
}) {
    if (threshold >= data.length || threshold < 3) {
        return data;
    }
    return lttbSelectIndices(
        data.length,
        threshold,
        (i) => i,
        (i) => data[i]?.[key],
    ).map((index) => data[index]);
}

export function createHalfCircleArc({ radius, centerX, centerY, percentage }) {
    percentage = Math.max(0, Math.min(1, percentage));
    const angleRadians = percentage * Math.PI;
    const startX = centerX - radius;
    const startY = centerY;
    const endX = centerX - radius * Math.cos(angleRadians);
    const endY = centerY - radius * Math.sin(angleRadians);
    const largeArcFlag = 0;
    const sweepFlag = 1;
    const path = `M ${centerX},${centerY} L ${startX},${startY} A ${radius},${radius} 0 ${largeArcFlag} ${sweepFlag} ${endX},${endY} Z`;
    return path.trim();
}

export function placeHTMLElementAtSVGCoordinates({
    svgElement,
    x,
    y,
    offsetY = 0,
    element,
}) {
    if (!svgElement || !element) return { top: 0, left: 0 };

    const point = svgElement.createSVGPoint();
    point.x = x;
    point.y = y;
    const t_point = point.matrixTransform(svgElement.getScreenCTM());
    const svgRect = svgElement.getBoundingClientRect();
    const rect = element.getBoundingClientRect();

    let _offsetX = 0;
    let _offsetY = 0;

    if (t_point.x - rect.width / 2 < svgRect.left) {
        _offsetX = 0;
    } else if (t_point.x + rect.width > svgRect.right) {
        _offsetX = -rect.width;
    } else {
        _offsetX = -rect.width / 2;
    }

    if (t_point.y - offsetY - rect.height < svgRect.top) {
        _offsetY = offsetY;
    } else {
        _offsetY = -rect.height - offsetY;
    }

    return {
        top: t_point.y + _offsetY,
        left: t_point.x + _offsetX,
    };
}

export function placeXYTag({ svgElement, x, y, element, position }) {
    if (!svgElement || !element) return { top: 0, left: 0 };

    const point = svgElement.createSVGPoint();
    point.x = x;
    point.y = y;
    const t_point = point.matrixTransform(svgElement.getScreenCTM());
    const { height, width } = element.getBoundingClientRect();

    let _offsetX = position === 'right' ? 0 : -width;
    let _offsetY = -(height / 2);

    return {
        top: t_point.y + _offsetY,
        left: t_point.x + _offsetX,
    };
}

export function stringifyStyleConfig(cfg) {
    const clonedConfig = deepClone(cfg);
    if (clonedConfig?.style) {
        delete clonedConfig.style.tooltip;
    }
    return JSON.stringify(clonedConfig);
}

export function stringifyChartConfig(cfg) {
    const clonedConfig = deepClone(cfg);
    if (clonedConfig?.style?.chart) {
        delete clonedConfig.style.chart.tooltip;
    }
    return JSON.stringify(clonedConfig);
}

export function deepClone(value, seen = new WeakMap()) {
    if (isRef(value)) {
        return deepClone(value.value, seen);
    }

    if (value === null || typeof value !== 'object') {
        return value;
    }

    const rawValue = toRaw(value);

    if (seen.has(rawValue)) {
        return seen.get(rawValue);
    }

    if (rawValue instanceof Date) {
        return new Date(rawValue.getTime());
    }

    if (rawValue instanceof RegExp) {
        return new RegExp(rawValue.source, rawValue.flags);
    }

    if (rawValue instanceof Map) {
        const result = new Map();
        seen.set(rawValue, result);

        for (const [key, val] of rawValue.entries()) {
            result.set(deepClone(key, seen), deepClone(val, seen));
        }

        return result;
    }

    if (rawValue instanceof Set) {
        const result = new Set();
        seen.set(rawValue, result);

        for (const val of rawValue.values()) {
            result.add(deepClone(val, seen));
        }

        return result;
    }

    if (Array.isArray(rawValue)) {
        const result = [];
        seen.set(rawValue, result);

        for (const item of rawValue) {
            result.push(deepClone(item, seen));
        }

        return result;
    }

    const result = {};
    seen.set(rawValue, result);

    for (const key of Object.keys(rawValue)) {
        result[key] = deepClone(rawValue[key], seen);
    }

    return result;
}

export function getAreaSegments(points) {
    const segments = [];
    let current = [];
    for (const p of points) {
        if (!p || p.value == null || Number.isNaN(p.x) || Number.isNaN(p.y)) {
            if (current.length) segments.push(current);
            current = [];
        } else {
            current.push(p);
        }
    }
    if (current.length) segments.push(current);
    return segments;
}

export function createAreaWithCuts(plots, zero) {
    if (!plots[0]) return [-10, -10, '', -10, -10].toString();

    const segments = getAreaSegments(plots);
    if (!segments.length) return '';
    return segments
        .map((seg) => {
            const start = { x: seg[0].x, y: zero };
            const end = { x: seg.at(-1).x, y: zero };
            const path = [];
            seg.forEach((plot) => {
                path.push(`${plot.x},${plot.y} `);
            });
            return [start.x, start.y, ...path, end.x, end.y].toString();
        })
        .join(';');
}

export function createIndividualArea(plots, zero) {
    const validPlots = plots.filter((p) => !!p);
    if (!validPlots[0]) return [-10, -10, '', -10, -10].toString();
    const start = { x: validPlots[0].x, y: zero };
    const end = { x: validPlots.at(-1).x, y: zero };
    const path = [];
    validPlots.forEach((plot) => {
        path.push(`${plot.x},${plot.y} `);
    });
    return [start.x, start.y, ...path, end.x, end.y].toString();
}

export function createIndividualAreaWithCuts(plots, zero) {
    if (!plots[0]) return [-10, -10, '', -10, -10].toString();

    const segments = getAreaSegments(plots);
    if (!segments.length) return '';
    return segments
        .map((seg) => {
            const start = { x: seg[0].x, y: zero };
            const end = { x: seg.at(-1).x, y: zero };
            const path = [];
            seg.forEach((plot) => {
                path.push(`${plot.x},${plot.y} `);
            });
            return [start.x, start.y, ...path, end.x, end.y].toString();
        })
        .join(';');
}

export function getValidSegments(points) {
    const segments = [];
    let current = [];
    for (const p of points) {
        if (p.value == null || Number.isNaN(p.x) || Number.isNaN(p.y)) {
            if (current.length > 1) segments.push(current);
            current = [];
        } else {
            current.push(p);
        }
    }
    if (current.length > 1) segments.push(current);
    return segments;
}

export function createStraightPathWithCuts(points) {
    let d = '';
    let sawFirst = false;

    const isValid = (p) =>
        p.value != null && Number.isFinite(p.x) && Number.isFinite(p.y);

    for (let i = 0; i < points.length; i++) {
        const p = points[i];
        if (!isValidPoint(p)) {
            continue;
        }

        const coord = `${checkNaN(p.x)},${checkNaN(p.y)}`;

        if (!sawFirst) {
            d += coord;
            sawFirst = true;
        } else {
            const prev = points[i - 1];
            const cmd = isValidPoint(prev) ? 'L' : 'M';
            d += `${cmd}${coord}`;
        }
        d += ' ';
    }
    return d.trim();
}

function normalizeIndex(value) {
    const n = Number(value);
    if (!Number.isFinite(n)) return null;
    return Math.trunc(n);
}

function coordOf(p) {
    return `${checkNaN(p.x)},${checkNaN(p.y)}`;
}

export function createStraightPathWithCutsSegments(points, dashedIndices = []) {
    const pts = Array.isArray(points) ? points : [];
    const count = pts.length;

    // Dashed segment starts (segment s is between points[s] -> points[s+1])
    const dashedSegmentStarts = new Set();
    const maxPointIndex = count - 1;

    for (const raw of Array.isArray(dashedIndices) ? dashedIndices : []) {
        const i = normalizeIndex(raw);
        if (i === null) continue;

        if (i > 0) dashedSegmentStarts.add(i - 1);
        if (i < maxPointIndex) dashedSegmentStarts.add(i);
    }

    const result = [];

    let currentCoords = [];
    let currentDashed = false;
    let hasActiveSegment = false;

    const flush = () => {
        if (currentCoords.length >= 2) {
            result.push({
                path: currentCoords
                    .map((c, idx) => (idx === 0 ? c : `L${c}`))
                    .join(' '),
                dashed: currentDashed,
            });
        }
        currentCoords = [];
        hasActiveSegment = false;
    };

    for (let i = 0; i < count; i += 1) {
        const p = pts[i];

        if (!isValidPoint(p)) {
            // Cut: end any current segment group
            flush();
            continue;
        }

        const c = coordOf(p);

        if (!hasActiveSegment) {
            // Start a new potential group at this valid point
            currentCoords = [c];
            hasActiveSegment = true;
            continue;
        }

        // We have a previous valid point in currentCoords, but we must ensure the previous index is i-1
        // because cuts skip invalid points and we must not connect across them.
        const prevPoint = pts[i - 1];
        if (!isValidPoint(prevPoint)) {
            // This is the first valid point after a cut; restart group
            flush();
            currentCoords = [c];
            hasActiveSegment = true;
            continue;
        }

        // Segment start is i-1 (prev -> current)
        const segDashed = dashedSegmentStarts.has(i - 1);

        if (currentCoords.length === 1) {
            // First segment determines initial dashed flag for this group
            currentDashed = segDashed;
            currentCoords.push(c);
            continue;
        }

        if (segDashed !== currentDashed) {
            // dashed state changed: close previous group at prev point, start new from prev point
            const prevCoord = coordOf(prevPoint);

            flush();
            currentDashed = segDashed;
            currentCoords = [prevCoord, c];
            hasActiveSegment = true;
        } else {
            currentCoords.push(c);
        }
    }

    flush();
    return result;
}

export function createSmoothPathWithCuts(points) {
    const segments = getValidSegments(points);

    if (!segments.length) return '';

    let fullPath = '';
    for (const [idx, seg] of segments.entries()) {
        if (seg.length < 2) continue;
        const n = seg.length - 1;
        const dx = [],
            dy = [],
            slopes = [],
            tangents = [];
        for (let i = 0; i < n; i += 1) {
            dx[i] = seg[i + 1].x - seg[i].x;
            dy[i] = seg[i + 1].y - seg[i].y;
            slopes[i] = dy[i] / dx[i];
        }
        tangents[0] = slopes[0];
        tangents[n] = slopes[n - 1];
        for (let i = 1; i < n; i += 1) {
            if (slopes[i - 1] * slopes[i] <= 0) {
                tangents[i] = 0;
            } else {
                const harmonicMean =
                    (2 * slopes[i - 1] * slopes[i]) /
                    (slopes[i - 1] + slopes[i]);
                tangents[i] = harmonicMean;
            }
        }

        fullPath += `${idx === 0 ? '' : 'M'}${checkNaN(seg[0].x)},${checkNaN(seg[0].y)} `;
        for (let i = 0; i < n; i += 1) {
            const x1 = seg[i].x;
            const y1 = seg[i].y;
            const x2 = seg[i + 1].x;
            const y2 = seg[i + 1].y;
            const m1 = tangents[i];
            const m2 = tangents[i + 1];
            const controlX1 = x1 + (x2 - x1) / 3;
            const controlY1 = y1 + (m1 * (x2 - x1)) / 3;
            const controlX2 = x2 - (x2 - x1) / 3;
            const controlY2 = y2 - (m2 * (x2 - x1)) / 3;
            fullPath += `C${checkNaN(controlX1)},${checkNaN(controlY1)} ${checkNaN(controlX2)},${checkNaN(controlY2)} ${checkNaN(x2)},${checkNaN(y2)} `;
        }
    }
    return fullPath.trim();
}

export function createStepperSegmentsByEdgeStarts(points, dashedEdgeStarts) {
    if (!Array.isArray(points) || points.length < 2) return [];

    const dashedStarts =
        dashedEdgeStarts instanceof Set
            ? dashedEdgeStarts
            : new Set(dashedEdgeStarts || []);

    const isValidPoint = (point) =>
        point &&
        point.value !== null &&
        point.value !== undefined &&
        Number.isFinite(point.x) &&
        Number.isFinite(point.y);

    const coordOf = (point) => `${checkNaN(point.x)},${checkNaN(point.y)}`;

    const result = [];
    let currentPath = [];
    let currentDashed = false;
    let previousEdgeEnd = null;

    const flush = () => {
        if (currentPath.length >= 3) {
            result.push({
                path: currentPath.join(' '),
                dashed: currentDashed,
            });
        }
        currentPath = [];
        previousEdgeEnd = null;
    };

    for (let i = 1; i < points.length; i += 1) {
        const previousPoint = points[i - 1];
        const point = points[i];

        if (!isValidPoint(previousPoint) || !isValidPoint(point)) {
            flush();
            continue;
        }

        const segmentDashed = dashedStarts.has(i - 1);
        const startCoord = coordOf(previousPoint);
        const horizontalCoord = `${checkNaN(point.x)},${checkNaN(previousPoint.y)}`;
        const endCoord = coordOf(point);

        if (
            currentPath.length &&
            previousEdgeEnd === i - 1 &&
            segmentDashed === currentDashed
        ) {
            currentPath.push(`L${horizontalCoord}`, `L${endCoord}`);
            previousEdgeEnd = i;
            continue;
        }

        flush();
        currentDashed = segmentDashed;
        currentPath = [startCoord, `L${horizontalCoord}`, `L${endCoord}`];
        previousEdgeEnd = i;
    }

    flush();
    return result;
}

export function createStraightSegmentsByEdgeStarts(points, dashedEdgeStarts) {
    if (!Array.isArray(points) || points.length < 2) return [];

    const dashedStarts =
        dashedEdgeStarts instanceof Set
            ? dashedEdgeStarts
            : new Set(dashedEdgeStarts || []);
    const result = [];
    let currentCoords = [];
    let currentDashed = false;

    const coordOf = (point) => `${checkNaN(point.x)},${checkNaN(point.y)}`;

    const flush = () => {
        if (currentCoords.length >= 2) {
            result.push({
                path: currentCoords
                    .map((coord, index) => (index === 0 ? coord : `L${coord}`))
                    .join(' '),
                dashed: currentDashed,
            });
        }
        currentCoords = [];
    };

    currentCoords = [coordOf(points[0])];

    for (let i = 1; i < points.length; i += 1) {
        const previousPoint = points[i - 1];
        const point = points[i];
        const segmentDashed = dashedStarts.has(i - 1);
        const coord = coordOf(point);

        if (currentCoords.length === 1) {
            currentDashed = segmentDashed;
            currentCoords.push(coord);
            continue;
        }

        if (segmentDashed !== currentDashed) {
            const previousCoord = coordOf(previousPoint);
            flush();
            currentDashed = segmentDashed;
            currentCoords = [previousCoord, coord];
        } else {
            currentCoords.push(coord);
        }
    }

    flush();
    return result;
}

export function createSmoothSegmentsByEdgeStarts(points, dashedEdgeStarts) {
    if (!Array.isArray(points) || points.length < 2) return [];

    const dashedStarts =
        dashedEdgeStarts instanceof Set
            ? dashedEdgeStarts
            : new Set(dashedEdgeStarts || []);
    const n = points.length - 1;
    const slopes = [];
    const tangents = [];
    const commands = [];

    for (let i = 0; i < n; i += 1) {
        const dx = points[i + 1].x - points[i].x;
        const dy = points[i + 1].y - points[i].y;
        slopes[i] = dy / dx;
    }

    tangents[0] = slopes[0];
    tangents[n] = slopes[n - 1];

    for (let i = 1; i < n; i += 1) {
        if (slopes[i - 1] * slopes[i] <= 0) {
            tangents[i] = 0;
        } else {
            tangents[i] =
                (2 * slopes[i - 1] * slopes[i]) / (slopes[i - 1] + slopes[i]);
        }
    }

    for (let i = 0; i < n; i += 1) {
        const x1 = points[i].x;
        const y1 = points[i].y;
        const x2 = points[i + 1].x;
        const y2 = points[i + 1].y;
        const m1 = tangents[i];
        const m2 = tangents[i + 1];
        const controlX1 = x1 + (x2 - x1) / 3;
        const controlY1 = y1 + (m1 * (x2 - x1)) / 3;
        const controlX2 = x2 - (x2 - x1) / 3;
        const controlY2 = y2 - (m2 * (x2 - x1)) / 3;

        commands[i] =
            `C${checkNaN(controlX1)},${checkNaN(controlY1)} ` +
            `${checkNaN(controlX2)},${checkNaN(controlY2)} ` +
            `${checkNaN(x2)},${checkNaN(y2)}`;
    }

    const result = [];
    let runStart = 0;
    let currentDashed = dashedStarts.has(0);

    const pushRun = (startEdge, endEdge, dashed) => {
        const startPoint = points[startEdge];
        result.push({
            path: `${checkNaN(startPoint.x)},${checkNaN(startPoint.y)} ${commands
                .slice(startEdge, endEdge + 1)
                .join(' ')}`.trim(),
            dashed,
        });
    };

    for (let i = 1; i < n; i += 1) {
        const segmentDashed = dashedStarts.has(i);
        if (segmentDashed !== currentDashed) {
            pushRun(runStart, i - 1, currentDashed);
            runStart = i;
            currentDashed = segmentDashed;
        }
    }

    pushRun(runStart, n - 1, currentDashed);
    return result;
}

function isValidPoint(p) {
    return (
        p != null &&
        p.value != null &&
        Number.isFinite(p.x) &&
        Number.isFinite(p.y)
    );
}

// dashedIndices contains POINT indices.
// If point i is dashed => segments (i-1 -> i) and (i -> i+1) are dashed when possible.
function buildDashedSegmentStarts(pointsLength, dashedIndices) {
    const maxPointIndex = pointsLength - 1;
    const set = new Set();

    const arr = Array.isArray(dashedIndices) ? dashedIndices : [];
    for (const raw of arr) {
        const i = normalizeIndex(raw);
        if (i === null) continue;

        if (i > 0) set.add(i - 1);
        if (i < maxPointIndex) set.add(i);
    }

    return set;
}

// Returns arrays of global indices for each valid segment.
function getValidSegmentsIndices(points) {
    const segments = [];
    let current = [];

    for (let i = 0; i < points.length; i += 1) {
        const p = points[i];
        if (!isValidPoint(p)) {
            if (current.length > 1) segments.push(current);
            current = [];
        } else {
            current.push(i);
        }
    }

    if (current.length > 1) segments.push(current);
    return segments;
}

function computeCubicCommandsForSegment(points, segmentIndices) {
    // segmentIndices are global point indices, all valid, length >= 2
    const seg = segmentIndices.map((idx) => points[idx]);
    const n = seg.length - 1;

    const dx = [];
    const dy = [];
    const slopes = [];
    const tangents = [];

    for (let i = 0; i < n; i += 1) {
        dx[i] = seg[i + 1].x - seg[i].x;
        dy[i] = seg[i + 1].y - seg[i].y;
        slopes[i] = dy[i] / dx[i];
    }

    tangents[0] = slopes[0];
    tangents[n] = slopes[n - 1];

    for (let i = 1; i < n; i += 1) {
        if (slopes[i - 1] * slopes[i] <= 0) {
            tangents[i] = 0;
        } else {
            tangents[i] =
                (2 * slopes[i - 1] * slopes[i]) / (slopes[i - 1] + slopes[i]);
        }
    }

    // One "C..." command per edge i (from seg[i] to seg[i+1])
    const commands = new Array(n);

    for (let i = 0; i < n; i += 1) {
        const x1 = seg[i].x;
        const y1 = seg[i].y;
        const x2 = seg[i + 1].x;
        const y2 = seg[i + 1].y;

        const m1 = tangents[i];
        const m2 = tangents[i + 1];

        const controlX1 = x1 + (x2 - x1) / 3;
        const controlY1 = y1 + (m1 * (x2 - x1)) / 3;
        const controlX2 = x2 - (x2 - x1) / 3;
        const controlY2 = y2 - (m2 * (x2 - x1)) / 3;

        commands[i] =
            `C${checkNaN(controlX1)},${checkNaN(controlY1)} ` +
            `${checkNaN(controlX2)},${checkNaN(controlY2)} ` +
            `${checkNaN(x2)},${checkNaN(y2)}`;
    }

    return {
        startCoord: coordOf(seg[0]),
        commands,
    };
}

function groupEdgeRunsByFlag(flags) {
    // flags length = number of edges in the segment
    const runs = [];
    if (!flags.length) return runs;

    let start = 0;
    let current = flags[0];

    for (let i = 1; i < flags.length; i += 1) {
        if (flags[i] !== current) {
            runs.push({ startEdge: start, endEdge: i - 1, dashed: current });
            start = i;
            current = flags[i];
        }
    }

    runs.push({ startEdge: start, endEdge: flags.length - 1, dashed: current });
    return runs;
}

/**
 * Returns array of objects: { path: string (no leading M), dashed: boolean }
 * The curve pieces match the original spline exactly because control points are computed once.
 */
export function createSmoothPathWithCutsSegments(points, dashedIndices = []) {
    const pts = Array.isArray(points) ? points : [];
    if (pts.length < 2) return [];

    const dashedSegmentStarts = buildDashedSegmentStarts(
        pts.length,
        dashedIndices,
    );
    const validSegments = getValidSegmentsIndices(pts);
    if (!validSegments.length) return [];

    const result = [];

    for (const segmentIndices of validSegments) {
        // Precompute the exact original cubic commands for this valid segment
        const { startCoord, commands } = computeCubicCommandsForSegment(
            pts,
            segmentIndices,
        );

        // Determine dashed flag per edge (edge i corresponds to global segment start = segmentIndices[i])
        const edgeFlags = new Array(commands.length);
        for (let i = 0; i < commands.length; i += 1) {
            const globalStart = segmentIndices[i];
            edgeFlags[i] = dashedSegmentStarts.has(globalStart);
        }

        const runs = groupEdgeRunsByFlag(edgeFlags);

        for (const run of runs) {
            // Build a piece starting at the run's first point, then append the already-computed C commands
            const runStartPointIndex = run.startEdge; // local point index in this segment
            const pieceStartCoord =
                runStartPointIndex === 0
                    ? startCoord
                    : coordOf(pts[segmentIndices[runStartPointIndex]]);

            const pieceCommands = commands.slice(
                run.startEdge,
                run.endEdge + 1,
            );

            // No leading "M": first is just "x,y", then "C..."
            const path = `${pieceStartCoord} ${pieceCommands.join(' ')}`.trim();

            result.push({ path, dashed: run.dashed });
        }
    }

    return result;
}

export function createSmoothAreaSegments(
    points,
    zero,
    cut = false,
    close = true,
) {
    function getSegments(points) {
        const segs = [];
        let curr = [];
        for (const p of points) {
            if (
                !p ||
                p.value == null ||
                Number.isNaN(p.x) ||
                Number.isNaN(p.y)
            ) {
                if (curr.length > 1) segs.push(curr);
                curr = [];
            } else {
                curr.push(p);
            }
        }
        if (curr.length > 1) segs.push(curr);
        return segs;
    }
    const segments = cut ? getSegments(points) : [points];
    return segments
        .map((seg) => {
            if (seg.length < 2) return '';
            const n = seg.length - 1;
            const dx = [],
                dy = [],
                slopes = [],
                tangents = [];
            for (let i = 0; i < n; i += 1) {
                dx[i] = seg[i + 1].x - seg[i].x;
                dy[i] = seg[i + 1].y - seg[i].y;
                slopes[i] = dy[i] / dx[i];
            }
            tangents[0] = slopes[0];
            tangents[n] = slopes[n - 1];
            for (let i = 1; i < n; i += 1) {
                if (slopes[i - 1] * slopes[i] <= 0) {
                    tangents[i] = 0;
                } else {
                    const harmonicMean =
                        (2 * slopes[i - 1] * slopes[i]) /
                        (slopes[i - 1] + slopes[i]);
                    tangents[i] = harmonicMean;
                }
            }
            let d = `M${seg[0].x},${zero}`;
            d += ` L${seg[0].x},${seg[0].y}`;
            for (let i = 0; i < n; i += 1) {
                const x1 = seg[i].x;
                const y1 = seg[i].y;
                const x2 = seg[i + 1].x;
                const y2 = seg[i + 1].y;
                const m1 = tangents[i];
                const m2 = tangents[i + 1];
                const controlX1 = x1 + (x2 - x1) / 3;
                const controlY1 = y1 + (m1 * (x2 - x1)) / 3;
                const controlX2 = x2 - (x2 - x1) / 3;
                const controlY2 = y2 - (m2 * (x2 - x1)) / 3;
                d += ` C${controlX1},${controlY1} ${controlX2},${controlY2} ${x2},${y2}`;
            }
            d += ` L${seg[n].x},${zero} ${close ? 'Z' : ''}`;
            return d;
        })
        .filter(Boolean);
}

export function slugify(str) {
    return str
        .toString()
        .toLowerCase()
        .replace(/\s+/g, '-') // Replace spaces with -
        .replace(/[^\p{L}\p{N}_-]+/gu, '') // Remove all non-word chars, keeping Unicode letters and numbers
        .replace(/\-\-+/g, '-') // Replace multiple - with single -
        .replace(/^-+/, '') // Trim start
        .replace(/-+$/, ''); // Trim end
}

export function emptyObjectToNull(obj) {
    if (
        obj &&
        typeof obj === 'object' &&
        !Array.isArray(obj) &&
        Object.keys(obj).length === 0
    ) {
        return null;
    }
    return obj;
}

export function deepEmptyObjectToNull(value) {
    if (Array.isArray(value)) {
        return value.map(deepEmptyObjectToNull);
    } else if (value && typeof value === 'object' && !Array.isArray(value)) {
        const result = {};
        for (const key in value) {
            if (Object.hasOwn(value, key)) {
                result[key] = deepEmptyObjectToNull(value[key]);
            }
        }
        return emptyObjectToNull(result);
    }
    return value;
}

export function easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
}

export function easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function getCumulativeAverage({ values, config = {} }) {
    const { keepInvalid = true, convertInvalidToZero = false } = config;

    const avg = [];
    let sum = 0;
    let count = 0;

    function isInvalid(n) {
        return typeof n !== 'number' || !Number.isFinite(n);
    }

    function addAvg(n) {
        sum += n;
        count += 1;
        avg.push(sum / count);
    }

    for (const v of values) {
        if (!isInvalid(v)) addAvg(v);
        else if (convertInvalidToZero && keepInvalid) addAvg(0);
        else if (!convertInvalidToZero && keepInvalid) avg.push(v);
    }

    return avg;
}

export function getCumulativeMedian({ values, config = {} }) {
    const { keepInvalid = true, convertInvalidToZero = false } = config;

    const medians = [];
    const list = [];

    function isInvalid(n) {
        return typeof n !== 'number' || !Number.isFinite(n);
    }

    function addMedian(n) {
        list.push(n);
        list.sort((a, b) => a - b);
        const len = list.length;
        const mid = Math.floor(len / 2);
        if (len % 2 === 1) {
            medians.push(list[mid]);
        } else {
            medians.push((list[mid - 1] + list[mid]) / 2);
        }
    }

    for (const v of values) {
        if (!isInvalid(v)) addMedian(v);
        else if (convertInvalidToZero && keepInvalid) addMedian(0);
        else if (!convertInvalidToZero && keepInvalid) medians.push(v);
    }
    return medians;
}

export function setOpacityIfWithinBBox({ el, container, padding = 1 }) {
    if (!el || !container) return;

    let elBB = el.getBBox();
    let contBB = container.getBBox();

    if (
        elBB.x < contBB.x + padding ||
        elBB.y < contBB.y + padding ||
        elBB.x + elBB.width > contBB.x + contBB.width - padding ||
        elBB.y + elBB.height > contBB.y + contBB.height - padding
    ) {
        el.style.opacity = '0';
    } else {
        el.style.opacity = '1';
    }
}

export function autoFontSize({
    el,
    bounds,
    currentFontSize,
    minFontSize = 6,
    attempts = 200,
    padding = 1,
}) {
    if (!el || !currentFontSize) return 0;

    let fontSize = currentFontSize;
    el.setAttribute('font-size', fontSize);

    const { x, y, width: W, height: H } = bounds;
    const cLeft = x + padding;
    const cTop = y + padding;
    const cRight = x + W - padding;
    const cBottom = y + H - padding;

    let er = el.getBBox();

    if (
        er.x >= cLeft + padding &&
        er.y >= cTop + padding &&
        er.x + er.width <= cRight - padding &&
        er.y + er.height <= cBottom - padding
    ) {
        return fontSize;
    }

    let tries = attempts;

    while (tries-- > 0 && fontSize > minFontSize) {
        fontSize--;
        el.setAttribute('font-size', fontSize);
        er = el.getBBox();
        if (
            er.x >= cLeft + padding &&
            er.y >= cTop + padding &&
            er.x + er.width <= cRight - padding &&
            er.y + er.height <= cBottom - padding
        ) {
            break;
        }
    }
    if (fontSize < minFontSize) {
        fontSize = 0;
        el.setAttribute('font-size', fontSize);
    }
    return fontSize;
}

/**
 * Starts observing for nodes with a given CSS class inside a specific container
 * and fires callback whenever at least one such node is present.
 *
 * @param {HTMLElement} container       container element to observe
 * @param {string} cssClass            class name without the leading dot
 * @param {() => void} onNodesPresent  function to call when matching elements appear
 * @returns {MutationObserver}         the observer instance (so you can disconnect it later)
 */
export function observeClassPresenceIn(container, cssClass, onNodesPresent) {
    if (typeof cssClass !== 'string' || !cssClass.trim()) {
        console.error(
            'Vue Data UI - observeClassPresenceIn: cssClass must be a non-empty string',
        );
    }
    if (typeof onNodesPresent !== 'function') {
        console.error(
            'Vue Data UI - observeClassPresenceIn: onNodesPresent must be a function',
        );
    }

    const selector = `.${cssClass}`;
    let hasSeen = false;

    // Check the container for matching elements and trigger callback once per transition 0 → >0
    function checkAndTrigger() {
        const nodes = container.querySelectorAll(selector);
        if (nodes.length > 0) {
            if (!hasSeen) {
                hasSeen = true;
                onNodesPresent();
            }
        } else {
            hasSeen = false;
        }
    }

    // Observe the container for additions/removals anywhere in its subtree
    const observer = new MutationObserver((mutations) => {
        for (const m of mutations) {
            if (m.addedNodes.length || m.removedNodes.length) {
                checkAndTrigger();
                break;
            }
        }
    });

    observer.observe(container, {
        childList: true,
        subtree: true,
    });

    // Initial check in case elements are already present
    checkAndTrigger();

    return observer;
}

/**
 * Formats numeric values with a controlled number of decimal places,
 * applying maxDecimals for all values when no fallbackFormatter is given,
 * or calling the fallbackFormatter for values ≥ 1 if provided.
 *
 * @param {Object}   options
 * @param {number}   options.value The numeric value to format.
 * @param {number}   [options.maxDecimals=4] Max number of decimal places.
 * @param {Function} [options.fallbackFormatter] Callback for values ≥ 1; receives the raw value and must return a string
 * @param {boolean}  [options.removeTrailingZero=true] Whether to strip unnecessary trailing zeros.
 * @returns {string}  The formatted number as a string.
 */
export function formatSmallValue({
    value,
    maxDecimals = 4,
    fallbackFormatter,
    removeTrailingZero = true,
}) {
    if (value === 0) {
        return '0';
    }

    const abs = Math.abs(value);

    if (abs >= 1 && typeof fallbackFormatter === 'function') {
        const fb = fallbackFormatter(value);
        return String(fb);
    }

    let decimals;
    if (abs < 1) {
        const exp = Math.floor(Math.log10(abs));
        decimals = Math.min(Math.max(1 - exp, 1), maxDecimals);
    } else {
        decimals = maxDecimals;
    }

    let str = value.toFixed(decimals);

    if (removeTrailingZero) {
        str = str
            .replace(/(\.\d*?[1-9])0+$/, '$1') // drop zeros after last non-zero
            .replace(/\.0+$/, ''); // drop ".0"
    }

    return str;
}

// Create skeleton dataset with basic fib
export function fib(n) {
    const a = [];
    for (let i = 0; i < n; i += 1) {
        a.push(i === 0 ? 0 : i === 1 ? 1 : a[i - 1] + a[i - 2]);
    }
    return a;
}

export function wrapText(str, maxChars = 20) {
    str = str.replace(/[\r\n]+/g, ' ');

    const words = str.split(' ');
    let line = '';
    let result = '';

    for (let word of words) {
        if ((line + (line ? ' ' : '') + word).length <= maxChars) {
            line += (line ? ' ' : '') + word;
        } else {
            if (line) {
                result += (result ? '\n' : '') + line;
            }
            line = word;
        }
    }

    if (line) {
        result += (result ? '\n' : '') + line;
    }

    return result;
}

function isValidInterLinePlot(plot) {
    return (
        plot &&
        ![null, undefined].includes(plot.value) &&
        Number.isFinite(plot.x) &&
        Number.isFinite(plot.y)
    );
}

/**
 * Converts 'horizontal then vertical' stepper plots into a straight polyline
 * that the generic interline sampler can evaluate.
 * A small x offset is inserted immediately before each vertical step so x
 * coords remain strictly monotonic while preserving the visible step
 */
function expandStepperPlotsForInterLine(plots, cutNullValues) {
    if (!Array.isArray(plots) || !plots.length) return [];

    const runs = [];
    let currentRun = [];

    const flushRun = () => {
        if (currentRun.length) {
            runs.push(currentRun);
            currentRun = [];
        }
    };

    for (const plot of plots) {
        if (isValidInterLinePlot(plot)) {
            currentRun.push(plot);
        } else if (cutNullValues) {
            flushRun();
        }
    }
    flushRun();

    if (!cutNullValues) {
        const connectedRun = runs.flat();
        runs.length = 0;
        if (connectedRun.length) runs.push(connectedRun);
    }

    const expanded = [];

    runs.forEach((run, runIndex) => {
        if (runIndex > 0) {
            expanded.push({ x: null, y: null, value: null });
        }

        if (!run.length) return;
        expanded.push({ ...run[0] });

        for (let i = 1; i < run.length; i += 1) {
            const previous = run[i - 1];
            const current = run[i];
            const deltaX = current.x - previous.x;

            if (!Number.isFinite(deltaX) || deltaX === 0) {
                expanded.push({ ...current });
                continue;
            }

            const direction = Math.sign(deltaX);
            const epsilon = Math.min(Math.abs(deltaX) * 1e-6, 1e-4);
            const beforeStepX = current.x - direction * epsilon;
            const isBetween =
                direction > 0
                    ? beforeStepX > previous.x
                    : beforeStepX < previous.x;

            if (isBetween) {
                expanded.push({
                    ...previous,
                    x: beforeStepX,
                    y: previous.y,
                    value: previous.value,
                });
            }

            expanded.push({ ...current });
        }
    });

    return expanded;
}

export function lerp(start, end, progress) {
    return start + (end - start) * progress;
}

/**
 * Build SVG polygons representing the filled area(s) between two lines.
 * - Works with straight, smoothed (monotone cubic), or stepped lines.
 * - Samples both lines on a common X grid (pixel step).
 * - Includes exact segment boundaries in the shared X grid so cuts stay straight.
 * - Optionally merges consecutive intervals with the same nature
 *   into larger polygons (fewer path nodes).
 *
 * @param {{
 *   lineA: Array<{x:number,y:number,value?:number|null}>,
 *   lineB: Array<{x:number,y:number,value?:number|null}>,
 *   colorLineA: string,
 *   colorLineB: string,
 *   smoothA?: boolean,
 *   smoothB?: boolean,
 *   stepperA?: boolean,
 *   stepperB?: boolean,
 *   sampleStepPx?: number,
 *   cutNullValues?: boolean,
 *   merge?: boolean
 * }} opts
 * @returns {Array<{ d: string, color: string }>}
 */
export function buildInterLineAreas(opts) {
    const {
        lineA: rawLineA,
        lineB: rawLineB,
        colorLineA, // fill when A is above
        colorLineB, // fill when B is above
        smoothA = false,
        smoothB = false,
        stepperA = false,
        stepperB = false,
        sampleStepPx = 2,
        cutNullValues = true, // break across gaps
        merge = true, // merge into large polygons
    } = opts || {};

    if (
        !Array.isArray(rawLineA) ||
        !Array.isArray(rawLineB) ||
        !rawLineA.length ||
        !rawLineB.length
    ) {
        return [];
    }

    const lineA = stepperA
        ? expandStepperPlotsForInterLine(rawLineA, cutNullValues)
        : rawLineA;
    const lineB = stepperB
        ? expandStepperPlotsForInterLine(rawLineB, cutNullValues)
        : rawLineB;

    const isNum = (n) => Number.isFinite(n);

    function getSegments(points) {
        if (!cutNullValues) {
            const segment = points
                .filter((p) => p && isNum(p.x) && isNum(p.y))
                .map((p) => ({ x: p.x, y: p.y }));

            return segment.length > 1 ? [segment] : [];
        }

        const segs = [];
        let curr = [];

        for (const p of points) {
            const ok = p && isNum(p.x) && isNum(p.y) && p.value != null;

            if (ok) {
                curr.push({ x: p.x, y: p.y });
            } else {
                if (curr.length > 1) {
                    segs.push(curr);
                }
                curr = [];
            }
        }

        if (curr.length > 1) {
            segs.push(curr);
        }

        return segs;
    }

    function computeTangents(seg) {
        const n = seg.length - 1;
        const dx = new Array(n);
        const dy = new Array(n);
        const slopes = new Array(n);
        const m = new Array(seg.length);

        for (let i = 0; i < n; i += 1) {
            dx[i] = seg[i + 1].x - seg[i].x;
            dy[i] = seg[i + 1].y - seg[i].y;
            slopes[i] = dy[i] / dx[i];
        }

        m[0] = slopes[0];
        m[n] = slopes[n - 1];

        for (let i = 1; i < n; i += 1) {
            if (slopes[i - 1] * slopes[i] <= 0) {
                m[i] = 0;
            } else {
                m[i] =
                    (2 * slopes[i - 1] * slopes[i]) /
                    (slopes[i - 1] + slopes[i]);
            }
        }

        return m;
    }

    function evalMonotone(p0, p1, m0, m1, x) {
        const x0 = p0.x;
        const x1 = p1.x;
        const y0 = p0.y;
        const y1 = p1.y;
        const h = x1 - x0;

        if (h === 0) {
            return y0;
        }

        const t = (x - x0) / h;
        const t2 = t * t;
        const t3 = t2 * t;

        const h00 = 2 * t3 - 3 * t2 + 1;
        const h10 = t3 - 2 * t2 + t;
        const h01 = -2 * t3 + 3 * t2;
        const h11 = t3 - t2;

        return h00 * y0 + h10 * (m0 * h) + h01 * y1 + h11 * (m1 * h);
    }

    const segmentsA = getSegments(lineA);
    const segmentsB = getSegments(lineB);

    if (!segmentsA.length || !segmentsB.length) {
        return [];
    }

    /**
     * Build one X grid shared by both lines.
     *
     * In addition to the regular pixel sampling, every source vertex is
     * inserted into the grid. This is important for null cuts: if a segment
     * ends at x=123.4, both lines are evaluated exactly at x=123.4, so the
     * resulting polygon closes vertically instead of at two different Xs.
     */
    function buildSharedXGrid() {
        let xmin = Infinity;
        let xmax = -Infinity;

        const allSegments = [...segmentsA, ...segmentsB];

        for (const seg of allSegments) {
            if (!seg.length) {
                continue;
            }

            xmin = Math.min(xmin, seg[0].x);
            xmax = Math.max(xmax, seg[seg.length - 1].x);
        }

        if (!isNum(xmin) || !isNum(xmax) || xmax <= xmin) {
            return [];
        }

        const step = Math.max(1, sampleStepPx);
        const xs = new Set();

        for (let x = xmin; x <= xmax; x += step) {
            xs.add(x);
        }

        xs.add(xmin);
        xs.add(xmax);

        // Preserve exact vertices from both lines.
        // In particular, this preserves the exact start/end X of each
        // segment created around null values.
        for (const seg of allSegments) {
            for (const point of seg) {
                if (isNum(point.x)) {
                    xs.add(point.x);
                }
            }
        }

        return [...xs].sort((a, b) => a - b);
    }

    const sharedXs = buildSharedXGrid();

    if (sharedXs.length < 2) {
        return [];
    }

    /**
     * Sample a polyline or smoothed line on the supplied shared X grid.
     */
    function sampleLine(segments, smooth, xs) {
        const out = [];

        for (const x of xs) {
            let y = null;
            let covered = false;

            for (const seg of segments) {
                const last = seg.length - 1;

                if (x < seg[0].x - 1e-9 || x > seg[last].x + 1e-9) {
                    continue;
                }

                for (let i = 0; i < last; i += 1) {
                    const p0 = seg[i];
                    const p1 = seg[i + 1];

                    if (x + 1e-9 < p0.x || x - 1e-9 > p1.x) {
                        continue;
                    }

                    if (!smooth) {
                        const t = (x - p0.x) / (p1.x - p0.x || 1);
                        y = p0.y + t * (p1.y - p0.y);
                    } else {
                        const m =
                            seg.__tangents ||
                            (seg.__tangents = computeTangents(seg));

                        y = evalMonotone(p0, p1, m[i], m[i + 1], x);
                    }

                    covered = true;
                    break;
                }

                if (covered) {
                    break;
                }
            }

            if (y == null) {
                out.push({
                    x,
                    y: null,
                    hole: true,
                });
            } else {
                out.push({
                    x,
                    y,
                    hole: false,
                });
            }
        }

        return out;
    }

    function lerp(a, b, t) {
        return a + t * (b - a);
    }

    // Refine by inserting exact crossing points so top only changes
    // at sample boundaries.
    function refineWithCrossings(sA, sB) {
        const A = [];
        const B = [];
        const N = Math.min(sA.length, sB.length);

        for (let i = 0; i < N - 1; i += 1) {
            const A0 = sA[i];
            const A1 = sA[i + 1];
            const B0 = sB[i];
            const B1 = sB[i + 1];

            A.push(A0);
            B.push(B0);

            if (
                A0.hole ||
                A1.hole ||
                B0.hole ||
                B1.hole ||
                A0.y == null ||
                A1.y == null ||
                B0.y == null ||
                B1.y == null
            ) {
                continue;
            }

            const d0 = A0.y - B0.y;
            const d1 = A1.y - B1.y;

            if ((d0 > 0 && d1 < 0) || (d0 < 0 && d1 > 0)) {
                const t = d0 / (d0 - d1);
                const xc = lerp(A0.x, A1.x, t);
                const yc = lerp(A0.y, A1.y, t);

                A.push({
                    x: xc,
                    y: yc,
                    hole: false,
                });

                B.push({
                    x: xc,
                    y: yc,
                    hole: false,
                });
            }
        }

        if (N > 0) {
            A.push(sA[N - 1]);
            B.push(sB[N - 1]);
        }

        return { A, B };
    }

    // Build small per-interval polygons (no merge).
    function buildPerIntervalPolys(sA, sB) {
        const out = [];
        const N = Math.min(sA.length, sB.length);

        for (let i = 0; i < N - 1; i += 1) {
            const A0 = sA[i];
            const A1 = sA[i + 1];
            const B0 = sB[i];
            const B1 = sB[i + 1];

            if (
                A0.hole ||
                A1.hole ||
                B0.hole ||
                B1.hole ||
                A0.y == null ||
                A1.y == null ||
                B0.y == null ||
                B1.y == null
            ) {
                continue;
            }

            const d0 = A0.y - B0.y;
            const d1 = A1.y - B1.y;

            // After refinement, a sign change cannot happen across an interval.
            const top0 = d0 <= 0 ? A0 : B0;
            const top1 = d1 <= 0 ? A1 : B1;
            const bot1 = d1 <= 0 ? B1 : A1;
            const bot0 = d0 <= 0 ? B0 : A0;
            const color = d0 <= 0 ? colorLineA : colorLineB;

            const d = [
                `M${top0.x},${top0.y}`,
                `L${top1.x},${top1.y}`,
                `L${bot1.x},${bot1.y}`,
                `L${bot0.x},${bot0.y}`,
                'Z',
            ].join(' ');

            out.push({ d, color });
        }

        return out;
    }

    // Build merged polygons for consecutive same-top runs.
    function buildMergedPolys(sA, sB) {
        const out = [];
        const N = Math.min(sA.length, sB.length);

        if (N < 2) {
            return out;
        }

        let i = 0;

        while (i < N - 1) {
            // Skip holes.
            while (i < N - 1) {
                const A0 = sA[i];
                const B0 = sB[i];
                const A1 = sA[i + 1];
                const B1 = sB[i + 1];

                if (
                    !A0.hole &&
                    !B0.hole &&
                    !A1.hole &&
                    !B1.hole &&
                    A0.y != null &&
                    B0.y != null &&
                    A1.y != null &&
                    B1.y != null
                ) {
                    break;
                }

                i += 1;
            }

            if (i >= N - 1) {
                break;
            }

            const start = i;
            const sign = Math.sign(sB[i].y - sA[i].y || 0) || 1;

            // Extend the run while the same line stays on top
            // and neither line contains a hole.
            i += 1;

            while (i < N - 1) {
                const A0 = sA[i];
                const B0 = sB[i];
                const A1 = sA[i + 1];
                const B1 = sB[i + 1];

                if (
                    A0.hole ||
                    B0.hole ||
                    A1.hole ||
                    B1.hole ||
                    A0.y == null ||
                    B0.y == null ||
                    A1.y == null ||
                    B1.y == null
                ) {
                    break;
                }

                const s = Math.sign(B0.y - A0.y || 0) || 1;

                if (s !== sign) {
                    break;
                }

                i += 1;
            }

            const end = i;
            const top = sign >= 0 ? sA : sB;
            const bot = sign >= 0 ? sB : sA;
            const color = sign >= 0 ? colorLineA : colorLineB;

            const topPts = [];

            for (let k = start; k <= end; k += 1) {
                topPts.push(`${top[k].x},${top[k].y}`);
            }

            const botPts = [];

            for (let k = end; k >= start; k -= 1) {
                botPts.push(`${bot[k].x},${bot[k].y}`);
            }

            const d =
                `M${topPts[0]} ` +
                `L${topPts.slice(1).join(' L')} ` +
                `L${botPts.join(' L')} Z`;

            out.push({ d, color });
        }

        return out;
    }

    const sampledA = sampleLine(
        segmentsA,
        stepperA ? false : smoothA,
        sharedXs,
    );

    const sampledB = sampleLine(
        segmentsB,
        stepperB ? false : smoothB,
        sharedXs,
    );

    // Insert crossing points so top is constant between consecutive samples.
    const { A: refinedA, B: refinedB } = refineWithCrossings(
        sampledA,
        sampledB,
    );

    return merge
        ? buildMergedPolys(refinedA, refinedB)
        : buildPerIntervalPolys(refinedA, refinedB);
}

export function triggerEvent(el, type, opts = {}) {
    const defaults = { bubbles: true, cancelable: true, composed: true };
    const options = { ...defaults, ...opts };

    const mouseEvents = new Set([
        'click',
        'mousedown',
        'mouseup',
        'mousemove',
        'mouseover',
        'mouseout',
        'mouseenter',
        'mouseleave',
        'dblclick',
        'contextmenu',
    ]);

    const keyboardEvents = new Set(['keydown', 'keyup', 'keypress']);

    let ev;
    if (mouseEvents.has(type)) {
        ev = new MouseEvent(type, options);
    } else if (keyboardEvents.has(type)) {
        ev = new KeyboardEvent(type, options);
    } else if (type === 'input') {
        try {
            ev = new InputEvent(type, options);
        } catch {
            ev = new Event(type, options);
        }
    } else if (type.startsWith('custom:')) {
        ev = new CustomEvent(type, { ...options, detail: options.detail });
    } else {
        ev = new Event(type, options);
    }

    el.dispatchEvent(ev);
    return ev;
}

export function triggerResize(
    el,
    { delta = 1, delay = 20, disableTransitions = true } = {},
) {
    if (!el || !(el instanceof HTMLElement)) return;

    const style = el.style;
    const prev = {
        width: style.width,
        height: style.height,
        transition: style.transition,
    };

    const rect = el.getBoundingClientRect();
    const w = rect.width;
    const h = rect.height;

    if (disableTransitions) style.transition = 'none';

    const isRelative = (v) => /%|em|rem/.test(v);

    style.width =
        prev.width && isRelative(prev.width)
            ? `calc(${prev.width} + ${delta}px)`
            : `${Math.max(0, w + delta)}px`;

    style.height =
        prev.height && isRelative(prev.height)
            ? `calc(${prev.height} + ${delta}px)`
            : `${Math.max(0, h + delta)}px`;

    void el.offsetWidth;

    setTimeout(() => {
        style.width = prev.width;
        style.height = prev.height;
        void el.offsetWidth;

        requestAnimationFrame(() => {
            if (disableTransitions) style.transition = prev.transition;
        });
    }, delay);
}

export function cacheLastResult(fn) {
    let prevKey = null;
    let prevVal = null;
    return (...args) => {
        const key = JSON.stringify(args);
        if (key === prevKey) return prevVal;
        prevKey = key;
        prevVal = fn(...args);
        return prevVal;
    };
}

function getModuloLabelStartIndices(texts, moduloBase, startAbs = 0) {
    const modulo = Math.max(1, Math.trunc(Number(moduloBase) || 1));

    const displayedIndices = new Set();

    let i = 0;

    while (i < texts.length) {
        const text = texts[i] ?? '';

        if (!text) {
            i += 1;
            continue;
        }

        const groupStart = i;
        let groupEnd = i;

        while (
            groupEnd + 1 < texts.length &&
            (texts[groupEnd + 1] ?? '') === text
        ) {
            groupEnd += 1;
        }

        const absoluteStart = startAbs + groupStart;
        const absoluteEnd = startAbs + groupEnd;

        // Does this adjacent label group contain a modulo tick?
        const firstModuloIndex = Math.ceil(absoluteStart / modulo) * modulo;

        if (firstModuloIndex <= absoluteEnd) {
            // Always render at the beginning of the formatted group.
            displayedIndices.add(groupStart);
        }

        groupEnd += 1;
        i = groupEnd;
    }

    return displayedIndices;
}

function countModuloLabels(texts, modulo, startAbs = 0) {
    return getModuloLabelStartIndices(texts, modulo, startAbs).size;
}

export function getEffectiveTimeLabelModulo({
    configuredModulo,
    visibleTexts,
    allTexts,
    startAbs = 0,
    isZoomed = false,
}) {
    const configured = Math.max(1, Math.trunc(Number(configuredModulo) || 1));

    if (!isZoomed || !visibleTexts.length || !allTexts.length) {
        return configured;
    }

    // This is the number of labels the complete chart actually
    // rendered before zoom, after adjacent deduplication.
    const targetLabelCount = Math.max(
        1,
        countModuloLabels(allTexts, configured, 0),
    );

    // Initial estimate for the zoomed range.
    const approximateModulo = Math.max(
        1,
        Math.round(visibleTexts.length / targetLabelCount),
    );

    const maxModulo = Math.max(1, visibleTexts.length);

    const candidates = new Set([1, configured, approximateModulo]);

    // Search around the estimate because month/year groups are
    // not all the same size.
    for (let offset = -12; offset <= 12; offset += 1) {
        candidates.add(
            Math.max(1, Math.min(maxModulo, approximateModulo + offset)),
        );
    }

    // Also test some wider alternatives for large zoom changes.
    [0.5, 0.75, 1.25, 1.5, 2].forEach((ratio) => {
        candidates.add(
            Math.max(
                1,
                Math.min(maxModulo, Math.round(approximateModulo * ratio)),
            ),
        );
    });

    let bestModulo = configured;
    let bestCountDifference = Infinity;
    let bestModuloDifference = Infinity;

    candidates.forEach((candidate) => {
        const displayedCount = countModuloLabels(
            visibleTexts,
            candidate,
            startAbs,
        );

        const countDifference = Math.abs(displayedCount - targetLabelCount);

        const moduloDifference = Math.abs(candidate - approximateModulo);

        if (
            countDifference < bestCountDifference ||
            (countDifference === bestCountDifference &&
                moduloDifference < bestModuloDifference)
        ) {
            bestModulo = candidate;
            bestCountDifference = countDifference;
            bestModuloDifference = moduloDifference;
        }
    });

    return bestModulo;
}

// VueUiXy,
// VueUiStackbar,
// VueUiStackline,
// VueUiCandlestick,
// VueUiBump
export const buildDisplayedTimeLabels = cacheLastResult(
    (
        showOnlyFirstAndLast,
        showOnlyAtModulo,
        moduloBase,
        visTexts,
        allTexts,
        startAbs,
        selIdx,
        maxSeriesCount,
    ) => {
        if (showOnlyFirstAndLast) {
            if (visTexts.length <= 2) {
                return visTexts.map((t, i) => ({
                    text: t,
                    absoluteIndex: i,
                }));
            }

            return visTexts.map((t, i) => {
                const keep =
                    i === 0 ||
                    i === visTexts.length - 1 ||
                    (selIdx != null && i === selIdx);

                return {
                    text: keep ? t : '',
                    absoluteIndex: i,
                };
            });
        }

        if (!showOnlyAtModulo) {
            return visTexts.map((t, i) => ({
                text: t,
                absoluteIndex: i,
            }));
        }

        const displayedIndices = getModuloLabelStartIndices(
            visTexts,
            moduloBase,
            startAbs,
        );

        return visTexts.map((text, i) => ({
            text: text && displayedIndices.has(i) ? text : '',
            absoluteIndex: i,
        }));
    },
);

export function escapeXml(str) {
    return String(str)
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;');
}

export function escapeXmlAttr(str) {
    return String(str)
        .replaceAll('&', '&amp;')
        .replaceAll('"', '&quot;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;');
}

// Escapes a value interpolated into a double-quoted markup attribute.
// Numbers, booleans, null and undefined are returned unchanged, so arithmetic
// and rendered output stay identical; anything else is escaped as a string.
export function safeAttr(value) {
    return value == null ||
        typeof value === 'number' ||
        typeof value === 'boolean'
        ? value
        : escapeXmlAttr(value);
}

export function escapeHtml(val) {
    return String(val)
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')
        .replaceAll("'", '&#39;');
}

export function getPathMidpoint(pathData) {
    if (!pathData || typeof pathData !== 'string') {
        return null;
    }

    const svg = document.createElementNS(XMLNS, 'svg');
    svg.setAttribute('xmlns', XMLNS);
    const path = document.createElementNS(XMLNS, 'path');
    path.setAttribute('d', pathData);
    svg.appendChild(path);
    const totalLength = path.getTotalLength();
    const midpoint = path.getPointAtLength(totalLength / 2);

    return { x: midpoint.x, y: midpoint.y };
}

export function parens(str, start = '(', end = ')') {
    return `${start}${str}${end}`;
}

// Calculate def stop offset value from an index and a quantity of stops
export function setGradientOffset(i, n) {
    if (n <= 1) return '0%';
    return `${(i * 100) / (n - 1)}%`;
}

export function svgToClientCoords(x, y, svgEl) {
    if (!svgEl) return null;

    if (!Number.isFinite(x) || !Number.isFinite(y)) {
        return null;
    }

    if (svgEl.createSVGPoint && svgEl.getScreenCTM) {
        const point = svgEl.createSVGPoint();
        point.x = x;
        point.y = y;

        const matrix = svgEl.getScreenCTM();

        if (matrix) {
            const result = point.matrixTransform(matrix);

            if (!Number.isFinite(result.x) || !Number.isFinite(result.y)) {
                return null;
            }

            return {
                x: result.x,
                y: result.y,
            };
        }
    }

    const rect = svgEl.getBoundingClientRect();

    return {
        x: rect.left + x,
        y: rect.top + y,
    };
}

export function isValidNumber(value) {
    return (
        value !== null && value !== undefined && Number.isFinite(Number(value))
    );
}

export function createCatmullRomPath(points, tension = 1) {
    if (!points.length) return '';
    if (points.length === 1) return `${points[0].x} ${points[0].y}`;

    const d = [`${points[0].x} ${points[0].y}`];

    for (let i = 0; i < points.length - 1; i++) {
        const p0 = points[i - 1] || points[i];
        const p1 = points[i];
        const p2 = points[i + 1];
        const p3 = points[i + 2] || p2;

        const cp1 = {
            x: p1.x + ((p2.x - p0.x) / 6) * tension,
            y: p1.y + ((p2.y - p0.y) / 6) * tension,
        };

        const cp2 = {
            x: p2.x - ((p3.x - p1.x) / 6) * tension,
            y: p2.y - ((p3.y - p1.y) / 6) * tension,
        };

        d.push(`C ${cp1.x} ${cp1.y}, ${cp2.x} ${cp2.y}, ${p2.x} ${p2.y}`);
    }

    return d.join(' ');
}

// Use for getImage exposed methods for components with SlicerPreview
export function getImageDimensions(src, scale = 1) {
    if (!src || typeof window === 'undefined') {
        return Promise.resolve(null);
    }

    return new Promise((resolve) => {
        const image = new window.Image();
        image.onload = () => {
            const width = image.naturalWidth / scale;
            const height = image.naturalHeight / scale;
            resolve({
                width,
                height,
                aspectRatio: height ? width / height : 0,
            });
        };
        image.onerror = () => resolve(null);
        image.src = src;
    });
}

/**
 * Generates evenly spaced hues from a starting CSS color.
 * @param {string} startColor - First color in the wheel.
 * @param {number} len - Color count, rounded down to an integer.
 * @returns {string[]} Hexadecimal colors; empty for an invalid color or non-positive count.
 */
export function createColorWheel(startColor, len) {
    const length = Math.floor(Number(len));

    if (!Number.isFinite(length) || length <= 0) {
        return [];
    }

    const hex = convertColorToHex(startColor);

    if (!hex) {
        console.error(
            `Vue Data Ui - createColorWheel - Invalid starting color: ${hex}`,
        );
        return [];
    }

    return Array.from({ length }, (_, i) => shiftHue(hex, i / length));
}

export function applyEllipsis(value, maxLength) {
    if (!maxLength || !value) return value;
    const text = String(value ?? '');
    const limit = Math.max(0, Number(maxLength) || 0);

    return text.length > limit ? `${text.slice(0, limit)}...` : text;
}

export function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

export function mapSampledSeriesToSourceIndices(sourceSeries, sampledSeries) {
    if (!Array.isArray(sourceSeries) || !Array.isArray(sampledSeries))
        return [];

    const indices = [];
    let sourceCursor = 0;

    for (const sampledValue of sampledSeries) {
        let sourceIndex = -1;

        for (let i = sourceCursor; i < sourceSeries.length; i += 1) {
            if (Object.is(sourceSeries[i], sampledValue)) {
                sourceIndex = i;
                sourceCursor = i + 1;
                break;
            }
        }

        indices.push(sourceIndex);
    }

    return indices;
}

/**
 * Shared `copyAlt` handler: emits the payload, then forwards a fresh payload to
 * the user callback, or warns when no callback is configured.
 * Internal helper; not part of the public API.
 * @param {Function} emit - Component emit function.
 * @param {() => Function | null | undefined} getCallback - Reads the configured altCopy callback.
 * @param {() => object} getPayload - Builds the payload; called once for the emit and once for the callback.
 */
export async function emitCopyAlt(emit, getCallback, getPayload) {
    emit('copyAlt', getPayload());
    const callback = getCallback();
    if (!callback) {
        console.warn(
            'Vue Data UI - A callback must be set for `altCopy` in userOptions.',
        );
        return;
    }
    await Promise.resolve(callback(getPayload()));
}

const lib = {
    XMLNS,
    abbreviate,
    adaptColorToBackground,
    addVector,
    applyDataLabel,
    applyEllipsis,
    assignStackRatios,
    autoFontSize,
    buildDisplayedTimeLabels,
    buildInterLineAreas,
    cacheLastResult,
    calcAverage,
    calcLinearProgression,
    calcMarkerOffsetX,
    calcMarkerOffsetY,
    calcMedian,
    calcNutArrowPath,
    calcTrend,
    calculateNiceScale,
    calculateNiceScaleWithExactExtremes,
    canShowValue,
    checkArray,
    checkFormatter,
    checkNaN,
    checkObj,
    clamp,
    clampToByte,
    clampToUnitInterval,
    closestDecimal,
    convertColorToHex,
    convertConfigColors,
    convertCustomPalette,
    convertOklabToSrgb,
    convertOklchToRgb,
    createAreaWithCuts,
    createCatmullRomPath,
    createColorWheel,
    createCsvContent,
    createHalfCircleArc,
    createIndividualArea,
    createIndividualAreaWithCuts,
    createPolarAreas,
    createPolygonPath,
    createShadesOfGrey,
    createSmoothAreaSegments,
    createSmoothPath,
    createSmoothPathVertical,
    createSmoothPathWithCuts,
    createSmoothPathWithCutsSegments,
    createSmoothSegmentsByEdgeStarts,
    createSpiralPath,
    createStar,
    createStepperPath,
    createStepperSegmentsByEdgeStarts,
    createStraightPath,
    createStraightPathWithCuts,
    createStraightPathWithCutsSegments,
    createStraightSegmentsByEdgeStarts,
    createTSpans,
    createTSpansFromLineBreaksOnX,
    createTSpansFromLineBreaksOnY,
    createUid,
    createWordCloudDatasetFromPlainText,
    darkenHexColor,
    dataLabel,
    deepClone,
    deepEmptyObjectToNull,
    degreesToRadians,
    downloadCsv,
    easeInOutCubic,
    easeOutCubic,
    emptyObjectToNull,
    error,
    escapeHtml,
    escapeXml,
    escapeXmlAttr,
    fib,
    forceValidValue,
    formatSmallValue,
    functionReturnsString,
    generateSpiralCoordinates,
    getAreaSegments,
    getCloserPoint,
    getCumulativeAverage,
    getCumulativeMedian,
    getEffectiveTimeLabelModulo,
    getImageDimensions,
    getLineCountFromString,
    getMissingDatasetAttributes,
    getPalette,
    getPathMidpoint,
    getScaleFactorUsingArcSize,
    giftWrap,
    hasDeepProperty,
    interpolateColorHex,
    interpolateHexColors,
    isFunction,
    isSafeValue,
    isValidNumber,
    isValidUserValue,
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
    mergePointsByProximity,
    normalizeHueDegrees,
    normalizeOklchChroma,
    normalizeOklchLightness,
    objectIsEmpty,
    observeClassPresenceIn,
    opacity,
    palette,
    parens,
    parseCssAlpha,
    placeHTMLElementAtSVGCoordinates,
    placeXYTag,
    rotateMatrix,
    sanitizeArray,
    setGradientOffset,
    setOpacity,
    setOpacityIfWithinBBox,
    shiftHue,
    sleep,
    slugify,
    srgbEncodeFromLinear,
    sumByAttribute,
    sumSeries,
    svgToClientCoords,
    themePalettes,
    translateSize,
    treeShake,
    triggerEvent,
    triggerResize,
    wrapText,
};
export default lib;
