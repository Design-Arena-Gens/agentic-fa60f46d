"use client";

import { useEffect, useState } from 'react';
import type { Comment } from '../lib/yjs';

interface Props {
  getComments: () => Comment[];
  addComment: (c: Omit<Comment, 'id' | 'at'>) => void;
}

export function CommentsPanel({ getComments, addComment }: Props) {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<Comment[]>([]);
  const [text, setText] = useState('');

  useEffect(() => {
    setItems(getComments());
    const id = setInterval(() => setItems(getComments()), 1000);
    return () => clearInterval(id);
  }, [getComments]);

  function onAdd() {
    if (!text.trim()) return;
    addComment({ text, x: 20, y: 20, author: 'Me' });
    setText('');
  }

  return (
    <div className="absolute right-3 top-3 w-64 bg-surface border border-border rounded-lg shadow-soft">
      <button className="w-full text-left px-3 py-2 text-sm border-b border-border" onClick={() => setOpen(!open)} aria-expanded={open}>
        Comments ({items.length})
      </button>
      {open && (
        <div className="p-3 space-y-2 max-h-72 overflow-auto">
          <div className="space-y-2">
            {items.map((c) => (
              <div key={c.id} className="border border-border rounded p-2">
                <div className="text-xs text-textSecondary">{new Date(c.at).toLocaleString()} • {c.author}</div>
                <div className="text-sm">{c.text}</div>
              </div>
            ))}
          </div>
          <div className="flex gap-2">
            <input className="flex-1 border border-border rounded px-2 py-1 text-sm" placeholder="Add a comment" value={text} onChange={(e) => setText(e.target.value)} />
            <button className="px-3 py-1.5 rounded-md text-sm border bg-surface text-textSecondary border-border hover:bg-gray-50" onClick={onAdd}>Add</button>
          </div>
        </div>
      )}
    </div>
  );
}
