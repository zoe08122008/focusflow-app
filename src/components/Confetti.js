import React, { useEffect, useRef } from 'react';

const COLORS = [
  '#f44336', '#e91e63', '#9c27b0', '#673ab7',
  '#3f51b5', '#2196f3', '#00bcd4', '#4caf50',
  '#8bc34a', '#ffeb3b', '#ff9800', '#ff5722',
];

/**
 * Canvas-based confetti celebration
 * @param {boolean} active - whether confetti is running
 * @param {function} onDone - called after animation completes
 * @param {number} duration - ms to run confetti
 */
export default function Confetti({ active = false, onDone, duration = 2500 }) {
  const canvasRef = useRef(null);
  const animRef   = useRef(null);
  const pieces    = useRef([]);

  useEffect(() => {
    if (!active) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    canvas.width  = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;

    // Spawn confetti pieces
    pieces.current = Array.from({ length: 120 }, () => ({
      x:     Math.random() * canvas.width,
      y:     Math.random() * -200,
      w:     Math.random() * 10 + 5,
      h:     Math.random() * 6 + 3,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      rot:   Math.random() * 360,
      vx:    (Math.random() - 0.5) * 3,
      vy:    Math.random() * 4 + 2,
      vrot:  (Math.random() - 0.5) * 8,
    }));

    const startTime = Date.now();

    const draw = () => {
      const elapsed = Date.now() - startTime;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Fade out near the end
      const opacity = elapsed > duration - 600
        ? Math.max(0, 1 - (elapsed - (duration - 600)) / 600)
        : 1;

      pieces.current.forEach(p => {
        ctx.save();
        ctx.globalAlpha = opacity;
        ctx.translate(p.x + p.w / 2, p.y + p.h / 2);
        ctx.rotate((p.rot * Math.PI) / 180);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();

        p.x   += p.vx;
        p.y   += p.vy;
        p.rot += p.vrot;
        p.vy  += 0.08; // gravity
      });

      if (elapsed < duration) {
        animRef.current = requestAnimationFrame(draw);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        if (onDone) onDone();
      }
    };

    animRef.current = requestAnimationFrame(draw);
    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, [active, duration, onDone]);

  if (!active) return null;

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 9999,
      }}
    />
  );
}
