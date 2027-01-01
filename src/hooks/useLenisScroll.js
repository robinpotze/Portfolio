import { LENIS } from '@config/animation.config';
import Lenis from 'lenis';
import { useEffect, useRef } from 'react';

/** Smooth window scrolling while the calling page is mounted. Returns a ref to the Lenis instance. */
export default function useLenisScroll() {
    const lenisRef = useRef(null);

    useEffect(() => {
        const lenis = new Lenis({ lerp: LENIS.LERP, duration: LENIS.DURATION, smoothWheel: true, touchMultiplier: 2 });
        lenisRef.current = lenis;
        let rafId = requestAnimationFrame(function raf(time) {
            lenis.raf(time);
            rafId = requestAnimationFrame(raf);
        });
        return () => {
            cancelAnimationFrame(rafId);
            lenis.destroy();
            lenisRef.current = null;
        };
    }, []);

    return lenisRef;
}
