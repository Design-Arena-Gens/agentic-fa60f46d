"use client";

import dynamic from 'next/dynamic';
import { Suspense } from 'react';

const Whiteboard = dynamic(() => import('../components/Whiteboard'), { ssr: false });

export default function Page() {
  return (
    <main className="min-h-screen flex flex-col">
      <Suspense fallback={<div className="p-4">Loading…</div>}>
        <Whiteboard />
      </Suspense>
    </main>
  );
}
