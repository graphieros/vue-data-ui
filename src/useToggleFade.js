import { nextTick, onBeforeUnmount, watch } from 'vue';
import { prefersReducedMotion } from './useFrameAnimation';

/**
 * Fades items out when they get hidden from the legend, and in when they are shown
 * again, while CSS transitions move the others.
 *
 * Items are the elements of the svg with a data-vdui-item attribute holding their id.
 * A hidden item leaves the DOM at once: a copy fades out in its place, out of reach of
 * the pointer and assistive technologies. Call during setup.
 *
 * @param {object} options
 * @param {import('vue').Ref<SVGElement | null>} options.svgRef
 * @param {import('vue').Ref<string[]>} options.hiddenIds
 * @param {() => boolean} options.isEnabled - Checked on each toggle, along with prefers-reduced-motion.
 * @param {number} [options.duration=200] - Milliseconds.
 * @returns {{ settle: () => void }} settle moves the svg to its final state: it ends
 * the running fades and CSS transitions. Use it before an export.
 */
export function useToggleFade({
    svgRef,
    hiddenIds,
    isEnabled,
    duration = 200,
}) {
    // Each entry ends a fade
    const running = new Set();
    let version = 0;

    function clear() {
        // Also drops the fades that are about to start
        version += 1;
        running.forEach((end) => end());
    }

    function fade(element, keyframes, onEnd) {
        const animation = element.animate(keyframes, {
            duration,
            easing: 'ease-in-out',
            fill: 'forwards',
        });
        function end() {
            running.delete(end);
            animation.cancel();
            onEnd?.();
        }
        animation.onfinish = end;
        running.add(end);
    }

    function getItems(ids) {
        return [...svgRef.value.querySelectorAll('[data-vdui-item]')].filter(
            (item) => ids.has(item.dataset.vduiItem),
        );
    }

    function createGhost(item) {
        const ghost = item.cloneNode(true);
        [ghost, ...ghost.querySelectorAll('*')].forEach((element) => {
            element.removeAttribute('id');
            element.removeAttribute('data-cy');
        });
        ghost.removeAttribute('data-vdui-item');
        ghost.setAttribute('aria-hidden', 'true');
        ghost.style.pointerEvents = 'none';
        return ghost;
    }

    watch(
        () => [...hiddenIds.value],
        async (ids, previousIds) => {
            clear();
            if (
                !svgRef.value?.animate ||
                !isEnabled() ||
                prefersReducedMotion()
            ) {
                return;
            }
            const hidden = new Set(
                ids.filter((id) => !previousIds.includes(id)),
            );
            const shown = new Set(
                previousIds.filter((id) => !ids.includes(id)),
            );
            const leaving = getItems(hidden);
            const ghosts = leaving.map((item) => {
                let next = item.nextSibling;
                while (leaving.includes(next)) next = next.nextSibling;
                return {
                    ghost: createGhost(item),
                    parent: item.parentNode,
                    next,
                };
            });

            const current = version;
            await nextTick();
            if (current !== version || !svgRef.value) return;

            ghosts.forEach(({ ghost, parent, next }) => {
                if (!parent.isConnected) return;
                parent.insertBefore(
                    ghost,
                    next?.parentNode === parent ? next : null,
                );
                const opacity = getComputedStyle(ghost).opacity;
                fade(ghost, [{ opacity }, { opacity: 0 }], () =>
                    ghost.remove(),
                );
            });
            getItems(shown).forEach((item) => {
                const { opacity } = getComputedStyle(item);
                fade(item, [{ opacity: 0 }, { opacity }]);
            });
        },
    );

    onBeforeUnmount(clear);

    function settle() {
        clear();
        svgRef.value
            ?.getAnimations?.({ subtree: true })
            .filter((animation) => 'transitionProperty' in animation)
            .forEach((animation) => animation.finish());
    }

    return { settle };
}
