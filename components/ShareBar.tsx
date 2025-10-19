"use client";

import { useMemo } from 'react';

export function ShareBar() {
  const shareUrl = useMemo(() => {
    const url = new URL(window.location.href);
    const params = url.searchParams;
    if (!params.get('room')) params.set('room', 'default-room');
    return url.toString();
  }, []);

  function copy(text: string) {
    navigator.clipboard.writeText(text);
  }

  function newRoom() {
    const id = Math.random().toString(36).slice(2, 8);
    const url = new URL(window.location.href);
    url.searchParams.set('room', id);
    window.location.href = url.toString();
  }

  return (
    <div className="bg-surface border-b border-border">
      <div className="mx-auto max-w-7xl px-3 sm:px-4 py-2 flex flex-wrap items-center gap-2">
        <span className="text-sm text-textSecondary">Share</span>
        <button className="px-3 py-1.5 rounded-md text-sm border bg-surface text-textSecondary border-border hover:bg-gray-50" onClick={() => copy(shareUrl)}>Copy link</button>
        <button className="px-3 py-1.5 rounded-md text-sm border bg-surface text-textSecondary border-border hover:bg-gray-50" onClick={newRoom}>New room</button>
      </div>
    </div>
  );
}
