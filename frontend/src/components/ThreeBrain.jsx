import React, { useEffect, useRef } from "react";

export default function ThreeBrain() {
  const canvasRef = useRef(null);
  const mouseRef = useRef({ x: 0, y: 0, targetX: 0, targetY: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    let animationFrameId;
    let width = canvas.width = canvas.offsetWidth;
    let height = canvas.height = canvas.offsetHeight;

    const isMobile = window.innerWidth < 768;
    const nodeCount = isMobile ? 50 : 120;
    const focalLength = 350;
    const centerX = width / 2;
    const centerY = height / 2;
    const radius = Math.min(width, height) * 0.35;

    // Generate 3D nodes clustered in brain-like lobes
    const nodes = [];
    const lobes = ["frontal", "occipital", "left-temp", "right-temp", "stem"];
    
    for (let i = 0; i < nodeCount; i++) {
      const lobe = lobes[i % lobes.length];
      let rx = 0, ry = 0, rz = 0;
      
      // Cluster mathematically to represent a brain layout
      if (lobe === "frontal") {
        rx = (Math.random() - 0.5) * radius * 0.7;
        ry = (Math.random() - 0.4) * radius * 0.6 + radius * 0.2;
        rz = (Math.random() - 0.1) * radius * 0.7 + radius * 0.3;
      } else if (lobe === "occipital") {
        rx = (Math.random() - 0.5) * radius * 0.6;
        ry = (Math.random() - 0.5) * radius * 0.6;
        rz = -(Math.random() * radius * 0.7) - radius * 0.2;
      } else if (lobe === "left-temp") {
        rx = -(Math.random() * radius * 0.6) - radius * 0.3;
        ry = (Math.random() - 0.5) * radius * 0.6;
        rz = (Math.random() - 0.5) * radius * 0.6;
      } else if (lobe === "right-temp") {
        rx = (Math.random() * radius * 0.6) + radius * 0.3;
        ry = (Math.random() - 0.5) * radius * 0.6;
        rz = (Math.random() - 0.5) * radius * 0.6;
      } else { // Brainstem
        rx = (Math.random() - 0.5) * radius * 0.25;
        ry = -(Math.random() * radius * 0.8) - radius * 0.2;
        rz = (Math.random() - 0.5) * radius * 0.25;
      }

      nodes.push({
        x: rx,
        y: ry,
        z: rz,
        lobe,
        pulseOffset: Math.random() * Math.PI * 2,
        connections: []
      });
    }

    // Connect nodes within clusters
    for (let i = 0; i < nodes.length; i++) {
      const limit = isMobile ? 2 : 4;
      let count = 0;
      for (let j = 0; j < nodes.length; j++) {
        if (i === j) continue;
        const dx = nodes[i].x - nodes[j].x;
        const dy = nodes[i].y - nodes[j].y;
        const dz = nodes[i].z - nodes[j].z;
        const dist = Math.sqrt(dx*dx + dy*dy + dz*dz);
        
        // Connect if close
        if (dist < radius * 0.5 && count < limit) {
          nodes[i].connections.push(j);
          count++;
        }
      }
    }

    const handleMouseMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      const clientX = e.clientX - rect.left - centerX;
      const clientY = e.clientY - rect.top - centerY;
      mouseRef.current.targetX = (clientX / centerX) * 0.3;
      mouseRef.current.targetY = (clientY / centerY) * 0.3;
    };
    window.addEventListener("mousemove", handleMouseMove);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = canvas.offsetWidth;
      height = canvas.height = canvas.offsetHeight;
    };
    window.addEventListener("resize", handleResize);

    let angleY = 0.005;
    let angleX = 0.002;
    let pulseTime = 0;

    const render = () => {
      ctx.clearRect(0, 0, width, height);
      pulseTime += 0.05;

      mouseRef.current.x += (mouseRef.current.targetX - mouseRef.current.x) * 0.08;
      mouseRef.current.y += (mouseRef.current.targetY - mouseRef.current.y) * 0.08;

      const cosY = Math.cos(angleY + mouseRef.current.x);
      const sinY = Math.sin(angleY + mouseRef.current.x);
      const cosX = Math.cos(angleX + mouseRef.current.y);
      const sinX = Math.sin(angleX + mouseRef.current.y);

      // Rotate nodes
      const projectedNodes = nodes.map(node => {
        // Rotate Y
        let x1 = node.x * cosY - node.z * sinY;
        let z1 = node.z * cosY + node.x * sinY;
        
        // Rotate X
        let y2 = node.y * cosX - z1 * sinX;
        let z2 = z1 * cosX + node.y * sinX;

        // Save rotated
        node.x = x1;
        node.y = y2;
        node.z = z2;

        const scale = focalLength / (focalLength + z2);
        return {
          cx: centerX + x1 * scale,
          cy: centerY + y2 * scale,
          z: z2,
          scale: scale,
          pulseOffset: node.pulseOffset,
          connections: node.connections
        };
      });

      // Draw neural pathways with electric pulses
      projectedNodes.forEach(node => {
        node.connections.forEach(connIdx => {
          const target = projectedNodes[connIdx];
          
          // Draw standard connection line
          ctx.strokeStyle = "rgba(168, 85, 247, 0.04)";
          ctx.lineWidth = 0.5;
          ctx.beginPath();
          ctx.moveTo(node.cx, node.cy);
          ctx.lineTo(target.cx, target.cy);
          ctx.stroke();

          // Draw animated "firing impulse" dot sliding along the path
          const interp = (Math.sin(pulseTime + node.pulseOffset) + 1) / 2;
          const px = node.cx + (target.cx - node.cx) * interp;
          const py = node.cy + (target.cy - node.cy) * interp;

          const depthAlpha = Math.max(0.1, (radius - node.z) / (radius * 2));
          ctx.fillStyle = `rgba(6, 182, 212, ${depthAlpha * 0.75})`;
          ctx.beginPath();
          ctx.arc(px, py, Math.max(0.8, node.scale * 0.9), 0, Math.PI * 2);
          ctx.fill();
        });
      });

      // Draw brain stem nodes
      projectedNodes.forEach(p => {
        const alpha = Math.max(0.1, (radius - p.z) / (radius * 2));
        
        // Pulsing glow size
        const pulseSize = (Math.sin(pulseTime * 2 + p.pulseOffset) + 1) * 0.5;
        const size = Math.max(1, p.scale * (1.2 + pulseSize * 0.6));

        ctx.fillStyle = `rgba(168, 85, 247, ${alpha * 0.9})`;
        ctx.beginPath();
        ctx.arc(p.cx, p.cy, size, 0, Math.PI * 2);
        ctx.fill();
      });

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
