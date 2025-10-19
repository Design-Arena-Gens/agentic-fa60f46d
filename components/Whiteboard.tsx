"use client";

import { useEffect, useMemo, useRef, useState } from 'react';
import { Toolbar, type Tool } from './Toolbar';
import { PresenceLayer } from './PresenceLayer';
import { ShareBar } from './ShareBar';
import { createYDoc, type ShapeBase } from '../lib/yjs';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { CommentsPanel } from './CommentsPanel';

function useRoomId() {
  const [room, setRoom] = useState<string>('default-room');
  useEffect(() => {
    const url = new URL(window.location.href);
    const r = url.searchParams.get('room');
    if (r) setRoom(r);
  }, []);
  return room;
}

export default function Whiteboard() {
  const room = useRoomId();
  const y = useMemo(() => {
    const url = new URL(window.location.href);
    const pass = url.searchParams.get('pass') ?? undefined;
    return createYDoc(room, { passcode: pass });
  }, [room]);

  const containerRef = useRef<HTMLDivElement>(null);
  const boardRef = useRef<HTMLDivElement>(null);
  const [boardRect, setBoardRect] = useState<DOMRect | null>(null);

  const [activeTool, setActiveTool] = useState<Tool>('pen');
  const [strokeColor, setStrokeColor] = useState<string>('#111827');
  const [strokeWidth, setStrokeWidth] = useState<number>(3);

  const [shapes, setShapes] = useState<ShapeBase[]>([]);

  useEffect(() => {
    const update = () => setShapes(y.shapes.toArray());
    update();
    y.shapes.observe(update);
    return () => y.shapes.unobserve(update);
  }, [y]);

  useEffect(() => {
    function onResize() {
      if (boardRef.current) setBoardRect(boardRef.current.getBoundingClientRect());
    }
    onResize();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    function move(e: MouseEvent) {
      if (!y.awareness) return;
      y.awareness.setLocalStateField('cursor', {
        ...(y.awareness.getLocalState() as any)?.cursor,
        x: e.clientX,
        y: e.clientY,
      });
    }
    window.addEventListener('mousemove', move);
    return () => window.removeEventListener('mousemove', move);
  }, [y]);

  const drawing = useRef<{ id: string | null; points: { x: number; y: number }[] } | null>(null);

  function boardPointFromEvent(e: React.PointerEvent) {
    if (!boardRect) return { x: 0, y: 0 };
    return { x: e.clientX - boardRect.left, y: e.clientY - boardRect.top };
  }

  function onPointerDown(e: React.PointerEvent) {
    if (!boardRect) return;
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    const p = boardPointFromEvent(e);

    if (activeTool === 'pen' || activeTool === 'marker' || activeTool === 'eraser' || activeTool === 'line') {
      const id = y.addShape({
        type: activeTool === 'line' ? 'line' : 'path',
        x: 0, y: 0, w: 0, h: 0,
        color: activeTool === 'eraser' ? '#FFFFFF' : strokeColor,
        strokeWidth: activeTool === 'marker' ? Math.max(6, strokeWidth * 2) : strokeWidth,
        opacity: activeTool === 'marker' ? 0.3 : 1,
        points: [p],
      });
      drawing.current = { id, points: [p] };
    } else if (activeTool === 'rectangle' || activeTool === 'ellipse') {
      const id = y.addShape({ type: activeTool === 'rectangle' ? 'rect' : 'ellipse', x: p.x, y: p.y, w: 1, h: 1, color: strokeColor, strokeWidth });
      drawing.current = { id, points: [p] };
    } else if (activeTool === 'text') {
      const id = y.addShape({ type: 'text', x: p.x, y: p.y, w: 200, h: 40, color: strokeColor, text: 'Text' });
      drawing.current = null;
    } else if (activeTool === 'sticky') {
      const id = y.addShape({ type: 'sticky', x: p.x, y: p.y, w: 200, h: 200, color: '#FEF3C7', text: 'Sticky note' });
      drawing.current = null;
    }
  }

  function onPointerMove(e: React.PointerEvent) {
    if (!boardRect) return;
    if (!drawing.current) return;
    const p = boardPointFromEvent(e);
    const id = drawing.current.id!;
    const shape = y.shapes.toArray().find(s => s.id === id);
    if (!shape) return;

    if (shape.type === 'path' || shape.type === 'line') {
      const pts = [...(shape.points || []), p];
      y.updateShape(id, { points: pts });
    } else if (shape.type === 'rect' || shape.type === 'ellipse') {
      const start = drawing.current.points[0];
      const w = p.x - start.x;
      const h = p.y - start.y;
      const x = Math.min(start.x, p.x);
      const y0 = Math.min(start.y, p.y);
      y.updateShape(id, { x, y: y0, w: Math.abs(w), h: Math.abs(h) });
    }
  }

  function onPointerUp(e: React.PointerEvent) {
    drawing.current = null;
  }

  function onExportPNG() {
    if (!boardRef.current) return;
    html2canvas(boardRef.current, { backgroundColor: '#FFFFFF', logging: false }).then((canvas) => {
      const a = document.createElement('a');
      a.href = canvas.toDataURL('image/png');
      a.download = 'whiteboard.png';
      a.click();
    });
  }

  function onExportPDF() {
    if (!boardRef.current) return;
    html2canvas(boardRef.current, { backgroundColor: '#FFFFFF', logging: false }).then((canvas) => {
      const img = canvas.toDataURL('image/png');
      const pdf = new jsPDF({ orientation: 'landscape', unit: 'px', format: [canvas.width, canvas.height] });
      pdf.addImage(img, 'PNG', 0, 0, canvas.width, canvas.height);
      pdf.save('whiteboard.pdf');
    });
  }

  function onSave() {
    const data = JSON.stringify({ shapes: y.shapes.toArray() });
    const blob = new Blob([data], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'board.json';
    a.click();
  }

  function onLoad() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'application/json';
    input.onchange = () => {
      const file = input.files?.[0];
      if (!file) return;
      file.text().then((t) => {
        try {
          const parsed = JSON.parse(t);
          if (Array.isArray(parsed.shapes)) {
            y.clearAll();
            parsed.shapes.forEach((s: ShapeBase) => y.addShape(s));
          }
        } catch {}
      });
    };
    input.click();
  }

  function onInsertImage() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = () => {
      const file = input.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        const url = reader.result as string;
        y.addShape({ type: 'image', x: 40, y: 40, w: 320, h: 240, url });
      };
      reader.readAsDataURL(file);
    };
    input.click();
  }

  function onSaveVersion() {
    y.saveVersion();
  }

  function onShowHistory() {
    const list = y.listVersions();
    const label = list.map(v => `${new Date(v.t).toLocaleString()} - ${v.id}${v.label ? ' - ' + v.label : ''}`).join('\n');
    const id = prompt(`Available versions (newest last):\n${label}\n\nEnter version id to restore:`);
    if (id) y.restoreVersion(id.trim());
  }

  return (
    <div ref={containerRef} className="flex-1 flex flex-col">
      <ShareBar />
      <Toolbar
        activeTool={activeTool}
        setActiveTool={setActiveTool}
        strokeColor={strokeColor}
        setStrokeColor={setStrokeColor}
        strokeWidth={strokeWidth}
        setStrokeWidth={setStrokeWidth}
        onUndo={() => y.undoManager.undo()}
        onRedo={() => y.undoManager.redo()}
        onExportPNG={onExportPNG}
        onExportPDF={onExportPDF}
        onSave={onSave}
        onLoad={onLoad}
        onInsertImage={onInsertImage}
        onSaveVersion={onSaveVersion}
        onShowHistory={onShowHistory}
      />

      <div className="flex-1 overflow-hidden">
        <div className="mx-auto max-w-7xl p-3 sm:p-4 h-full">
          <div
            ref={boardRef}
            className="relative bg-surface border border-border rounded-lg shadow-soft h-[70vh] sm:h-[75vh] md:h-[78vh]"
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            role="application"
            aria-label="Collaborative whiteboard canvas"
          >
            <svg className="absolute inset-0 w-full h-full" aria-hidden="true">
              {shapes.map((s) => {
                if (s.type === 'path') {
                  const d = (s.points || []).map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
                  return <path key={s.id} d={d} stroke={s.color} strokeWidth={s.strokeWidth} fill="none" opacity={s.opacity ?? 1} strokeLinecap="round" strokeLinejoin="round" />;
                }
                if (s.type === 'line') {
                  const p0 = s.points?.[0];
                  const p1 = s.points?.[s.points!.length - 1];
                  if (!p0 || !p1) return null;
                  return <line key={s.id} x1={p0.x} y1={p0.y} x2={p1.x} y2={p1.y} stroke={s.color} strokeWidth={s.strokeWidth} opacity={s.opacity ?? 1} strokeLinecap="round" />;
                }
                if (s.type === 'rect') {
                  return <rect key={s.id} x={s.x} y={s.y} width={s.w} height={s.h} stroke={s.color} strokeWidth={s.strokeWidth} fill="none" />;
                }
                if (s.type === 'ellipse') {
                  return <ellipse key={s.id} cx={s.x + s.w/2} cy={s.y + s.h/2} rx={Math.abs(s.w/2)} ry={Math.abs(s.h/2)} stroke={s.color} strokeWidth={s.strokeWidth} fill="none" />;
                }
                if (s.type === 'text') {
                  return <text key={s.id} x={s.x} y={s.y} fontSize={16} fill={s.color}>{s.text}</text>;
                }
                if (s.type === 'sticky') {
                  return (
                    <g key={s.id}>
                      <rect x={s.x} y={s.y} width={s.w} height={s.h} rx={8} ry={8} fill={s.color || '#FEF3C7'} stroke="#EAB308" />
                      <text x={s.x + 8} y={s.y + 24} fontSize={14} fill="#111827">{s.text}</text>
                    </g>
                  );
                }
                if (s.type === 'image' && s.url) {
                  return <image key={s.id} href={s.url} x={s.x} y={s.y} width={s.w} height={s.h} />;
                }
                return null;
              })}
            </svg>

            <PresenceLayer awareness={y.awareness} boardRect={boardRect} />

            <CommentsPanel
              getComments={() => y.getComments()}
              addComment={(c) => y.addComment(c)}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
