'use client';

import { useState } from 'react';

export default function StandaloneGame({ title, src }: { title: string; src: string }) {
  const [ready, setReady] = useState(false);
  return (
    <main style={{ position: 'fixed', inset: 0, background: '#10131b', color: '#fff' }}>
      {!ready && (
        <div role="status" style={{ display: 'grid', placeContent: 'center', height: '100%' }}>
          正在载入《{title}》…
        </div>
      )}
      <iframe
        title={title}
        src={src}
        allowFullScreen
        allow="autoplay; clipboard-write; web-share"
        onLoad={event => {
          setReady(true);
          event.currentTarget.focus();
        }}
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 0 }}
      />
    </main>
  );
}
