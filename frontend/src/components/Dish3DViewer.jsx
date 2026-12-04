import React, { useRef, useEffect } from 'react';

/**
 * 3D Holographic Dish Model for Recipe Modal
 * Shows an interactive 3D wireframe gourmet dish / cloche with dynamic food ingredients orbiting.
 * Ultra-smooth 60fps native canvas rendering without heavy library overhead.
 */
export default function Dish3DViewer({ title = '', cuisine = '', dietary = '' }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animationFrameId;

    let width = (canvas.width = canvas.parentElement.clientWidth || 320);
    let height = (canvas.height = canvas.parentElement.clientHeight || 200);

    let targetRotX = 0.35;
    let targetRotY = 0;
    let rotX = 0.35;
    let rotY = 0;

    const handleResize = () => {
      if (!canvas || !canvas.parentElement) return;
      width = canvas.width = canvas.parentElement.clientWidth;
      height = canvas.height = canvas.parentElement.clientHeight;
    };
    window.addEventListener('resize', handleResize);

    const handleMouseMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      const x = (e.clientX - rect.left) / width - 0.5;
      const y = (e.clientY - rect.top) / height - 0.5;
      targetRotY = x * 2.2;
      targetRotX = 0.35 - y * 1.5;
    };
    canvas.addEventListener('mousemove', handleMouseMove);

    // Generate 3D Platter / Dish & Dome Geometry
    const rings = [];
    const dishRadius = 55;

    // Platter base
    const baseRings = [
      { r: dishRadius + 18, y: 15, isBase: true },
      { r: dishRadius + 12, y: 8, isBase: true },
      { r: dishRadius + 4, y: 0, isRim: true },
      { r: dishRadius - 6, y: -4, isInner: true },
      { r: dishRadius - 16, y: -8, isCenter: true }
    ];

    baseRings.forEach(({ r, y, isBase, isRim, isInner, isCenter }) => {
      const pts = [];
      const segments = 28;
      for (let j = 0; j < segments; j++) {
        const theta = (j / segments) * Math.PI * 2;
        pts.push({
          x: r * Math.cos(theta),
          y,
          z: r * Math.sin(theta)
        });
      }
      rings.push({ points: pts, isBase, isRim, isInner, isCenter });
    });

    // 3D Orbiting Ingredient spheres (e.g. Tomatoes, Spices, Herbs)
    const orbitingIngredients = [
      { angle: 0, dist: 70, y: -10, color: 'rgba(239, 68, 68, 0.85)', size: 5, label: 'Spices' },
      { angle: (Math.PI * 2) / 3, dist: 65, y: -22, color: 'rgba(245, 158, 11, 0.85)', size: 4.5, label: 'Garnish' },
      { angle: (Math.PI * 4) / 3, dist: 72, y: -16, color: 'rgba(16, 185, 129, 0.85)', size: 4, label: 'Herbs' },
    ];

    // Floating Flavor Particles (Golden shimmer)
    const particles = Array.from({ length: 20 }, () => ({
      x: (Math.random() - 0.5) * 80,
      y: Math.random() * -45 - 5,
      z: (Math.random() - 0.5) * 80,
      vy: Math.random() * 0.5 + 0.2,
      size: Math.random() * 2 + 1,
      alpha: Math.random() * 0.7 + 0.3
    }));

    let autoSpin = 0;

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      autoSpin += 0.016;
      rotX += (targetRotX - rotX) * 0.08;
      rotY += (targetRotY + autoSpin - rotY) * 0.08;

      const cosX = Math.cos(rotX);
      const sinX = Math.sin(rotX);
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);

      const cx = width / 2;
      const cy = height / 2 + 10;
      const fov = 300;

      // Pedestal ambient glow
      const grad = ctx.createRadialGradient(cx, cy + 18, 5, cx, cy + 18, 90);
      grad.addColorStop(0, 'rgba(249, 115, 22, 0.35)');
      grad.addColorStop(0.6, 'rgba(245, 158, 11, 0.12)');
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(cx, cy + 22, 90, 26, 0, 0, Math.PI * 2);
      ctx.fill();

      const project = (p) => {
        // Rotate Y
        const x1 = p.x * cosY + p.z * sinY;
        const z1 = -p.x * sinY + p.z * cosY;
        // Rotate X
        const y2 = p.y * cosX - z1 * sinX;
        const z2 = p.y * sinX + z1 * cosX + 230;

        const scale = fov / z2;
        return {
          x: cx + x1 * scale,
          y: cy + y2 * scale,
          z: z2,
          scale
        };
      };

      // Draw 3D Dish concentric rings
      rings.forEach((ring) => {
        const projected = ring.points.map(project);
        ctx.beginPath();
        projected.forEach((p, i) => {
          if (i === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        });
        ctx.closePath();

        const avgZ = projected.reduce((a, b) => a + b.z, 0) / projected.length;
        const alpha = Math.max(0.15, Math.min(0.9, (320 - avgZ) / 120));

        if (ring.isBase) {
          ctx.strokeStyle = `rgba(245, 158, 11, ${alpha * 0.7})`;
          ctx.lineWidth = 1.4;
        } else if (ring.isRim) {
          ctx.strokeStyle = `rgba(255, 255, 255, ${alpha * 0.9})`;
          ctx.lineWidth = 2.2;
        } else {
          ctx.strokeStyle = `rgba(249, 115, 22, ${alpha * 0.8})`;
          ctx.lineWidth = 1.2;
        }
        ctx.stroke();
      });

      // Draw Orbiting 3D Flavor spheres
      orbitingIngredients.forEach((item) => {
        const curAngle = item.angle + autoSpin * 1.5;
        const pt = {
          x: item.dist * Math.cos(curAngle),
          y: item.y + Math.sin(autoSpin * 3 + item.angle) * 4,
          z: item.dist * Math.sin(curAngle)
        };
        const proj = project(pt);

        // Glow
        const pGrad = ctx.createRadialGradient(proj.x, proj.y, 1, proj.x, proj.y, item.size * 2.5);
        pGrad.addColorStop(0, item.color);
        pGrad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = pGrad;
        ctx.beginPath();
        ctx.arc(proj.x, proj.y, item.size * 2.5, 0, Math.PI * 2);
        ctx.fill();

        // Core
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(proj.x, proj.y, item.size * 0.7, 0, Math.PI * 2);
        ctx.fill();
      });

      // Shimmer Particles
      particles.forEach((p) => {
        p.y -= p.vy;
        if (p.y < -55) {
          p.y = 5;
          p.x = (Math.random() - 0.5) * 60;
          p.z = (Math.random() - 0.5) * 60;
        }
        const proj = project(p);
        ctx.fillStyle = `rgba(251, 191, 36, ${p.alpha})`;
        ctx.beginPath();
        ctx.arc(proj.x, proj.y, p.size * 1.2, 0, Math.PI * 2);
        ctx.fill();
      });

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
      canvas.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  return (
    <div className="relative w-full h-[180px] xs:h-[210px] sm:h-[240px] flex items-center justify-center select-none bg-gradient-to-b from-[#041A26]/90 to-[#041A26]/95 rounded-2xl border border-white/10 overflow-hidden shadow-inner group">
      <canvas
        ref={canvasRef}
        className="w-full h-full cursor-grab active:cursor-grabbing"
      />
      
      {/* 3D Model Badge */}
      <div className="absolute top-2.5 left-3 px-2.5 py-1 rounded-xl bg-black/60 border border-orange-500/40 backdrop-blur-md text-[10px] font-mono text-orange-300 flex items-center gap-1.5 shadow-sm">
        <span className="w-1.5 h-1.5 rounded-full bg-orange-400 animate-pulse" />
        <span>3D Culinary Geometry</span>
      </div>

      <div className="absolute bottom-2.5 right-3 px-2 py-0.5 rounded-lg bg-black/60 border border-white/10 backdrop-blur-md text-[9px] font-mono text-slate-400">
        Move to rotate 3D platter
      </div>
    </div>
  );
}

