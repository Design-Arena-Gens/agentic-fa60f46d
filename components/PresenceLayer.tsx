"use client";

import { useEffect, useRef } from 'react';
import type { Awareness } from 'y-protocols/awareness';

interface PresenceLayerProps {
  awareness: Awareness | null;
  boardRect: DOMRect | null;
}

export function PresenceLayer({ awareness, boardRect }: PresenceLayerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!awareness || !containerRef.current) return;
    const container = containerRef.current;

    function render() {
      if (!awareness || !boardRect) return;
      const states = Array.from(awareness.getStates().entries());
      const html = states
        .map(([clientId, state]) => {
          const s = (state as any)?.cursor as { x: number; y: number; name?: string; color?: string } | undefined;
          if (!s) return '';
          const x = s.x - boardRect.left;
          const y = s.y - boardRect.top;
          const color = s.color ?? '#3B82F6';
          const name = s.name ?? `User ${clientId}`;
          return `<div role="img" aria-label="${name} cursor" style="position:absolute; left:${x}px; top:${y}px; transform: translate(-50%, -50%); pointer-events:none;">
            <div style="width:10px; height:10px; background:${color}; border-radius:9999px; box-shadow:0 0 0 2px white;"></div>
            <div style="margin-top:2px; padding:2px 6px; font-size:12px; background:white; border:1px solid #E5E7EB; border-radius:6px; color:#111827;">${name}</div>
          </div>`;
        })
        .join('');
      container.innerHTML = html;
    }

    render();
    const onChange = () => render();
    awareness.on('change', onChange);
    return () => awareness.off('change', onChange);
  }, [awareness, boardRect]);

  return <div ref={containerRef} className="pointer-events-none absolute inset-0" aria-hidden="true" />;
}
