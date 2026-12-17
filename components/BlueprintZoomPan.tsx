/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useCallback } from 'react';
import { ZoomIn, ZoomOut, RotateCcw, Maximize2, Move } from 'lucide-react';

interface BlueprintZoomPanProps {
  src: string;
  alt: string;
  onExpand?: () => void;
  minScale?: number;
  maxScale?: number;
  backdropClassName?: string;
  overlayTint?: React.ReactNode;
}

const BlueprintZoomPan: React.FC<BlueprintZoomPanProps> = ({
  src,
  alt,
  onExpand,
  minScale = 0.5,
  maxScale = 5,
  backdropClassName = 'bg-[#0E1217]',
  overlayTint,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragOriginRef = useRef({ x: 0, y: 0 });

  const clampScale = useCallback(
    (next: number) => Math.min(Math.max(minScale, next), maxScale),
    [minScale, maxScale]
  );

  const zoomAtPoint = useCallback(
    (targetScale: number, clientX?: number, clientY?: number) => {
      const clamped = clampScale(targetScale);
      const rect = containerRef.current?.getBoundingClientRect();
      if (!rect || clientX === undefined || clientY === undefined) {
        setScale(clamped);
        return;
      }
      const cx = clientX - rect.left - rect.width / 2;
      const cy = clientY - rect.top - rect.height / 2;
      setScale((prevScale) => {
        const ratio = clamped / prevScale;
        setPosition((prevPos) => ({
          x: cx - (cx - prevPos.x) * ratio,
          y: cy - (cy - prevPos.y) * ratio,
        }));
        return clamped;
      });
    },
    [clampScale]
  );

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    const factor = e.deltaY < 0 ? 1.12 : 0.89;
    zoomAtPoint(scale * factor, e.clientX, e.clientY);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    dragOriginRef.current = {
      x: e.clientX - position.x,
      y: e.clientY - position.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    setPosition({
      x: e.clientX - dragOriginRef.current.x,
      y: e.clientY - dragOriginRef.current.y,
    });
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore if already released
    }
    setIsDragging(false);
  };

  const handleDoubleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    if (scale > 1.1) {
      setScale(1);
      setPosition({ x: 0, y: 0 });
    } else {
      zoomAtPoint(2.2, e.clientX, e.clientY);
    }
  };

  const handleReset = () => {
    setScale(1);
    setPosition({ x: 0, y: 0 });
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === '+' || e.key === '=') {
      e.preventDefault();
      zoomAtPoint(scale * 1.25);
    } else if (e.key === '-') {
      e.preventDefault();
      zoomAtPoint(scale * 0.8);
    } else if (e.key === '0') {
      e.preventDefault();
      handleReset();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setPosition((p) => ({ ...p, x: p.x + 40 }));
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      setPosition((p) => ({ ...p, x: p.x - 40 }));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setPosition((p) => ({ ...p, y: p.y + 40 }));
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setPosition((p) => ({ ...p, y: p.y - 40 }));
    }
  };

  return (
    <div
      ref={containerRef}
      tabIndex={0}
      onWheel={handleWheel}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onDoubleClick={handleDoubleClick}
      onKeyDown={handleKeyDown}
      aria-label={`${alt} interactive blueprint viewport`}
      className={`relative w-full h-[380px] sm:h-[430px] overflow-hidden select-none touch-none outline-none focus-visible:ring-2 focus-visible:ring-amber-400/60 ${backdropClassName} ${
        isDragging ? 'cursor-grabbing' : 'cursor-grab'
      }`}
    >
      {overlayTint}

      <div className="w-full h-full flex items-center justify-center">
        <img
          src={src}
          alt={alt}
          draggable={false}
          referrerPolicy="no-referrer"
          className="max-w-full max-h-full object-contain pointer-events-none will-change-transform relative z-10"
          style={{
            transform: `translate3d(${position.x}px, ${position.y}px, 0) scale(${scale})`,
            transition: isDragging ? 'none' : 'transform 140ms cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        />
      </div>

      {/* Bottom Hint */}
      <div className="absolute bottom-3 left-3 z-20 hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-950/80 border border-white/10 text-[11px] font-mono text-slate-400 pointer-events-none">
        <Move className="w-3 h-3 text-slate-500" />
        <span>Drag to pan · Scroll or double-click to zoom</span>
      </div>

      {/* Floating Zoom & Pan Toolbar */}
      <div className="absolute bottom-3 right-3 z-20 flex items-center gap-1 p-1 rounded-lg bg-slate-950/90 border border-white/10 shadow-lg backdrop-blur-md">
        <button
          type="button"
          onClick={() => zoomAtPoint(scale * 0.8)}
          disabled={scale <= minScale}
          className="p-1.5 rounded-md text-slate-300 hover:text-white hover:bg-white/10 disabled:opacity-35 transition-colors"
          title="Zoom out (-)"
          aria-label="Zoom out"
        >
          <ZoomOut className="w-4 h-4" />
        </button>

        <span className="px-2 text-xs font-mono tabular-nums text-slate-200 min-w-[3.2rem] text-center">
          {Math.round(scale * 100)}%
        </span>

        <button
          type="button"
          onClick={() => zoomAtPoint(scale * 1.25)}
          disabled={scale >= maxScale}
          className="p-1.5 rounded-md text-slate-300 hover:text-white hover:bg-white/10 disabled:opacity-35 transition-colors"
          title="Zoom in (+)"
          aria-label="Zoom in"
        >
          <ZoomIn className="w-4 h-4" />
        </button>

        <div className="w-px h-4 bg-white/10 mx-0.5" />

        <button
          type="button"
          onClick={handleReset}
          className="p-1.5 rounded-md text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
          title="Reset view (0)"
          aria-label="Reset zoom and pan"
        >
          <RotateCcw className="w-4 h-4" />
        </button>

        {onExpand && (
          <button
            type="button"
            onClick={onExpand}
            className="p-1.5 rounded-md text-slate-300 hover:text-amber-300 hover:bg-white/10 transition-colors"
            title="Expand fullscreen"
            aria-label="Expand fullscreen"
          >
            <Maximize2 className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
};

export default BlueprintZoomPan;
