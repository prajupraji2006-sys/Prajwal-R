import React, { useState, useMemo } from 'react';
import { PHC, RedistributionPlan } from '../types';
import { MapPin, ArrowUpRight, ShieldAlert, Sparkles, Navigation, Layers, Compass, Network } from 'lucide-react';
import { InteractivePhcMap } from './InteractivePhcMap';

interface NetworkMapProps {
  phcs: PHC[];
  redistributions: RedistributionPlan[];
  onSelectPhc: (id: string) => void;
  selectedPhcId?: string;
  onOpenPhcDetail?: (id: string) => void;
  onOpenRedistribution?: () => void;
}

export const NetworkMap: React.FC<NetworkMapProps> = ({
  phcs,
  redistributions,
  onSelectPhc,
  selectedPhcId,
  onOpenPhcDetail,
  onOpenRedistribution
}) => {
  const [mapMode, setMapMode] = useState<'leaflet' | 'topology'>('leaflet');
  const [hoveredPhc, setHoveredPhc] = useState<PHC | null>(null);
  const [filterMode, setFilterMode] = useState<'all' | 'critical' | 'logistics'>('all');

  // Compute projection bounding box for the schematic SVG topology view
  const bounds = useMemo(() => {
    let minLat = 9.0, maxLat = 19.5, minLng = 73.0, maxLng = 79.5;
    return { minLat, maxLat, minLng, maxLng };
  }, []);

  // Map lat/lng to SVG 800x500 coordinates
  const project = (lat: number, lng: number) => {
    const x = ((lng - bounds.minLng) / (bounds.maxLng - bounds.minLng)) * 740 + 30;
    const y = ((bounds.maxLat - lat) / (bounds.maxLat - bounds.minLat)) * 420 + 40;
    return { x, y };
  };

  const filteredPhcs = useMemo(() => {
    if (filterMode === 'critical') {
      return phcs.filter((p) => p.riskLevel === 'critical' || p.riskLevel === 'warning');
    }
    return phcs;
  }, [phcs, filterMode]);

  // Active redistribution links to draw on schematic map
  const activeLinks = useMemo(() => {
    return redistributions
      .filter((r) => r.status === 'pending' || r.status === 'approved' || r.status === 'in_transit')
      .map((r) => {
        const source = phcs.find((p) => p.id === r.sourcePhcId);
        const dest = phcs.find((p) => p.id === r.destPhcId);
        if (!source || !dest) return null;
        return {
          plan: r,
          sourceCoord: project(source.coordinates.lat, source.coordinates.lng),
          destCoord: project(dest.coordinates.lat, dest.coordinates.lng),
          source,
          dest
        };
      })
      .filter(Boolean);
  }, [redistributions, phcs]);

  return (
    <div className="space-y-2">
      {/* View Switcher Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="flex items-center bg-slate-900 border border-slate-800 rounded-xl p-1 text-xs">
            <button
              onClick={() => setMapMode('leaflet')}
              className={`px-3 py-1 rounded-lg font-bold flex items-center gap-1.5 transition-all ${
                mapMode === 'leaflet'
                  ? 'bg-teal-500 text-slate-950 shadow-md shadow-teal-500/20'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Compass className="w-3.5 h-3.5" />
              <span>Interactive Leaflet Map (GPS Telemetry)</span>
            </button>
            <button
              onClick={() => setMapMode('topology')}
              className={`px-3 py-1 rounded-lg font-bold flex items-center gap-1.5 transition-all ${
                mapMode === 'topology'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/20'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Network className="w-3.5 h-3.5" />
              <span>Schematic Grid View</span>
            </button>
          </div>
        </div>

        <div className="text-xs text-slate-400 hidden md:flex items-center gap-2">
          <span>Click any marker to open facility telemetry dossier</span>
        </div>
      </div>

      {/* Render selected map view */}
      {mapMode === 'leaflet' ? (
        <InteractivePhcMap
          phcs={phcs}
          redistributions={redistributions}
          selectedPhcId={selectedPhcId}
          onSelectPhc={onSelectPhc}
          onOpenPhcDetail={onOpenPhcDetail}
          onOpenRedistribution={onOpenRedistribution}
          height="520px"
        />
      ) : (
        <div className="relative w-full h-[520px] bg-slate-950/90 rounded-2xl border border-slate-800 overflow-hidden shadow-inner flex flex-col">
          {/* Top Map Bar Controls */}
          <div className="absolute top-3 left-3 right-3 z-10 flex items-center justify-between pointer-events-none">
            <div className="pointer-events-auto flex items-center gap-2 bg-slate-900/80 backdrop-blur-md px-3 py-1.5 rounded-xl border border-slate-800 text-xs">
              <Layers className="w-3.5 h-3.5 text-teal-400" />
              <span className="font-semibold text-slate-200">National Healthcare Topology Grid</span>
              <span className="text-slate-500">•</span>
              <span className="text-slate-400">{phcs.length} Nodes</span>
            </div>

            {/* Filter controls */}
            <div className="pointer-events-auto flex items-center gap-1 bg-slate-900/90 backdrop-blur-md p-1 rounded-xl border border-slate-800 text-xs">
              <button
                onClick={() => setFilterMode('all')}
                className={`px-2.5 py-1 rounded-lg font-medium transition-all ${
                  filterMode === 'all' ? 'bg-teal-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                All Nodes
              </button>
              <button
                onClick={() => setFilterMode('critical')}
                className={`px-2.5 py-1 rounded-lg font-medium transition-all ${
                  filterMode === 'critical' ? 'bg-rose-600 text-white font-bold' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Critical Only
              </button>
              <button
                onClick={() => setFilterMode('logistics')}
                className={`px-2.5 py-1 rounded-lg font-medium transition-all ${
                  filterMode === 'logistics' ? 'bg-indigo-600 text-white font-bold' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Supply Corridors
              </button>
            </div>
          </div>

          {/* SVG Canvas */}
          <div className="relative flex-1 w-full h-full">
            <svg
              viewBox="0 0 800 500"
              className="w-full h-full select-none"
              style={{ background: 'radial-gradient(ellipse at center, #0f172a 0%, #020617 100%)' }}
            >
              <defs>
                <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                  <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(51, 65, 85, 0.25)" strokeWidth="0.8" />
                </pattern>
                <linearGradient id="flowGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#10b981" stopOpacity="0.8" />
                  <stop offset="50%" stopColor="#6366f1" stopOpacity="0.9" />
                  <stop offset="100%" stopColor="#f43f5e" stopOpacity="0.9" />
                </linearGradient>
                <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur stdDeviation="3" result="blur" />
                  <feComposite in="SourceGraphic" in2="blur" operator="over" />
                </filter>
              </defs>

              <rect width="100%" height="100%" fill="url(#grid)" />

              <circle cx="400" cy="250" r="180" fill="none" stroke="rgba(20, 184, 166, 0.08)" strokeDasharray="4 4" />
              <circle cx="400" cy="250" r="320" fill="none" stroke="rgba(20, 184, 166, 0.05)" strokeDasharray="6 6" />

              {/* State Boundary Cluster Guidelines */}
              <path
                d="M 120 180 Q 280 200 420 310 T 680 410"
                fill="none"
                stroke="rgba(71, 85, 105, 0.3)"
                strokeWidth="1.2"
                strokeDasharray="5 5"
              />
              <path
                d="M 320 80 Q 450 160 520 280 T 590 440"
                fill="none"
                stroke="rgba(71, 85, 105, 0.3)"
                strokeWidth="1.2"
                strokeDasharray="5 5"
              />

              {/* Active Supply Corridor Lines */}
              {activeLinks.map((link, idx) => {
                if (!link) return null;
                const midX = (link.sourceCoord.x + link.destCoord.x) / 2 - 15;
                const midY = (link.sourceCoord.y + link.destCoord.y) / 2 - 25;
                const isApproved = link.plan.status === 'approved';

                return (
                  <g key={`corridor-${link.plan.id}-${idx}`}>
                    <path
                      d={`M ${link.sourceCoord.x} ${link.sourceCoord.y} Q ${midX} ${midY} ${link.destCoord.x} ${link.destCoord.y}`}
                      fill="none"
                      stroke={isApproved ? '#10b981' : 'url(#flowGradient)'}
                      strokeWidth={isApproved ? 2.5 : 2}
                      strokeDasharray={isApproved ? 'none' : '4 4'}
                      className="animate-pulse"
                    />
                    <circle r={3.5} fill={isApproved ? '#34d399' : '#f59e0b'}>
                      <animateMotion
                        path={`M ${link.sourceCoord.x} ${link.sourceCoord.y} Q ${midX} ${midY} ${link.destCoord.x} ${link.destCoord.y}`}
                        dur={`${Math.max(2.5, link.plan.estimatedDeliveryMinutes / 12)}s`}
                        repeatCount="indefinite"
                      />
                    </circle>
                  </g>
                );
              })}

              {/* Node Markers for each PHC */}
              {filteredPhcs.map((phc) => {
                const { x, y } = project(phc.coordinates.lat, phc.coordinates.lng);
                const isSelected = selectedPhcId === phc.id;
                const isCritical = phc.riskLevel === 'critical';
                const isWarning = phc.riskLevel === 'warning';

                const fillColor = isCritical ? '#f43f5e' : isWarning ? '#f59e0b' : '#10b981';
                const pulseColor = isCritical ? 'rgba(244, 63, 94, 0.4)' : isWarning ? 'rgba(245, 158, 11, 0.3)' : 'rgba(16, 185, 129, 0.2)';

                return (
                  <g
                    key={phc.id}
                    id={`map-node-${phc.id}`}
                    className="cursor-pointer transition-transform duration-200"
                    onClick={() => {
                      onSelectPhc(phc.id);
                      if (onOpenPhcDetail) onOpenPhcDetail(phc.id);
                    }}
                    onMouseEnter={() => setHoveredPhc(phc)}
                    onMouseLeave={() => setHoveredPhc(null)}
                  >
                    {(isCritical || isSelected) && (
                      <circle cx={x} cy={y} r={isSelected ? 18 : 14} fill={pulseColor} className="animate-ping" />
                    )}

                    <circle
                      cx={x}
                      cy={y}
                      r={isSelected ? 10 : isCritical ? 8 : 6}
                      fill="#0f172a"
                      stroke={fillColor}
                      strokeWidth={isSelected ? 3 : 2}
                      filter={isCritical ? 'url(#glow)' : undefined}
                    />

                    <circle cx={x} cy={y} r={isSelected ? 5 : isCritical ? 4 : 3} fill={fillColor} />

                    {(isSelected || isCritical || (hoveredPhc && hoveredPhc.id === phc.id)) && (
                      <text
                        x={x}
                        y={y - 12}
                        textAnchor="middle"
                        fill="#f8fafc"
                        fontSize="9.5"
                        fontWeight="600"
                        className="drop-shadow-md pointer-events-none"
                      >
                        {phc.name.split('(')[0].replace('PHC ', '')}
                      </text>
                    )}
                  </g>
                );
              })}
            </svg>

            {/* Hover / Detail Overlay Card */}
            {hoveredPhc && (
              <div className="absolute bottom-3 left-3 bg-slate-900/95 backdrop-blur-md border border-slate-700 p-3 rounded-xl shadow-2xl max-w-xs z-20 text-xs pointer-events-none animate-in fade-in zoom-in-95">
                <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-1.5 mb-2">
                  <div className="font-bold text-slate-100 truncate">{hoveredPhc.name}</div>
                  <span
                    className={`text-[10px] px-1.5 py-0.5 rounded font-bold uppercase ${
                      hoveredPhc.riskLevel === 'critical'
                        ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                        : hoveredPhc.riskLevel === 'warning'
                        ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                        : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                    }`}
                  >
                    {hoveredPhc.riskLevel}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-300">
                  <div>
                    <span className="text-slate-400">District:</span> {hoveredPhc.district}
                  </div>
                  <div>
                    <span className="text-slate-400">AI Health:</span>{' '}
                    <strong className={hoveredPhc.aiHealthScore < 50 ? 'text-rose-400' : 'text-emerald-400'}>
                      {hoveredPhc.aiHealthScore}%
                    </strong>
                  </div>
                  <div>
                    <span className="text-slate-400">Daily Load:</span> {hoveredPhc.patientCountToday} pts
                  </div>
                  <div>
                    <span className="text-slate-400">Bed Occupancy:</span> {hoveredPhc.bedCapacity.occupancyRate}%
                  </div>
                </div>

                {hoveredPhc.activeSurgeNotice && (
                  <div className="mt-2 text-[10px] text-rose-300 bg-rose-950/60 p-1.5 rounded border border-rose-800/40">
                    {hoveredPhc.activeSurgeNotice}
                  </div>
                )}

                <div className="mt-2 pt-1 border-t border-slate-800 text-[10px] text-teal-400 font-semibold flex items-center gap-1">
                  <span>Click node to open facility dossier</span>
                  <ArrowUpRight className="w-3 h-3" />
                </div>
              </div>
            )}

            {/* Legend */}
            <div className="absolute bottom-3 right-3 bg-slate-900/90 backdrop-blur-md border border-slate-800 px-3 py-2 rounded-xl text-[11px] flex items-center gap-4 text-slate-300">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 inline-block"></span>
                <span>Healthy ({phcs.filter((p) => p.riskLevel === 'healthy').length})</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400 inline-block"></span>
                <span>Warning ({phcs.filter((p) => p.riskLevel === 'warning').length})</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500 inline-block animate-pulse"></span>
                <span>Critical ({phcs.filter((p) => p.riskLevel === 'critical').length})</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
