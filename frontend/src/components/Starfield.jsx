import { useEffect, useMemo, useState } from 'react';

const STAR_COUNT = 85;

const Starfield = () => {
  const stars = useMemo(() => {
    return Array.from({ length: STAR_COUNT }, (_, index) => ({
      id: index,
      left: `${Math.random() * 100}%`,
      top: `${Math.random() * 100}%`,
      size: `${Math.random() * 2.4 + 1}px`,
      opacity: Math.random() * 0.55 + 0.35,
      delay: `${Math.random() * 3.5}s`,
      duration: `${Math.random() * 2.8 + 2.2}s`,
      speed: Math.random() * 18 + 6
    }));
  }, []);

  const [cursor, setCursor] = useState({ x: 0, y: 0 });

  useEffect(() => {
    let frame = null;

    const handlePointerMove = (event) => {
      if (frame) cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const x = (event.clientX / window.innerWidth - 0.5) * 2;
        const y = (event.clientY / window.innerHeight - 0.5) * 2;
        setCursor({ x, y });
      });
    };

    window.addEventListener('pointermove', handlePointerMove);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div className="starfield" aria-hidden="true">
      <div
        className="starfield-glow"
        style={{
          transform: `translate(${cursor.x * 18}px, ${cursor.y * 18}px)`
        }}
      />
      {stars.map((star) => (
        <span
          key={star.id}
          className="star"
          style={{
            left: star.left,
            top: star.top,
            width: star.size,
            height: star.size,
            opacity: star.opacity,
            animationDelay: star.delay,
            animationDuration: star.duration,
            transform: `translate(${cursor.x * star.speed}px, ${cursor.y * star.speed}px)`
          }}
        />
      ))}
    </div>
  );
};

export default Starfield;
