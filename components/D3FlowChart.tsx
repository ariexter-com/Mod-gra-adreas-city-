/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState, useCallback } from 'react';
import * as d3 from 'd3';
import { DataFlowGraph, D3Node, D3Link } from '../types';
import { ZoomIn, ZoomOut, Maximize2, RotateCcw } from 'lucide-react';

interface D3FlowChartProps {
  data: DataFlowGraph;
  onNodeClick?: (node: D3Node) => void;
  selectedNodeId?: string | null;
}

const NODE_COLORS = [
  '#D99B38', // amber
  '#4E9F6E', // sage green
  '#60A5FA', // sky blue
  '#94A3B8', // cool slate
  '#E07A5F', // terracotta
  '#818CF8', // soft indigo
  '#34D399', // emerald
];

const D3FlowChart: React.FC<D3FlowChartProps> = ({ data, onNodeClick, selectedNodeId }) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const gRef = useRef<SVGGElement | null>(null);
  const zoomRef = useRef<d3.ZoomBehavior<SVGSVGElement, unknown> | null>(null);
  const nodesRef = useRef<D3Node[]>([]);
  const [zoomPercent, setZoomPercent] = useState(100);

  const fitToGraph = useCallback(() => {
    if (!svgRef.current || !zoomRef.current || nodesRef.current.length === 0) return;
    const width = svgRef.current.clientWidth || 800;
    const height = svgRef.current.clientHeight || 560;

    const xs = nodesRef.current.map((n) => n.x ?? 0);
    const ys = nodesRef.current.map((n) => n.y ?? 0);
    const minX = Math.min(...xs) - 70;
    const maxX = Math.max(...xs) + 140;
    const minY = Math.min(...ys) - 50;
    const maxY = Math.max(...ys) + 50;

    const boundsW = Math.max(100, maxX - minX);
    const boundsH = Math.max(100, maxY - minY);
    const scale = Math.min(2.0, Math.max(0.35, 0.85 / Math.max(boundsW / width, boundsH / height)));
    const translateX = width / 2 - scale * ((minX + maxX) / 2);
    const translateY = height / 2 - scale * ((minY + maxY) / 2);

    const transform = d3.zoomIdentity.translate(translateX, translateY).scale(scale);
    d3.select(svgRef.current).transition().duration(350).call(zoomRef.current.transform, transform);
  }, []);

  useEffect(() => {
    if (!data || !svgRef.current) return;

    const width = svgRef.current.clientWidth || 800;
    const height = svgRef.current.clientHeight || 560;

    const clonedNodes: D3Node[] = data.nodes.map((n) => ({ ...n }));
    const clonedLinks: D3Link[] = data.links.map((l) => ({ ...l }));
    nodesRef.current = clonedNodes;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    // Subtle blueprint grid pattern
    const defs = svg.append('defs');
    const pattern = defs
      .append('pattern')
      .attr('id', 'blueprint-grid')
      .attr('width', 32)
      .attr('height', 32)
      .attr('patternUnits', 'userSpaceOnUse');
    pattern
      .append('path')
      .attr('d', 'M 32 0 L 0 0 0 32')
      .attr('fill', 'none')
      .attr('stroke', 'rgba(255,255,255,0.04)')
      .attr('stroke-width', 1);

    svg
      .append('rect')
      .attr('width', '100%')
      .attr('height', '100%')
      .attr('fill', 'url(#blueprint-grid)')
      .style('pointer-events', 'none');

    const g = svg.append('g');
    gRef.current = g.node();

    const simulation = d3
      .forceSimulation<D3Node, D3Link>(clonedNodes)
      .force(
        'link',
        d3
          .forceLink<D3Node, D3Link>(clonedLinks)
          .id((d) => d.id)
          .distance(135)
      )
      .force('charge', d3.forceManyBody().strength(-460))
      .force('center', d3.forceCenter(width / 2, height / 2))
      .force('x', d3.forceX(width / 2).strength(0.06))
      .force('y', d3.forceY(height / 2).strength(0.06));

    const link = g
      .append('g')
      .attr('stroke', '#64748b')
      .attr('stroke-opacity', 0.45)
      .selectAll('line')
      .data(clonedLinks)
      .join('line')
      .attr('stroke-width', (d) => Math.sqrt(d.value || 1) * 1.4);

    const nodeGroup = g
      .append('g')
      .selectAll('g')
      .data(clonedNodes)
      .join('g')
      .style('cursor', 'pointer')
      .on('click', (event, d) => {
        event.stopPropagation();
        if (onNodeClick) onNodeClick(d);
      });

    nodeGroup
      .append('circle')
      .attr('r', (d) => (d.group === 0 ? 13 : 9))
      .attr('fill', (d) => NODE_COLORS[d.group % NODE_COLORS.length])
      .attr('stroke', (d) => (d.id === selectedNodeId ? '#F8FAFC' : '#0B0D10'))
      .attr('stroke-width', (d) => (d.id === selectedNodeId ? 3 : 2));

    nodeGroup
      .append('text')
      .text((d) => d.label)
      .attr('x', 15)
      .attr('y', 4)
      .attr('fill', '#E2E8F0')
      .attr('font-size', '12px')
      .attr('font-family', 'JetBrains Mono, monospace')
      .attr('font-weight', '500')
      .style('text-shadow', '0 1px 3px rgba(0,0,0,0.95)')
      .style('pointer-events', 'none');

    const drag = d3
      .drag<SVGGElement, D3Node>()
      .on('start', (event, d) => {
        if (!event.active) simulation.alphaTarget(0.25).restart();
        d.fx = d.x;
        d.fy = d.y;
      })
      .on('drag', (event, d) => {
        d.fx = event.x;
        d.fy = event.y;
      })
      .on('end', (event, d) => {
        if (!event.active) simulation.alphaTarget(0);
        d.fx = null;
        d.fy = null;
      });

    nodeGroup.call(drag as any);

    const zoom = d3
      .zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.25, 4])
      .on('zoom', (event) => {
        g.attr('transform', event.transform);
        setZoomPercent(Math.round(event.transform.k * 100));
      });

    svg.call(zoom);
    zoomRef.current = zoom;

    simulation.on('tick', () => {
      link
        .attr('x1', (d) => (d.source as D3Node).x ?? 0)
        .attr('y1', (d) => (d.source as D3Node).y ?? 0)
        .attr('x2', (d) => (d.target as D3Node).x ?? 0)
        .attr('y2', (d) => (d.target as D3Node).y ?? 0);

      nodeGroup.attr('transform', (d) => `translate(${d.x ?? 0},${d.y ?? 0})`);
    });

    const fitTimer = setTimeout(() => {
      fitToGraph();
    }, 380);

    return () => {
      clearTimeout(fitTimer);
      simulation.stop();
    };
  }, [data, onNodeClick, selectedNodeId, fitToGraph]);

  const handleZoomIn = () => {
    if (svgRef.current && zoomRef.current) {
      d3.select(svgRef.current).transition().duration(220).call(zoomRef.current.scaleBy, 1.3);
    }
  };

  const handleZoomOut = () => {
    if (svgRef.current && zoomRef.current) {
      d3.select(svgRef.current).transition().duration(220).call(zoomRef.current.scaleBy, 0.77);
    }
  };

  const handleResetZoom = () => {
    if (svgRef.current && zoomRef.current) {
      d3.select(svgRef.current)
        .transition()
        .duration(300)
        .call(zoomRef.current.transform, d3.zoomIdentity);
    }
  };

  return (
    <div className="w-full h-full bg-[#0C0F14] rounded-xl overflow-hidden border border-white/10 relative group">
      <svg
        ref={svgRef}
        className="w-full h-full cursor-grab active:cursor-grabbing"
      />

      {/* Interactive Zoom & Pan Toolbar */}
      <div className="absolute bottom-3 right-3 flex items-center gap-1 p-1 rounded-lg bg-[#141820]/95 border border-white/10 shadow-lg backdrop-blur-md">
        <button
          type="button"
          onClick={handleZoomOut}
          className="p-1.5 text-slate-300 hover:text-white hover:bg-white/10 rounded-md transition-colors"
          title="Zoom out"
          aria-label="Zoom out"
        >
          <ZoomOut className="w-4 h-4" />
        </button>
        <span className="px-2 text-xs font-mono tabular-nums text-slate-200 min-w-[3.2rem] text-center">
          {zoomPercent}%
        </span>
        <button
          type="button"
          onClick={handleZoomIn}
          className="p-1.5 text-slate-300 hover:text-white hover:bg-white/10 rounded-md transition-colors"
          title="Zoom in"
          aria-label="Zoom in"
        >
          <ZoomIn className="w-4 h-4" />
        </button>
        <div className="w-px h-4 bg-white/10 mx-0.5" />
        <button
          type="button"
          onClick={fitToGraph}
          className="p-1.5 text-slate-300 hover:text-amber-300 hover:bg-white/10 rounded-md transition-colors"
          title="Fit blueprint to view"
          aria-label="Fit blueprint to view"
        >
          <Maximize2 className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={handleResetZoom}
          className="p-1.5 text-slate-300 hover:text-white hover:bg-white/10 rounded-md transition-colors"
          title="Reset to 100%"
          aria-label="Reset zoom"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>

      <div className="absolute bottom-3 left-3 bg-[#141820]/90 text-slate-400 text-[11px] px-3 py-1.5 rounded-lg border border-white/10 pointer-events-none font-mono hidden sm:block">
        Drag canvas to pan · Scroll to zoom · Drag or click nodes
      </div>
    </div>
  );
};

export default D3FlowChart;
