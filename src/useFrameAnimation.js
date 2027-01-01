import { nextTick, onBeforeUnmount, ref } from 'vue';

/**
 * Reads the reduced-motion preference when called. Safe where matchMedia is missing.
 *
 * @returns {boolean}
 */
export function prefersReducedMotion() {
    return Boolean(
        window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches,
    );
}

/**
 * Runs one eased animation at a time, frame by frame, for geometry that CSS
 * cannot interpolate. Call during setup; it stops when the component unmounts.
 *
 * @param {object} options
 * @param {() => boolean} options.isEnabled - Checked before each animation, along with prefers-reduced-motion.
 * @param {() => void} options.onStop - Runs when an animation ends or is stopped: restore the static state here.
 * @param {number} [options.duration=400] - Milliseconds.
 * @returns {object} canAnimate, start(draw) which draws the first frame immediately, stop,
 * settled(callback) which wraps an export so that it never captures a running animation,
 * and the isSettling ref, true while CSS transitions must be off to jump to the final state.
 */
export function useFrameAnimation({ isEnabled, onStop, duration = 400 }) {
    let frame = null;
    const isSettling = ref(false);

    function stop() {
        if (frame !== null) cancelAnimationFrame(frame);
        frame = null;
        onStop();
    }

    function canAnimate() {
        return isEnabled() && !prefersReducedMotion();
    }

    function start(draw) {
        if (frame !== null) cancelAnimationFrame(frame);
        let startTime = null;

        function onFrame(time) {
            startTime ??= time;
            const progress = (time - startTime) / duration;
            if (progress >= 1) {
                stop();
                return;
            }
            draw(1 - (1 - progress) ** 3);
            frame = requestAnimationFrame(onFrame);
        }

        draw(0);
        frame = requestAnimationFrame(onFrame);
    }

    async function settle() {
        // A change made just before may not have started its animation yet
        await nextTick();
        if (frame === null) return;
        isSettling.value = true;
        stop();
        await nextTick();
        // Apply the final styles before CSS transitions are allowed again
        void document.body.offsetWidth;
        isSettling.value = false;
    }

    function settled(callback) {
        return async (...args) => {
            await settle();
            return callback(...args);
        };
    }

    onBeforeUnmount(stop);

    return { canAnimate, start, stop, settled, isSettling };
}

/**
 * Wraps a chart export, so that it never captures a running animation.
 * For charts that drive their own animations.
 *
 * @param {() => void} finish - Moves running animations to their final state.
 * @param {Function} callback - The export.
 * @returns {Function} Async function with the arguments and result of the callback.
 */
export function afterSettling(finish, callback) {
    return async (...args) => {
        // A change made just before may not have started its animation yet
        await nextTick();
        finish();
        await nextTick();
        return callback(...args);
    };
}
