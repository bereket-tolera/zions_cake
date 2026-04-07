import { useEffect, useRef } from 'react';

export function useScrollReveal(options = {}) {
    const ref = useRef(null);

    useEffect(() => {
        const el = ref.current;
        if (!el) return;

        // If the element itself has reveal class, animate it
        // Also animate any .reveal children inside it
        const targets = [
            ...(el.classList.contains('reveal') ? [el] : []),
            ...Array.from(el.querySelectorAll('.reveal')),
        ];

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    // Stagger children slightly
                    targets.forEach((t, i) => {
                        setTimeout(() => t.classList.add('revealed'), i * 80);
                    });
                    observer.unobserve(el);
                }
            },
            { threshold: 0.1, ...options }
        );

        observer.observe(el);
        return () => observer.disconnect();
    }, []);

    return ref;
}
