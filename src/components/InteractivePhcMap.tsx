import React, { useEffect, useRef, useState, useMemo } from 'react';
import L from 'leaflet';
import { PHC, RedistributionPlan, RiskLevel } from '../types';
import {
  MapPin,
  Layers,
  Maximize2,
  Minimize2,
  Navigation,
  Activity,
  AlertTriangle,
  Pill,
  BedDouble,
  ArrowUpRight,
  Truck,
  RotateCcw,
  Sparkles,
  Search,
  Filter
} from 'lucide-react';

interface InteractivePhcMapProps {
  phcs: PHC[];
  redistributions: RedistributionPlan[];
  selectedPhcId?: string;
  onSelectPhc: (id: string) => void;
  onOpenPhcDetail?: (id: string) => void;
  onOpenRedistribution?: () => void;
  height?: string;
}

export const InteractivePhcMap: React.FC<InteractivePhcMapProps> = ({
  phcs,
  redistributions,
  selectedPhcId,
  onSelectPhc,
  onOpenPhcDetail,
  onOpenRedistribution,
  height = '520px'
}) => {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersGroupRef = useRef<L.LayerGroup | null>(null);
  const corridorsGroupRef = useRef<L.LayerGroup | null>(null);
  const heatCirclesGroupRef = useRef<L.LayerGroup | null>(null);

  const [filterRisk, setFilterRisk] = useState<'all' | 'critical' | 'warning' | 'healthy'>('all');
  const [selectedDistrict, setSelectedDistrict] = useState<string>('all');
  const [showCorridors, setShowCorridors] = useState<boolean>(true);
  const [showOutbreakRadius, setShowOutbreakRadius] = useState<boolean>(true);
  const [tileTheme, setTileTheme] = useState<'dark' | 'voyager' | 'osm'>('dark');
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activePhcHover, setActivePhcHover] = useState<PHC | null>(null);

  // Distinct districts list
  const districts = useMemo(() => {
    const set = new Set(phcs.map((p) => p.district));
    return Array.from(set).sort();
  }, [phcs]);

  // Filtered PHCs based on user selection
  const filteredPhcs = useMemo(() => {
    return phcs.filter((p) => {
      if (filterRisk !== 'all' && p.riskLevel !== filterRisk) return false;
      if (selectedDistrict !== 'all' && p.district !== selectedDistrict) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesName = p.name.toLowerCase().includes(q);
        const matchesDistrict = p.district.toLowerCase().includes(q);
        const matchesCode = p.code.toLowerCase().includes(q);
        if (!matchesName && !matchesDistrict && !matchesCode) return false;
      }
      return true;
    });
  }, [phcs, filterRisk, selectedDistrict, searchQuery]);

  // Tile layer URLs
  const tileUrls = {
    dark: 'https://{s}.basemaps.cartocdn.com/rastertiles/dark_all/{z}/{x}/{y}{r}.png',
    voyager: 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager_labels_under/{z}/{x}/{y}{r}.png',
    osm: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'
  };

  const tileAttributions = {
    dark: '&copy; <a href="https://carto.com/">CARTO</a> DarkMatter &bull; &copy; OpenStreetMap',
    voyager: '&copy; <a href="https://carto.com/">CARTO</a> Voyager &bull; &copy; OpenStreetMap',
    osm: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
  };

  // Helper to create HTML Leaflet icon based on PHC risk level
  const createMarkerIcon = (phc: PHC, isSelected: boolean) => {
    const isCritical = phc.riskLevel === 'critical';
    const isWarning = phc.riskLevel === 'warning';

    // Color codes
    const colorBg = isCritical ? '#f43f5e' : isWarning ? '#f59e0b' : '#10b981';
    const colorShadow = isCritical ? 'rgba(244, 63, 94, 0.6)' : isWarning ? 'rgba(245, 158, 11, 0.5)' : 'rgba(16, 185, 129, 0.4)';
    const size = isSelected ? 34 : isCritical ? 28 : 22;

    const pulseHtml = isCritical || isSelected
      ? `<div style="position: absolute; inset: -8px; border-radius: 9999px; background: ${colorShadow}; opacity: 0.75; animation: ping 1.8s cubic-bezier(0, 0, 0.2, 1) infinite;"></div>`
      : '';

    const labelText = phc.name.split('(')[0].replace('PHC ', '').trim();

    return L.divIcon({
      className: 'custom-phc-marker',
      iconSize: [size, size],
      iconAnchor: [size / 2, size / 2],
      popupAnchor: [0, -size / 2 - 6],
      html: `
        <div style="position: relative; width: ${size}px; height: ${size}px; display: flex; align-items: center; justify-content: center; cursor: pointer;">
          ${pulseHtml}
          <div style="
            position: relative;
            width: ${size}px;
            height: ${size}px;
            border-radius: 9999px;
            background: #090d16;
            border: ${isSelected ? '3px' : '2px'} solid ${colorBg};
            display: flex;
            align-items: center;
            justify-content: center;
            box-shadow: 0 4px 14px ${colorShadow};
            transition: transform 0.2s;
          ">
            <div style="
              width: ${isSelected ? '12px' : isCritical ? '10px' : '8px'};
              height: ${isSelected ? '12px' : isCritical ? '10px' : '8px'};
              border-radius: 9999px;
              background: ${colorBg};
            "></div>
          </div>
          ${
            isCritical || isSelected
              ? `<div style="
                  position: absolute;
                  top: -18px;
                  left: 50%;
                  transform: translateX(-50%);
                  white-space: nowrap;
                  background: rgba(15, 23, 42, 0.9);
                  border: 1px solid ${colorBg};
                  color: #f8fafc;
                  font-size: 10px;
                  font-weight: 700;
                  padding: 1px 5px;
                  border-radius: 4px;
                  pointer-events: none;
                  box-shadow: 0 2px 4px rgba(0,0,0,0.5);
                ">${labelText}</div>`
              : ''
          }
        </div>
      `
    });
  };

  // 1. Initialize Map on mount
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    // Initial center on South India (encompassing Karnataka, Maharashtra, TN, Kerala, Telangana)
    const map = L.map(mapContainerRef.current, {
      center: [14.0, 76.5],
      zoom: 6.5,
      minZoom: 5,
      maxZoom: 15,
      zoomControl: false
    });

    // Add zoom control in top right
    L.control.zoom({ position: 'topright' }).addTo(map);

    // Initial Base Tile Layer
    const tileLayer = L.tileLayer(tileUrls[tileTheme], {
      attribution: tileAttributions[tileTheme],
      maxZoom: 18
    }).addTo(map);

    (map as any)._currentTileLayer = tileLayer;

    // Create Layer Groups for markers, corridors, and outbreak circles
    const markersGroup = L.layerGroup().addTo(map);
    const corridorsGroup = L.layerGroup().addTo(map);
    const heatCirclesGroup = L.layerGroup().addTo(map);

    markersGroupRef.current = markersGroup;
    corridorsGroupRef.current = corridorsGroup;
    heatCirclesGroupRef.current = heatCirclesGroup;
    mapInstanceRef.current = map;

    // Fix map sizing after render
    setTimeout(() => {
      map.invalidateSize();
    }, 200);

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // 2. Handle Tile Layer Theme switch
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if ((map as any)._currentTileLayer) {
      map.removeLayer((map as any)._currentTileLayer);
    }

    const newTileLayer = L.tileLayer(tileUrls[tileTheme], {
      attribution: tileAttributions[tileTheme],
      maxZoom: 18
    }).addTo(map);

    (map as any)._currentTileLayer = newTileLayer;
  }, [tileTheme]);

  // 3. Render Markers, Corridors, and Outbreak Circles
  useEffect(() => {
    const map = mapInstanceRef.current;
    const markersGroup = markersGroupRef.current;
    const corridorsGroup = corridorsGroupRef.current;
    const heatCirclesGroup = heatCirclesGroupRef.current;

    if (!map || !markersGroup || !corridorsGroup || !heatCirclesGroup) return;

    markersGroup.clearLayers();
    corridorsGroup.clearLayers();
    heatCirclesGroup.clearLayers();

    // A. Render Outbreak Circles if enabled
    if (showOutbreakRadius) {
      phcs
        .filter((p) => p.riskLevel === 'critical' || p.activeSurgeNotice)
        .forEach((phc) => {
          const circle = L.circle([phc.coordinates.lat, phc.coordinates.lng], {
            radius: 24000, // 24 km transmission radius
            color: '#f43f5e',
            fillColor: '#f43f5e',
            fillOpacity: 0.12,
            weight: 1.5,
            dashArray: '4 6'
          });
          circle.bindTooltip(
            `<div class="text-xs font-bold text-rose-300">Epidemic Surge Perimeter (24km)</div><div class="text-[10px] text-slate-300">${phc.name}</div>`,
            { sticky: true, className: 'custom-leaflet-tooltip' }
          );
          heatCirclesGroup.addLayer(circle);
        });
    }

    // B. Render Corridors (Redistribution Supply Lines)
    if (showCorridors) {
      redistributions.forEach((plan) => {
        const source = phcs.find((p) => p.id === plan.sourcePhcId);
        const dest = phcs.find((p) => p.id === plan.destPhcId);
        if (!source || !dest) return;

        const isApproved = plan.status === 'approved' || plan.status === 'in_transit';
        const isDelivered = plan.status === 'delivered';

        const latlngs: [number, number][] = [
          [source.coordinates.lat, source.coordinates.lng],
          [dest.coordinates.lat, dest.coordinates.lng]
        ];

        const polyline = L.polyline(latlngs, {
          color: isApproved ? '#10b981' : isDelivered ? '#64748b' : '#6366f1',
          weight: isApproved ? 3 : 2,
          dashArray: isApproved ? undefined : '6 8',
          opacity: 0.85
        });

        // Popup content for supply route
        const popupContent = document.createElement('div');
        popupContent.className = 'p-3 text-xs text-slate-200 min-w-[240px]';
        popupContent.innerHTML = `
          <div class="flex items-center gap-1.5 font-bold text-teal-400 border-b border-slate-700 pb-1 mb-2">
            <span class="text-sm">⚡</span>
            <span>Supply Corridor: ${plan.resourceName}</span>
          </div>
          <div class="space-y-1 text-[11px]">
            <div><span class="text-slate-400">Transfer:</span> <strong class="text-emerald-400">${plan.quantity} ${plan.unit}</strong></div>
            <div><span class="text-slate-400">Source:</span> ${source.name} (Surplus)</div>
            <div><span class="text-slate-400">Destination:</span> <strong class="text-rose-400">${dest.name}</strong></div>
            <div><span class="text-slate-400">Distance & ETA:</span> ${plan.distanceKm} km (~${plan.estimatedDeliveryMinutes} mins)</div>
            <div><span class="text-slate-400">Status:</span> <span class="uppercase font-bold ${isApproved ? 'text-emerald-400' : 'text-indigo-400'}">${plan.status}</span></div>
          </div>
        `;

        polyline.bindPopup(popupContent);
        corridorsGroup.addLayer(polyline);
      });
    }

    // C. Render PHC Markers
    filteredPhcs.forEach((phc) => {
      const isSelected = phc.id === selectedPhcId;
      const marker = L.marker([phc.coordinates.lat, phc.coordinates.lng], {
        icon: createMarkerIcon(phc, isSelected),
        zIndexOffset: isSelected ? 1000 : phc.riskLevel === 'critical' ? 500 : 100
      });

      // Hover card trigger
      marker.on('mouseover', () => {
        setActivePhcHover(phc);
      });
      marker.on('mouseout', () => {
        setActivePhcHover(null);
      });

      // Click selection
      marker.on('click', () => {
        onSelectPhc(phc.id);
      });

      // Rich Leaflet Popup
      const popupDiv = document.createElement('div');
      popupDiv.className = 'p-3.5 text-xs text-slate-100 min-w-[280px] max-w-[320px]';

      const riskBadgeClass =
        phc.riskLevel === 'critical'
          ? 'bg-rose-500/20 text-rose-400 border-rose-500/30'
          : phc.riskLevel === 'warning'
          ? 'bg-amber-500/20 text-amber-400 border-amber-500/30'
          : 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30';

      popupDiv.innerHTML = `
        <div class="flex items-start justify-between gap-2 border-b border-slate-700 pb-2 mb-2.5">
          <div>
            <div class="font-bold text-sm text-slate-100 leading-tight">${phc.name}</div>
            <div class="text-[10px] text-slate-400 mt-0.5">${phc.code} &bull; ${phc.district}, ${phc.state}</div>
          </div>
          <span class="text-[10px] uppercase font-bold px-2 py-0.5 rounded border ${riskBadgeClass}">
            ${phc.riskLevel}
          </span>
        </div>

        <div class="grid grid-cols-2 gap-2 text-[11px] mb-2.5 bg-slate-900/80 p-2 rounded-lg border border-slate-800">
          <div>
            <span class="text-slate-400 block text-[10px]">AI Health Score</span>
            <strong class="text-sm ${phc.aiHealthScore < 50 ? 'text-rose-400' : 'text-emerald-400'}">${phc.aiHealthScore}%</strong>
          </div>
          <div>
            <span class="text-slate-400 block text-[10px]">Daily Footfall</span>
            <strong class="text-sm text-slate-100">${phc.patientCountToday} <span class="text-[10px] font-normal text-slate-400">pts</span></strong>
          </div>
          <div>
            <span class="text-slate-400 block text-[10px]">Bed Occupancy</span>
            <strong class="text-sm ${phc.bedCapacity.occupancyRate > 85 ? 'text-rose-400' : 'text-slate-100'}">${phc.bedCapacity.occupancyRate}%</strong>
            <span class="text-[10px] text-slate-400">(${phc.bedCapacity.occupied}/${phc.bedCapacity.total})</span>
          </div>
          <div>
            <span class="text-slate-400 block text-[10px]">Workforce Sync</span>
            <strong class="text-sm text-slate-100">${phc.workforce.overallAttendancePct}%</strong>
          </div>
        </div>

        ${
          phc.activeSurgeNotice
            ? `<div class="mb-2.5 p-1.5 bg-rose-950/60 border border-rose-800/40 rounded text-[10px] text-rose-300 font-medium leading-tight">
                ⚠️ ${phc.activeSurgeNotice}
              </div>`
            : ''
        }

        <div class="flex items-center gap-2 pt-1 border-t border-slate-800">
          <button id="btn-view-dossier-${phc.id}" class="flex-1 py-1.5 px-2.5 rounded-lg bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-[11px] flex items-center justify-center gap-1 transition-all">
            <span>View Full Dossier</span>
            <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3"/></svg>
          </button>
        </div>
      `;

      // Attach DOM event to button inside Leaflet popup
      popupDiv.querySelector(`#btn-view-dossier-${phc.id}`)?.addEventListener('click', (e) => {
        e.stopPropagation();
        onSelectPhc(phc.id);
        if (onOpenPhcDetail) onOpenPhcDetail(phc.id);
      });

      marker.bindPopup(popupDiv, { maxWidth: 320 });
      markersGroup.addLayer(marker);
    });
  }, [filteredPhcs, selectedPhcId, redistributions, showCorridors, showOutbreakRadius]);

  // 4. Pan & Zoom when selectedPhcId changes
  useEffect(() => {
    if (!selectedPhcId || !mapInstanceRef.current) return;
    const selectedPhc = phcs.find((p) => p.id === selectedPhcId);
    if (selectedPhc) {
      mapInstanceRef.current.flyTo(
        [selectedPhc.coordinates.lat, selectedPhc.coordinates.lng],
        10,
        { duration: 1.2 }
      );
    }
  }, [selectedPhcId, phcs]);

  // Fit all markers in view
  const handleFitBounds = () => {
    if (!mapInstanceRef.current || filteredPhcs.length === 0) return;
    const bounds = L.latLngBounds(
      filteredPhcs.map((p) => [p.coordinates.lat, p.coordinates.lng])
    );
    mapInstanceRef.current.fitBounds(bounds, { padding: [40, 40], maxZoom: 10 });
  };

  // District zoom change
  const handleDistrictChange = (dist: string) => {
    setSelectedDistrict(dist);
    if (!mapInstanceRef.current) return;

    if (dist === 'all') {
      handleFitBounds();
    } else {
      const distPhcs = phcs.filter((p) => p.district === dist);
      if (distPhcs.length > 0) {
        const bounds = L.latLngBounds(
          distPhcs.map((p) => [p.coordinates.lat, p.coordinates.lng])
        );
        mapInstanceRef.current.fitBounds(bounds, { padding: [50, 50], maxZoom: 11 });
      }
    }
  };

  // Invalidate map size on toggle fullscreen
  useEffect(() => {
    if (mapInstanceRef.current) {
      setTimeout(() => {
        mapInstanceRef.current?.invalidateSize();
      }, 150);
    }
  }, [isFullscreen]);

  // Count summaries
  const healthyCount = phcs.filter((p) => p.riskLevel === 'healthy').length;
  const warningCount = phcs.filter((p) => p.riskLevel === 'warning').length;
  const criticalCount = phcs.filter((p) => p.riskLevel === 'critical').length;

  return (
    <div
      className={`relative w-full bg-slate-950 rounded-2xl border border-slate-800 overflow-hidden shadow-2xl transition-all duration-300 flex flex-col ${
        isFullscreen ? 'fixed inset-4 z-50 h-[calc(100vh-32px)]' : ''
      }`}
      style={{ height: isFullscreen ? undefined : height }}
    >
      {/* Top Map Control Bar */}
      <div className="bg-slate-900/90 backdrop-blur-md border-b border-slate-800 p-2.5 sm:p-3 flex flex-wrap items-center justify-between gap-2 z-10">
        {/* Left: Map Title & Status summary */}
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-teal-500/10 border border-teal-500/30 text-teal-400">
            <Navigation className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs sm:text-sm font-bold text-slate-100">
                Interactive National Health Grid Map
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-teal-400 font-semibold border border-slate-700">
                {filteredPhcs.length} / {phcs.length} Nodes
              </span>
            </div>
            <div className="text-[10px] text-slate-400 hidden sm:block">
              Live GPS telemetry &bull; CartoDB GIS engine &bull; Real-time risk markers
            </div>
          </div>
        </div>

        {/* Center: Search & District Select */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Quick Search */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder="Search PHC or code..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-8 pr-2.5 py-1 text-xs bg-slate-950/80 border border-slate-700 rounded-lg text-slate-200 placeholder-slate-500 focus:outline-none focus:border-teal-400 w-36 sm:w-44"
            />
          </div>

          {/* District Dropdown */}
          <select
            value={selectedDistrict}
            onChange={(e) => handleDistrictChange(e.target.value)}
            className="text-xs bg-slate-950/80 border border-slate-700 rounded-lg px-2.5 py-1 text-slate-200 focus:outline-none focus:border-teal-400"
          >
            <option value="all">All Districts ({districts.length})</option>
            {districts.map((d) => (
              <option key={d} value={d}>
                District {d} ({phcs.filter((p) => p.district === d).length})
              </option>
            ))}
          </select>
        </div>

        {/* Right Controls: Filter Toggles & Map Style */}
        <div className="flex items-center gap-1.5 flex-wrap">
          {/* Risk Filter Buttons */}
          <div className="flex items-center bg-slate-950/90 border border-slate-800 rounded-lg p-0.5 text-xs">
            <button
              onClick={() => setFilterRisk('all')}
              className={`px-2 py-0.5 rounded text-[11px] font-medium transition-all ${
                filterRisk === 'all'
                  ? 'bg-teal-500 text-slate-950 font-bold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              All ({phcs.length})
            </button>
            <button
              onClick={() => setFilterRisk('critical')}
              className={`px-2 py-0.5 rounded text-[11px] font-medium transition-all flex items-center gap-1 ${
                filterRisk === 'critical'
                  ? 'bg-rose-600 text-white font-bold'
                  : 'text-rose-400 hover:bg-rose-950/40'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse"></span>
              Critical ({criticalCount})
            </button>
            <button
              onClick={() => setFilterRisk('warning')}
              className={`px-2 py-0.5 rounded text-[11px] font-medium transition-all ${
                filterRisk === 'warning'
                  ? 'bg-amber-500 text-slate-950 font-bold'
                  : 'text-amber-400 hover:bg-amber-950/40'
              }`}
            >
              Warning ({warningCount})
            </button>
            <button
              onClick={() => setFilterRisk('healthy')}
              className={`px-2 py-0.5 rounded text-[11px] font-medium transition-all ${
                filterRisk === 'healthy'
                  ? 'bg-emerald-500 text-slate-950 font-bold'
                  : 'text-emerald-400 hover:bg-emerald-950/40'
              }`}
            >
              Healthy ({healthyCount})
            </button>
          </div>

          {/* Supply Corridors Toggle */}
          <button
            onClick={() => setShowCorridors(!showCorridors)}
            className={`p-1.5 rounded-lg border text-xs flex items-center gap-1 transition-all ${
              showCorridors
                ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40'
                : 'bg-slate-950/80 text-slate-400 border-slate-800 hover:text-slate-200'
            }`}
            title="Toggle Supply Transfer Corridors"
          >
            <Truck className="w-3.5 h-3.5" />
            <span className="hidden md:inline text-[11px]">Supply Routes</span>
          </button>

          {/* Outbreak Radius Toggle */}
          <button
            onClick={() => setShowOutbreakRadius(!showOutbreakRadius)}
            className={`p-1.5 rounded-lg border text-xs flex items-center gap-1 transition-all ${
              showOutbreakRadius
                ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                : 'bg-slate-950/80 text-slate-400 border-slate-800 hover:text-slate-200'
            }`}
            title="Toggle Surge Transmission Perimeters"
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            <span className="hidden md:inline text-[11px]">Outbreak Clusters</span>
          </button>

          {/* Tile Layer Theme Toggle */}
          <button
            onClick={() => setTileTheme(tileTheme === 'dark' ? 'voyager' : tileTheme === 'voyager' ? 'osm' : 'dark')}
            className="p-1.5 rounded-lg bg-slate-950/80 border border-slate-800 text-slate-300 hover:text-teal-400 transition-colors"
            title={`Current Tile: ${tileTheme.toUpperCase()} (Click to toggle)`}
          >
            <Layers className="w-3.5 h-3.5" />
          </button>

          {/* Fit Bounds Button */}
          <button
            onClick={handleFitBounds}
            className="p-1.5 rounded-lg bg-slate-950/80 border border-slate-800 text-slate-300 hover:text-teal-400 transition-colors"
            title="Reset Map to Fit All Facilities"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>

          {/* Fullscreen Toggle */}
          <button
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="p-1.5 rounded-lg bg-slate-950/80 border border-slate-800 text-slate-300 hover:text-teal-400 transition-colors"
            title={isFullscreen ? 'Exit Fullscreen' : 'Expand Fullscreen'}
          >
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Leaflet Map Canvas */}
      <div className="relative flex-1 w-full min-h-[300px]">
        <div ref={mapContainerRef} className="w-full h-full z-0" />

        {/* Hover Quick Card Overlay (Top Left Floating) */}
        {activePhcHover && (
          <div className="absolute top-3 left-3 bg-slate-900/95 backdrop-blur-md border border-slate-700 p-3 rounded-xl shadow-2xl max-w-xs z-10 text-xs pointer-events-none transition-all">
            <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-1.5 mb-1.5">
              <div className="font-bold text-slate-100 truncate">{activePhcHover.name}</div>
              <span
                className={`text-[9px] px-1.5 py-0.5 rounded font-bold uppercase ${
                  activePhcHover.riskLevel === 'critical'
                    ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                    : activePhcHover.riskLevel === 'warning'
                    ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                    : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                }`}
              >
                {activePhcHover.riskLevel}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-1.5 text-[11px] text-slate-300">
              <div>
                <span className="text-slate-400">District:</span> {activePhcHover.district}
              </div>
              <div>
                <span className="text-slate-400">Health Score:</span>{' '}
                <strong className={activePhcHover.aiHealthScore < 50 ? 'text-rose-400' : 'text-emerald-400'}>
                  {activePhcHover.aiHealthScore}%
                </strong>
              </div>
              <div>
                <span className="text-slate-400">Bed Occupancy:</span> {activePhcHover.bedCapacity.occupancyRate}%
              </div>
              <div>
                <span className="text-slate-400">Today's Load:</span> {activePhcHover.patientCountToday} pts
              </div>
            </div>
            <div className="mt-2 text-[10px] text-teal-400 font-semibold flex items-center gap-1">
              <span>Click node to view full dossier</span>
              <ArrowUpRight className="w-3 h-3" />
            </div>
          </div>
        )}

        {/* Legend Overlay (Bottom Left) */}
        <div className="absolute bottom-3 left-3 bg-slate-900/90 backdrop-blur-md border border-slate-800 px-3 py-2 rounded-xl text-[11px] flex flex-wrap items-center gap-3 text-slate-300 z-10 shadow-lg">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 inline-block shadow-[0_0_8px_rgba(52,211,153,0.6)]"></span>
            <span>Healthy ({healthyCount})</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400 inline-block shadow-[0_0_8px_rgba(251,191,36,0.6)]"></span>
            <span>Warning ({warningCount})</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500 inline-block animate-pulse shadow-[0_0_8px_rgba(244,63,94,0.8)]"></span>
            <span>Critical ({criticalCount})</span>
          </div>
          {showCorridors && (
            <div className="flex items-center gap-1.5 border-l border-slate-700 pl-3">
              <span className="w-4 h-0.5 bg-indigo-400 inline-block"></span>
              <span className="text-indigo-300">Supply Corridors</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
