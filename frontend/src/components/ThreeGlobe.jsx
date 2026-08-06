import React, { useEffect, useRef } from "react";

export default function ThreeGlobe() {
  const canvasRef = useRef(null);
  const mouseRef = useRef({ x: 0, y: 0, targetX: 0, targetY: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    let animationFrameId;
    let width = canvas.width = canvas.offsetWidth;
    let height = canvas.height = canvas.offsetHeight;

    // Device performance check (halve particles on small screens)
    const isMobile = window.innerWidth < 768;
    const particleCount = isMobile ? 80 : 180;
    
    const radius = Math.min(width, height) * 0.35;
    const focalLength = 400;
    const centerX = width / 2;
    const centerY = height / 2;

    // Generate 3D spherical coordinate nodes
    const nodes = [];
    for (let i = 0; i < particleCount; i++) {
      const theta = Math.acos(Math.random() * 2 - 1);
      const phi = Math.random() * Math.PI * 2;
      
      nodes.push({
        x: radius * Math.sin(theta) * Math.cos(phi),
        y: radius * Math.sin(theta) * Math.sin(phi),
        z: radius * Math.cos(theta),
        baseX: radius * Math.sin(theta) * Math.cos(phi),
        baseY: radius * Math.sin(theta) * Math.sin(phi),
        baseZ: radius * Math.cos(theta),
      });
    }

    // Capture mouse movement for parallax tilt
    const handleMouseMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      const clientX = e.clientX - rect.left - centerX;
      const clientY = e.clientY - rect.top - centerY;
      mouseRef.current.targetX = (clientX / centerX) * 0.4;
      mouseRef.current.targetY = (clientY / centerY) * 0.4;
    };

    window.addEventListener("mousemove", handleMouseMove);

    // Dynamic resize handler
    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = canvas.offsetWidth;
      height = canvas.height = canvas.offsetHeight;
    };
    window.addEventListener("resize", handleResize);

    let angleY = 0.003;
    let angleX = 0.001;

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      // Dampened mouse interpolation
      mouseRef.current.x += (mouseRef.current.targetX - mouseRef.current.x) * 0.08;
      mouseRef.current.y += (mouseRef.current.targetY - mouseRef.current.y) * 0.08;

      const currentAngleY = angleY + mouseRef.current.x * 0.05;
      const currentAngleX = angleX + mouseRef.current.y * 0.05;

      const cosY = Math.cos(currentAngleY);
      const sinY = Math.sin(currentAngleY);
      const cosX = Math.cos(currentAngleX);
      const sinX = Math.sin(currentAngleX);

      // Rotate and project points
      const projectedNodes = nodes.map(node => {
        // Rotate Y
        let x1 = node.x * cosY - node.z * sinY;
        let z1 = node.z * cosY + node.x * sinY;
        
        // Rotate X
        let y2 = node.y * cosX - z1 * sinX;
        let z2 = z1 * cosX + node.y * sinX;

        // Update coordinates
        node.x = x1;
        node.y = y2;
        node.z = z2;

        // 3D Perspective Projection
        const scale = focalLength / (focalLength + z2);
        return {
          cx: centerX + x1 * scale,
          cy: centerY + y2 * scale,
          z: z2,
          scale: scale
        };
      });

      // Draw faint connections (wireframe mesh)
      ctx.strokeStyle = "rgba(168, 85, 247, 0.04)";
      ctx.lineWidth = 0.5;
      for (let i = 0; i < projectedNodes.length; i++) {
        for (let j = i + 1; j < projectedNodes.length; j++) {
          const dx = projectedNodes[i].cx - projectedNodes[j].cx;
          const dy = projectedNodes[i].cy - projectedNodes[j].cy;
          const dist = Math.sqrt(dx * dx + dy * dy);

          // Connect if particles are close and in front portion of globe
          if (dist < radius * 0.4 && projectedNodes[i].z < 50 && projectedNodes[j].z < 50) {
            ctx.beginPath();
            ctx.moveTo(projectedNodes[i].cx, projectedNodes[i].cy);
            ctx.lineTo(projectedNodes[j].cx, projectedNodes[j].cy);
            ctx.stroke();
          }
        }
      }

      // Draw nodes
      projectedNodes.forEach(p => {
        // Fade dots on the back side of the sphere
        const alpha = Math.max(0.1, (radius - p.z) / (radius * 2));
        
        // Choose glowing colors (cyan/purple mix based on coordinates)
        const isPurple = p.z > 0;
        ctx.fillStyle = isPurple 
          ? `rgba(168, 85, 247, ${alpha * 0.8})` 
          : `rgba(6, 182, 212, ${alpha * 0.8})`;

        ctx.beginPath();
        // Dot radius scales based on 3D depth
        ctx.arc(p.cx, p.cy, Math.max(1, p.scale * 1.5), 0, Math.PI * 2);
        ctx.fill();

        // Draw radial glow for selected highlights
        if (alpha > 0.45 && Math.random() > 0.985) {
          ctx.shadowBlur = 10;
          ctx.shadowColor = isPurple ? "#a855f7" : "#06b6d4";
          ctx.beginPath();
          ctx.arc(p.cx, p.cy, p.scale * 3, 0, Math.PI * 2);
          ctx.fillStyle = isPurple ? "rgba(168, 85, 247, 0.3)" : "rgba(6, 182, 212, 0.3)";
          ctx.fill();
          ctx.shadowBlur = 0; // reset
        }
      });

      // Draw atmospheric holographic outer glowing ring
      ctx.shadowBlur = 20;
      ctx.shadowColor = "rgba(168, 85, 247, 0.2)";
      ctx.strokeStyle = "rgba(168, 85, 247, 0.08)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius * 1.05, 0, Math.PI * 2);
      ctx.stroke();
      ctx.shadowBlur = 0; // reset

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  return (
    <div className="w-full h-full min-h-[300px] relative flex items-center justify-center overflow-hidden">
      <canvas ref={canvasRef} className="w-full h-full block absolute inset-0 cursor-grab" />
    </div>
  );
}
