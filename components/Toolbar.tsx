"use client";

import { useEffect } from 'react';
import classNames from 'classnames';

export type Tool =
  | 'select'
  | 'pen'
  | 'marker'
  | 'eraser'
  | 'rectangle'
  | 'ellipse'
  | 'line'
  | 'text'
  | 'image'
  | 'sticky';

export interface ToolbarProps {
  activeTool: Tool;
  setActiveTool: (t: Tool) => void;
  strokeColor: string;
  setStrokeColor: (c: string) => void;
  strokeWidth: number;
  setStrokeWidth: (w: number) => void;
  onUndo: () => void;
  onRedo: () => void;
  onExportPNG: () => void;
  onExportPDF: () => void;
  onSave: () => void;
  onLoad: () => void;
  onInsertImage?: () => void;
  onSaveVersion?: () => void;
  onShowHistory?: () => void;
}

const tools: { id: Tool; label: string; shortcut?: string }[] = [
  { id: 'select', label: 'Select', shortcut: 'V' },
  { id: 'pen', label: 'Pen', shortcut: 'P' },
  { id: 'marker', label: 'Marker', shortcut: 'M' },
  { id: 'eraser', label: 'Eraser', shortcut: 'E' },
  { id: 'rectangle', label: 'Rect', shortcut: 'R' },
  { id: 'ellipse', label: 'Ellipse' },
  { id: 'line', label: 'Line', shortcut: 'L' },
  { id: 'text', label: 'Text', shortcut: 'T' },
  { id: 'image', label: 'Image' },
  { id: 'sticky', label: 'Sticky' },
];

export function Toolbar(props: ToolbarProps) {
  const {
    activeTool,
    setActiveTool,
    strokeColor,
    setStrokeColor,
    strokeWidth,
    setStrokeWidth,
    onUndo,
    onRedo,
    onExportPNG,
    onExportPDF,
    onSave,
    onLoad,
  } = props;

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.target && (e.target as HTMLElement).tagName === 'INPUT') return;
      const key = e.key.toLowerCase();
      if (key === 'z' && (e.ctrlKey || e.metaKey)) { onUndo(); }
      if (key === 'y' && (e.ctrlKey || e.metaKey)) { onRedo(); }
      const mapping: Record<string, Tool> = { v: 'select', p: 'pen', m: 'marker', e: 'eraser', r: 'rectangle', l: 'line', t: 'text' };
      if (mapping[key]) setActiveTool(mapping[key]);
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onUndo, onRedo, setActiveTool]);

  return (
    <div className="sticky top-0 z-20 bg-surface border-b border-border shadow-soft">
      <div className="mx-auto max-w-7xl px-3 sm:px-4">
        <div className="flex items-center gap-2 py-2 overflow-x-auto" role="toolbar" aria-label="Whiteboard tools">
          {tools.map((t) => (
            <button
              key={t.id}
              className={classNames(
                'px-3 py-1.5 rounded-md text-sm border',
                activeTool === t.id ? 'bg-accent text-white border-accent' : 'bg-surface text-textSecondary border-border hover:bg-gray-50'
              )}
              onClick={() => setActiveTool(t.id)}
              aria-pressed={activeTool === t.id}
            >
              {t.label}{t.shortcut ? ` (${t.shortcut})` : ''}
            </button>
          ))}

          <div className="w-px h-6 bg-border mx-1" aria-hidden="true" />

          <label className="text-sm text-textSecondary">Color
            <input
              aria-label="Stroke color"
              className="ml-2 align-middle"
              type="color"
              value={strokeColor}
              onChange={(e) => setStrokeColor(e.target.value)}
            />
          </label>

          <label className="text-sm text-textSecondary ml-3">Width
            <input
              aria-label="Stroke width"
              className="ml-2 align-middle"
              type="range"
              min={1}
              max={32}
              value={strokeWidth}
              onChange={(e) => setStrokeWidth(parseInt(e.target.value))}
            />
          </label>

          <div className="w-px h-6 bg-border mx-1" aria-hidden="true" />

          <button className="px-3 py-1.5 rounded-md text-sm border bg-surface text-textSecondary border-border hover:bg-gray-50" onClick={onUndo}>Undo</button>
          <button className="px-3 py-1.5 rounded-md text-sm border bg-surface text-textSecondary border-border hover:bg-gray-50" onClick={onRedo}>Redo</button>

          <div className="w-px h-6 bg-border mx-1" aria-hidden="true" />

          <button className="px-3 py-1.5 rounded-md text-sm border bg-surface text-textSecondary border-border hover:bg-gray-50" onClick={onSave}>Save</button>
          <button className="px-3 py-1.5 rounded-md text-sm border bg-surface text-textSecondary border-border hover:bg-gray-50" onClick={onLoad}>Load</button>
          <button className="px-3 py-1.5 rounded-md text-sm border bg-surface text-textSecondary border-border hover:bg-gray-50" onClick={props.onInsertImage}>Insert Image</button>

          <div className="w-px h-6 bg-border mx-1" aria-hidden="true" />

          <button className="px-3 py-1.5 rounded-md text-sm border bg-surface text-textSecondary border-border hover:bg-gray-50" onClick={onExportPNG}>Export PNG</button>
          <button className="px-3 py-1.5 rounded-md text-sm border bg-surface text-textSecondary border-border hover:bg-gray-50" onClick={onExportPDF}>Export PDF</button>
          <button className="px-3 py-1.5 rounded-md text-sm border bg-surface text-textSecondary border-border hover:bg-gray-50" onClick={props.onSaveVersion}>Save Version</button>
          <button className="px-3 py-1.5 rounded-md text-sm border bg-surface text-textSecondary border-border hover:bg-gray-50" onClick={props.onShowHistory}>History</button>
        </div>
      </div>
    </div>
  );
}
