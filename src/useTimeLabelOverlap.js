import { shallowRef } from 'vue';
import { distributeTimeLabels } from './timeLabelOverlap';

const fontsVersion = shallowRef(0);
let isWatchingFonts = false;
let context;

function watchFonts() {
    if (isWatchingFonts) return;
    isWatchingFonts = true;
    // Labels measured with a fallback font must be measured again.
    document.fonts?.ready?.then(() => {
        fontsVersion.value += 1;
    });
}

function createTextMeasurer({ element, fontSize, bold }) {
    const estimate = (text) => text.length * fontSize * 0.58;
    if (typeof document === 'undefined') return estimate;

    watchFonts();
    void fontsVersion.value;

    if (context === undefined) {
        context = document.createElement('canvas').getContext('2d') ?? null;
    }
    if (!context) return estimate;

    const family =
        getComputedStyle(element || document.body).fontFamily || 'sans-serif';
    const font = `${bold ? 'bold' : 'normal'} ${fontSize}px ${family}`;

    return (text) => {
        context.font = font;
        const width = context.measureText?.(text)?.width;
        return Number.isFinite(width) ? width : estimate(text);
    };
}

/**
 * Applies the `avoidOverlap` option of a time labels config.
 * The angle set by `autoRotate` is ignored, since there is no overlap to fix.
 */
export function avoidTimeLabelOverlap({
    cfg,
    labels,
    texts,
    getPosition,
    fontSize,
    bold = false,
    element = null,
    isVertical = false,
}) {
    const isAutoRotated =
        cfg.autoRotate?.enable && cfg.rotation === cfg.autoRotate.angle;

    return distributeTimeLabels({
        labels,
        texts,
        getPosition,
        measureText: createTextMeasurer({ element, fontSize, bold }),
        fontSize,
        rotation: isAutoRotated ? 0 : cfg.rotation,
        minGap: cfg.avoidOverlap.minGap,
        keepEnds: !!cfg.showFirstAndLast,
        isVertical,
    });
}
