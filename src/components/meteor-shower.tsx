"use client";

import { useEffect, useMemo, useState } from 'react';

// Decorative background of falling meteors. To avoid hydration
// mismatches we render nothing on the server and only generate
// random positions once after the component mounts in the browser.
const MeteorShower = () => {
  const [mounted, setMounted] = useState(false);

  // Flag when we're on the client
  useEffect(() => setMounted(true), []);

  const count = 20;
  // Generate the meteor style data once (stable for this session)
  const meteorStyles = useMemo(() => {
    if (!mounted) return [];
    return Array.from({ length: count }).map((_, i) => {
      const slice = 100 / count;
      const left = slice * i + Math.random() * (slice * 0.4);
      const delay = Math.random() * 6;
      const duration = 3 + Math.random() * 3;
      return {
        left: `${left}%`,
        animationDelay: `${delay}s`,
        animationDuration: `${duration}s`,
      } as const;
    });
  }, [mounted]);

  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden z-0">
      {meteorStyles.map((style, i) => (
        <span key={i} className="meteor" style={style} />
      ))}
    </div>
  );
};

export default MeteorShower; 