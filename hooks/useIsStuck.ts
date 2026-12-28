import { useEffect, useRef, useState } from 'react';

/** Tells when a sticky block has reached its place. Put the ref on an empty element right above the block. */
export function useIsStuck(top: number) {
  const ref = useRef<HTMLDivElement>(null);
  const [isStuck, setIsStuck] = useState(false);

  useEffect(() => {
    if (!ref.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => setIsStuck(!entry.isIntersecting && entry.boundingClientRect.top < top),
      { rootMargin: `-${top}px 0px 0px 0px` },
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [top]);

  return { ref, isStuck };
}
