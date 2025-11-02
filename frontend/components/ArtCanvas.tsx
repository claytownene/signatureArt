"use client";

import { useEffect, useRef } from "react";

type ArtParams = {
  colorR: bigint | string;
  colorG: bigint | string;
  colorB: bigint | string;
  angle: bigint | string;
  density: bigint | string;
  pattern: bigint | string;
};

type ArtCanvasProps = {
  params: ArtParams;
  width?: number;
  height?: number;
  className?: string;
};

export const ArtCanvas = ({ params, width = 512, height = 512, className = "" }: ArtCanvasProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Clear canvas
    ctx.clearRect(0, 0, width, height);

    // Parse parameters
    const r = Number(params.colorR);
    const g = Number(params.colorG);
    const b = Number(params.colorB);
    const angle = Number(params.angle);
    const density = Number(params.density);
    const pattern = Number(params.pattern);

    // Base color
    const baseColor = `rgb(${r}, ${g}, ${b})`;
    const secondaryColor = `rgb(${Math.max(0, r - 50)}, ${Math.max(0, g - 50)}, ${Math.max(0, b - 50)})`;
    const accentColor = `rgb(${Math.min(255, r + 50)}, ${Math.min(255, g + 50)}, ${Math.min(255, b + 50)})`;

    // Pattern-based art generation
    const patternType = pattern % 8;

    switch (patternType) {
      case 0: // Geometric lines
        drawGeometricLines(ctx, width, height, angle, density, baseColor, secondaryColor);
        break;
      case 1: // Circular waves
        drawCircularWaves(ctx, width, height, angle, density, baseColor, accentColor);
        break;
      case 2: // Spiral
        drawSpiral(ctx, width, height, angle, density, baseColor, secondaryColor);
        break;
      case 3: // Grid pattern
        drawGridPattern(ctx, width, height, angle, density, baseColor, accentColor);
        break;
      case 4: // Radial gradient
        drawRadialGradient(ctx, width, height, angle, density, baseColor, secondaryColor, accentColor);
        break;
      case 5: // Organic shapes
        drawOrganicShapes(ctx, width, height, angle, density, baseColor, accentColor);
        break;
      case 6: // Fractal-like
        drawFractalLike(ctx, width, height, angle, density, baseColor, secondaryColor);
        break;
      case 7: // Abstract composition
        drawAbstractComposition(ctx, width, height, angle, density, baseColor, secondaryColor, accentColor);
        break;
    }
  }, [params, width, height]);

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      className={className}
      style={{ imageRendering: "auto" }}
    />
  );
};

// Pattern 0: Geometric lines
function drawGeometricLines(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  angle: number,
  density: number,
  color1: string,
  color2: string
) {
  const centerX = width / 2;
  const centerY = height / 2;
  const lineCount = Math.max(5, Math.min(50, Math.floor(density / 20)));
  const spacing = Math.min(width, height) / lineCount;

  ctx.save();
  ctx.translate(centerX, centerY);
  ctx.rotate((angle * Math.PI) / 180);

  for (let i = -lineCount / 2; i <= lineCount / 2; i++) {
    ctx.strokeStyle = i % 2 === 0 ? color1 : color2;
    ctx.lineWidth = 2 + (density % 10) / 5;
    ctx.beginPath();
    ctx.moveTo(i * spacing - width, -height);
    ctx.lineTo(i * spacing + width, height);
    ctx.stroke();
  }

  ctx.restore();
}

// Pattern 1: Circular waves
function drawCircularWaves(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  angle: number,
  density: number,
  color1: string,
  color2: string
) {
  const centerX = width / 2;
  const centerY = height / 2;
  const maxRadius = Math.sqrt(width * width + height * height) / 2;
  const waveCount = Math.max(3, Math.min(30, Math.floor(density / 30)));

  for (let i = 0; i < waveCount; i++) {
    const radius = (maxRadius / waveCount) * (i + 1);
    const phase = (angle + i * 360 / waveCount) % 360;
    
    ctx.strokeStyle = i % 2 === 0 ? color1 : color2;
    ctx.lineWidth = 2 + (density % 10) / 5;
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
    ctx.stroke();
  }
}

// Pattern 2: Spiral
function drawSpiral(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  angle: number,
  density: number,
  color1: string,
  color2: string
) {
  const centerX = width / 2;
  const centerY = height / 2;
  const maxRadius = Math.min(width, height) / 2;
  const turns = 3 + (density % 10) / 2;
  const segments = 200;

  ctx.save();
  ctx.translate(centerX, centerY);
  ctx.rotate((angle * Math.PI) / 180);

  ctx.strokeStyle = color1;
  ctx.lineWidth = 2 + (density % 10) / 5;
  ctx.beginPath();

  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const radius = (maxRadius * t * turns) / turns;
    const currentAngle = t * Math.PI * 2 * turns;
    const x = radius * Math.cos(currentAngle);
    const y = radius * Math.sin(currentAngle);
    
    if (i === 0) {
      ctx.moveTo(x, y);
    } else {
      ctx.lineTo(x, y);
    }
  }

  ctx.stroke();
  ctx.restore();
}

