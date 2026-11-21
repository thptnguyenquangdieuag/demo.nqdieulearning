import React, { useEffect, useRef, useState } from 'react';
import { ResponsiveContainer } from 'recharts';

interface SafeChartContainerProps {
  children: React.ReactElement;
  className?: string;
  minHeight?: number;
}

/**
 * Wraps Recharts ResponsiveContainer and measures the container with ResizeObserver
 * before mounting the chart with explicit positive pixel dimensions.
 * Prevents Recharts "width(0) and height(0) of chart should be greater than 0" warnings
 * when containers mount hidden, inside flex/grid items, or before layout settles.
 */
export const SafeChartContainer: React.FC<SafeChartContainerProps> = ({
  children,
  className = 'w-full h-full',
  minHeight = 0,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [size, setSize] = useState<{ width: number; height: number }>({
    width: 0,
    height: 0,
  });

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateSize = (w: number, h: number) => {
      const nextW = Math.max(0, Math.floor(w));
      const nextH = Math.max(0, Math.floor(h));
      setSize((prev) =>
        prev.width === nextW && prev.height === nextH
          ? prev
          : { width: nextW, height: nextH }
      );
    };

    const rect = el.getBoundingClientRect();
    updateSize(rect.width, rect.height);

    if (typeof ResizeObserver === 'undefined') {
      const onResize = () => {
        if (!containerRef.current) return;
        const r = containerRef.current.getBoundingClientRect();
        updateSize(r.width, r.height);
      };
      window.addEventListener('resize', onResize);
      return () => window.removeEventListener('resize', onResize);
    }

    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      updateSize(entry.contentRect.width, entry.contentRect.height);
    });
    observer.observe(el);

    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={containerRef}
      className={`min-w-0 ${className}`}
      style={minHeight > 0 ? { minHeight } : undefined}
    >
      {size.width > 0 && size.height > 0 ? (
        <ResponsiveContainer width={size.width} height={size.height}>
          {children}
        </ResponsiveContainer>
      ) : null}
    </div>
  );
};
