/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { X, ZoomIn, ZoomOut, RotateCcw } from 'lucide-react';

interface ImageViewerProps {
  src: string;
  alt: string;
  onClose: () => void;
}

const MIN_SCALE = 0.35;
const MAX_SCALE = 6;

const ImageViewer: React.FC<ImageViewerProps> = ({ src, alt, onClose }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef({ x: 0, y: 0 });

  const clamp = (val: number) => Math.min(Math.max(MIN_SCALE, val), MAX_SCALE);

  const zoomAt = useCallback((nextScale: number, clientX?: number, clientY?: number) => {
    const clamped = clamp(nextScale);
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect || clientX === undefined || clientY === undefined) {
      setScale(clamped);
      return;
    }
    const cx = clientX - rect.left - rect.width / 2;
    const cy = clientY - rect.top - rect.height / 2;
    setScale((prev) => {
      const ratio = clamped / prev;
      setPosition((pos) => ({
        x: cx - (cx - pos.x) * ratio,
        y: cy - (cy - pos.y) * ratio,
      }));
      return clamped;
    });
  }, []);

  const resetView = useCallback(() => {
    setScale(1);
    setPosition({ x: 0, y: 0 });
  }, []);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === '+' || e.key === '=') {
        zoomAt(scale * 1.25);
      } else if (e.key === '-') {
        zoomAt(scale * 0.8);
      } else if (e.key === '0') {
        resetView();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose, scale, zoomAt, resetView]);

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    e.stopPropagation();
    const factor = e.deltaY < 0 ? 1.12 : 0.89;
    zoomAt(scale * factor, e.clientX, e.clientY);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    dragStartRef.current = { x: e.clientX - position.x, y: e.clientY - position.y };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    setPosition({
      x: e.clientX - dragStartRef.current.x,
      y: e.clientY - dragStartRef.current.y,
    });
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    setIsDragging(false);
  };

  const handleDoubleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (scale > 1.1) {
      resetView();
    } else {
      zoomAt(2.2, e.clientX, e.clientY);
    }
  };

  return (
    <div className="fixed inset-0 z-[9999] bg-[#090B0E]/95 backdrop-blur-md flex flex-col">
      {/* Toolbar */}
      <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 bg-[#12161D] border-b border-white/10 z-50">
        <h3 className="text-slate-200 font-mono text-sm truncate max-w-[45%]">{alt}</h3>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => zoomAt(scale * 0.8)}
            disabled={scale <= MIN_SCALE}
            className="p-2 hover:bg-white/10 rounded-lg text-slate-300 hover:text-white disabled:opacity-40 transition-colors"
            title="Zoom out (-)"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <span className="font-mono tabular-nums text-xs text-slate-300 w-14 text-center">
            {Math.round(scale * 100)}%
          </span>
          <button
            type="button"
            onClick={() => zoomAt(scale * 1.25)}
            disabled={scale >= MAX_SCALE}
            className="p-2 hover:bg-white/10 rounded-lg text-slate-300 hover:text-white disabled:opacity-40 transition-colors"
            title="Zoom in (+)"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={resetView}
            className="px-2.5 py-1.5 hover:bg-white/10 rounded-lg text-slate-300 hover:text-white transition-colors ml-1 text-xs font-mono flex items-center gap-1.5"
            title="Reset view (0)"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Reset</span>
          </button>
          <div className="w-px h-5 bg-white/10 mx-1.5" />
          <button
            type="button"
            onClick={onClose}
            className="p-2 bg-white/10 hover:bg-red-500/20 hover:text-red-300 text-white rounded-lg transition-colors"
            title="Close (Esc)"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Viewport */}
      <div
        ref={containerRef}
        className={`flex-1 overflow-hidden flex items-center justify-center relative select-none touch-none ${
          isDragging ? 'cursor-grabbing' : 'cursor-grab'
        }`}
        onWheel={handleWheel}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onDoubleClick={handleDoubleClick}
      >
        <img
          src={src}
          alt={alt}
          draggable={false}
          referrerPolicy="no-referrer"
          className="max-w-[90vw] max-h-[85vh] object-contain pointer-events-none will-change-transform"
          style={{
            transform: `translate3d(${position.x}px, ${position.y}px, 0) scale(${scale})`,
            transition: isDragging ? 'none' : 'transform 120ms cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        />

        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 bg-[#12161D]/90 border border-white/10 px-4 py-1.5 rounded-lg text-xs text-slate-400 font-mono pointer-events-none whitespace-nowrap">
          Scroll or double-click to zoom · Drag to pan · Esc to close
        </div>
      </div>
    </div>
  );
};

export default ImageViewer;