// Pattern 3: Grid pattern
function drawGridPattern(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  angle: number,
  density: number,
  color1: string,
  color2: string
) {
  const gridSize = Math.max(10, Math.min(50, Math.floor(density / 20)));
  
  ctx.save();
  ctx.translate(width / 2, height / 2);
  ctx.rotate((angle * Math.PI) / 180);
  ctx.translate(-width / 2, -height / 2);

  for (let x = 0; x < width; x += gridSize) {
    for (let y = 0; y < height; y += gridSize) {
      const index = Math.floor(x / gridSize) + Math.floor(y / gridSize);
      ctx.fillStyle = index % 2 === 0 ? color1 : color2;
      ctx.fillRect(x, y, gridSize, gridSize);
    }
  }

  ctx.restore();
}

// Pattern 4: Radial gradient
function drawRadialGradient(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  angle: number,
  density: number,
  color1: string,
  color2: string,
  color3: string
) {
  const centerX = width / 2;
  const centerY = height / 2;
  const maxRadius = Math.sqrt(width * width + height * height) / 2;
  const gradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, maxRadius);
  
  gradient.addColorStop(0, color1);
  gradient.addColorStop(0.5, color2);
  gradient.addColorStop(1, color3);
  
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  // Add rotated overlay
  ctx.save();
  ctx.translate(centerX, centerY);
  ctx.rotate((angle * Math.PI) / 180);
  
  const lineCount = Math.max(5, Math.min(20, Math.floor(density / 50)));
  for (let i = 0; i < lineCount; i++) {
    ctx.strokeStyle = i % 2 === 0 ? "rgba(255,255,255,0.3)" : "rgba(0,0,0,0.3)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-maxRadius, i * (maxRadius * 2 / lineCount) - maxRadius);
    ctx.lineTo(maxRadius, i * (maxRadius * 2 / lineCount) - maxRadius);
    ctx.stroke();
  }
  
  ctx.restore();
}

// Pattern 5: Organic shapes
function drawOrganicShapes(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  angle: number,
  density: number,
  color1: string,
  color2: string
) {
  const shapeCount = Math.max(3, Math.min(15, Math.floor(density / 60)));
  
  ctx.save();
  ctx.translate(width / 2, height / 2);
  ctx.rotate((angle * Math.PI) / 180);

  for (let i = 0; i < shapeCount; i++) {
    const radius = (Math.min(width, height) / 3) * (0.3 + (i / shapeCount) * 0.7);
    const currentAngle = (i * 360 / shapeCount) * Math.PI / 180;
    const x = Math.cos(currentAngle) * radius * 0.5;
    const y = Math.sin(currentAngle) * radius * 0.5;
    
    ctx.fillStyle = i % 2 === 0 ? color1 : color2;
    ctx.globalAlpha = 0.6 + (density % 40) / 100;
    ctx.beginPath();
    ctx.arc(x, y, radius * 0.3, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.globalAlpha = 1;
  ctx.restore();
}

// Pattern 6: Fractal-like
function drawFractalLike(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  angle: number,
  density: number,
  color1: string,
  color2: string
) {
  const centerX = width / 2;
  const centerY = height / 2;
  const levels = Math.max(2, Math.min(5, Math.floor(density / 200)));
  
  ctx.save();
  ctx.translate(centerX, centerY);
  ctx.rotate((angle * Math.PI) / 180);

  function drawBranch(x: number, y: number, length: number, angle: number, level: number) {
    if (level === 0) return;

    const endX = x + length * Math.cos(angle);
    const endY = y + length * Math.sin(angle);

    ctx.strokeStyle = level % 2 === 0 ? color1 : color2;
    ctx.lineWidth = level;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(endX, endY);
    ctx.stroke();

    const newLength = length * 0.7;
    drawBranch(endX, endY, newLength, angle - Math.PI / 4, level - 1);
    drawBranch(endX, endY, newLength, angle + Math.PI / 4, level - 1);
  }

  drawBranch(0, 0, Math.min(width, height) / 3, -Math.PI / 2, levels);
  ctx.restore();
}

// Pattern 7: Abstract composition
function drawAbstractComposition(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  angle: number,
  density: number,
  color1: string,
  color2: string,
  color3: string
) {
  // Background gradient
  const gradient = ctx.createLinearGradient(0, 0, width, height);
  gradient.addColorStop(0, color1);
  gradient.addColorStop(0.5, color2);
  gradient.addColorStop(1, color3);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  // Overlay shapes
  ctx.save();
  ctx.translate(width / 2, height / 2);
  ctx.rotate((angle * Math.PI) / 180);

  const elementCount = Math.max(5, Math.min(25, Math.floor(density / 40)));
  
  for (let i = 0; i < elementCount; i++) {
    const x = (Math.random() - 0.5) * width * 0.8;
    const y = (Math.random() - 0.5) * height * 0.8;
    const size = (Math.min(width, height) / elementCount) * (0.5 + Math.random() * 0.5);
    
    ctx.fillStyle = i % 3 === 0 ? color1 : i % 3 === 1 ? color2 : color3;
    ctx.globalAlpha = 0.4 + Math.random() * 0.4;
    
    if (i % 2 === 0) {
      ctx.beginPath();
      ctx.arc(x, y, size / 2, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillRect(x - size / 2, y - size / 2, size, size);
    }
  }

  ctx.globalAlpha = 1;
  ctx.restore();
}

