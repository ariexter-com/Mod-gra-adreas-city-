/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { GitBranch, FolderOpen, Layers, Info, ArrowRight } from 'lucide-react';
import D3FlowChart from './D3FlowChart';
import { GTA_LOAD_ORDER_GRAPH } from '../data/gtaSaMods';
import { D3Node, ViewMode } from '../types';
import { AppCopy } from '../services/i18n';

interface LoadOrderBlueprintProps {
  onNavigate: (mode: ViewMode) => void;
  copy: AppCopy;
}

const LoadOrderBlueprint: React.FC<LoadOrderBlueprintProps> = ({ onNavigate, copy }) => {
  const [selectedNode, setSelectedNode] = useState<D3Node | null>(
    GTA_LOAD_ORDER_GRAPH.nodes[0]
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-white/10 pb-6">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs font-mono text-red-400">{copy.loadOrder.kicker}</p>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-yellow-400">
            {copy.loadOrder.title}
          </h2>
          <p className="text-sm sm:text-base text-slate-300">
            {copy.loadOrder.desc}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate(ViewMode.MODS)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#161D2C] hover:bg-white/10 border border-white/10 text-sm font-medium text-slate-200 transition-colors whitespace-nowrap shrink-0 self-start lg:self-auto"
        >
          {copy.loadOrder.browseMods}
          <ArrowRight className="w-4 h-4 text-yellow-400" />
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Interactive Zoom & Pan Blueprint Canvas */}
        <div className="lg:col-span-8 h-[460px] lg:h-[580px] flex flex-col">
          <D3FlowChart
            data={GTA_LOAD_ORDER_GRAPH}
            onNodeClick={(node) => setSelectedNode(node)}
            selectedNodeId={selectedNode?.id ?? null}
          />
        </div>

        {/* Node Inspector Sidebar */}
        <aside className="lg:col-span-4 bg-[#12151C] border border-white/10 rounded-xl p-6 flex flex-col justify-between gap-6">
          {selectedNode ? (
            <div className="space-y-5">
              <div className="space-y-1.5 pb-4 border-b border-white/10">
                <div className="text-xs font-mono text-red-400">
                  {selectedNode.layer || 'Architecture Layer'}
                </div>
                <h3 className="text-xl font-bold text-yellow-400">{selectedNode.label}</h3>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-medium text-slate-400 flex items-center gap-1.5">
                  <FolderOpen className="w-3.5 h-3.5 text-yellow-400" />
                  Target Path
                </div>
                <div className="bg-[#090A0F] border border-white/10 rounded-lg px-3 py-2 text-xs font-mono text-slate-200 break-all">
                  {selectedNode.installPath || 'GTA San Andreas/'}
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-medium text-slate-400 flex items-center gap-1.5">
                  <Info className="w-3.5 h-3.5 text-slate-400" />
                  Role in Modpack
                </div>
                <p className="text-sm text-slate-300 leading-relaxed">
                  {selectedNode.description || 'Core GTA mod component.'}
                </p>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-6 text-slate-500 space-y-3">
              <GitBranch className="w-8 h-8" />
              <p className="text-sm">Select any node on the blueprint to inspect its path and dependencies.</p>
            </div>
          )}

          {/* ModLoader Priority Quick Reference */}
          <div className="pt-4 border-t border-white/10 space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
              <Layers className="w-4 h-4 text-yellow-400" />
              {copy.loadOrder.priorityHeading}
            </div>
            <div className="space-y-1.5 text-xs font-mono tabular-nums text-slate-400">
              <div className="flex justify-between">
                <span>SilentPatch &amp; MixSets</span>
                <span className="text-yellow-300">Priority 80</span>
              </div>
              <div className="flex justify-between">
                <span>SkyGfx / Shaders</span>
                <span className="text-yellow-300">Priority 60</span>
              </div>
              <div className="flex justify-between">
                <span>RoSA / Grove Street HD</span>
                <span className="text-red-300">Priority 45</span>
              </div>
              <div className="flex justify-between">
                <span>90s JDM Vehicles</span>
                <span className="text-red-300">Priority 40</span>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default LoadOrderBlueprint;
