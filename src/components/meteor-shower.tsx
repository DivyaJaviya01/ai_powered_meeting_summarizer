import React from 'react';

const MeteorShower = () => {
  const count = 20;
  const meteors = Array.from({ length: count });
  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden z-0">
      {meteors.map((_, i) => {
        const slice = 100 / count;
        const left = slice * i + Math.random() * (slice * 0.4); // small jitter within slice
        const delay = Math.random() * 6;
        const duration = 3 + Math.random() * 3;
        return (
          <span
            key={i}
            className="meteor"
            style={{
              left: `${left}%`,
              animationDelay: `${delay}s`,
              animationDuration: `${duration}s`,
            }}
          />
        );
      })}
    </div>
  );
};

export default MeteorShower; 