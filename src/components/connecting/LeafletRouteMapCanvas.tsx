'use client';

import React, { useCallback, useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Compass, Minus, Plus } from 'lucide-react';
import type { ConnectingRoutePlan } from '@/lib/connecting-routes-data';
import type { LiveTrainStatus, RouteStop } from '@/lib/types';
import { cn } from '@/lib/utils';

export interface FocusedRouteStop {
  leg: 1 | 2;
  stationCode: string;
}

interface LeafletRouteMapCanvasProps {
  activeRoute: ConnectingRoutePlan;
  isDark: boolean;
  focusedStop: FocusedRouteStop | null;
  onSelectStop: (stop: FocusedRouteStop | null) => void;
  isFullscreen?: boolean;
}

const LIGHT_BASE_TILE_URL =
  'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}';
const LIGHT_REF_TILE_URL =
  'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Reference/MapServer/tile/{z}/{y}/{x}';
const DARK_BASE_TILE_URL =
  'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}';
const DARK_REF_TILE_URL =
  'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}';

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function formatDelayBadgeHtml(status: LiveTrainStatus, isDark: boolean): string {
  const isOnTime = status.state === 'ON_TIME' || status.delayMinutes === 0;
  const bg = isOnTime
    ? isDark
      ? 'rgba(16,185,129,0.18)'
      : '#ECFDF5'
    : isDark
      ? 'rgba(245,158,11,0.18)'
      : '#FFF7ED';
  const border = isOnTime
    ? isDark
      ? 'rgba(52,211,153,0.4)'
      : '#A7F3D0'
    : isDark
      ? 'rgba(251,191,36,0.4)'
      : '#FED7AA';
  const text = isOnTime
    ? isDark
      ? '#6EE7B7'
      : '#047857'
    : isDark
      ? '#FCD34D'
      : '#C2410C';
  const dot = isOnTime ? '#10B981' : '#EA580C';
  const headline = isOnTime ? 'On Time' : `Delayed ${status.delayMinutes}m`;

  return `
    <div style="margin-top:8px;padding:6px 8px;border-radius:8px;background:${bg};border:1px solid ${border};color:${text};font-size:11px;line-height:1.35;">
      <div style="display:flex;align-items:center;gap:5px;font-weight:700;">
        <span style="display:inline-block;width:6px;height:6px;border-radius:9999px;background:${dot};flex-shrink:0;"></span>
        <span>${escapeHtml(headline)} · ${escapeHtml(status.reason)}</span>
      </div>
    </div>
  `;
}

function buildStopPopupHtml(params: {
  stop: RouteStop;
  roleLabel: string;
  roleAccent: string;
  trainLabel: string;
  originCode: string;
  liveStatus: LiveTrainStatus;
  isDark: boolean;
  hubExtra?: {
    leg1Arrival: string;
    leg2Departure: string;
    bufferDuration: string;
    effectiveBufferMinutes: number;
    bufferPlatform: string;
    leg2Status: LiveTrainStatus;
  };
}): string {
  const { stop, roleLabel, roleAccent, trainLabel, originCode, liveStatus, isDark, hubExtra } =
    params;

  const titleColor = isDark ? '#F8FAFC' : '#0B1F47';
  const mutedColor = isDark ? '#94A3B8' : '#435574';
  const dividerColor = isDark ? 'rgba(148,197,255,0.14)' : '#E2E8F0';
  const chipBg = isDark ? 'rgba(30,41,59,0.9)' : '#F4F7FC';

  const scheduleLine = hubExtra
    ? `Arr ${escapeHtml(hubExtra.leg1Arrival)} · Dep ${escapeHtml(hubExtra.leg2Departure)}`
    : stop.arrivalTime && stop.departureTime
      ? `Arr ${escapeHtml(stop.arrivalTime)} · Dep ${escapeHtml(stop.departureTime)}`
      : stop.departureTime
        ? `Dep ${escapeHtml(stop.departureTime)} (Origin)`
        : `Arr ${escapeHtml(stop.arrivalTime ?? '--')}`;

  const haltText = hubExtra
    ? `${hubExtra.effectiveBufferMinutes}m live buffer (planned ${escapeHtml(hubExtra.bufferDuration)})`
    : stop.haltMinutes > 0
      ? `${stop.haltMinutes}m halt`
      : stop.arrivalTime === null
        ? 'Origin station'
        : 'Final terminus';

  const platformText = hubExtra ? hubExtra.bufferPlatform : stop.platform;

  return `
    <div style="padding:12px 13px;font-family:inherit;">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding-right:16px;">
        <span style="font-size:10px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;color:${roleAccent};">
          ${escapeHtml(roleLabel)}
        </span>
        <span style="font-size:10px;font-weight:600;padding:2px 6px;border-radius:6px;background:${chipBg};color:${titleColor};font-variant-numeric:tabular-nums;">
          ${escapeHtml(platformText)}
        </span>
      </div>

      <div style="margin-top:4px;font-size:13.5px;font-weight:800;color:${titleColor};line-height:1.25;">
        ${escapeHtml(stop.stationName)} <span style="font-weight:600;color:${mutedColor};">(${escapeHtml(stop.stationCode)})</span>
      </div>
      <div style="margin-top:2px;font-size:11px;color:${mutedColor};">
        ${escapeHtml(trainLabel)}
      </div>

      <div style="margin-top:8px;padding-top:8px;border-top:1px solid ${dividerColor};display:grid;grid-template-columns:1fr;gap:4px;font-size:11.5px;font-variant-numeric:tabular-nums;">
        <div style="display:flex;justify-content:space-between;gap:8px;">
          <span style="color:${mutedColor};">Schedule</span>
          <span style="font-weight:700;color:${titleColor};">${scheduleLine}</span>
        </div>
        <div style="display:flex;justify-content:space-between;gap:8px;">
          <span style="color:${mutedColor};">${hubExtra ? 'Transfer Buffer' : 'Halt'}</span>
          <span style="font-weight:600;color:${titleColor};">${escapeHtml(haltText)}</span>
        </div>
        <div style="display:flex;justify-content:space-between;gap:8px;">
          <span style="color:${mutedColor};">From ${escapeHtml(originCode)}</span>
          <span style="font-weight:600;color:${titleColor};">${escapeHtml(stop.elapsedFromOrigin)} · ${stop.distanceKm.toLocaleString('en-IN')} km</span>
        </div>
      </div>

      ${formatDelayBadgeHtml(liveStatus, isDark)}
      ${hubExtra ? formatDelayBadgeHtml(hubExtra.leg2Status, isDark) : ''}
    </div>
  `;
}

function createStopDivIcon(options: {
  variant: 'origin' | 'hub' | 'destination' | 'stop-leg1' | 'stop-leg2';
  code: string;
  isDark: boolean;
  isFocused: boolean;
}): L.DivIcon {
  const { variant, code, isDark, isFocused } = options;
  const centerFill = isDark ? '#0E1A33' : '#FFFFFF';
  const labelBg = isDark ? 'rgba(6, 13, 31, 0.92)' : 'rgba(255, 255, 255, 0.96)';
  const labelBorder = isDark ? 'rgba(148, 197, 255, 0.28)' : '#CBD5E1';
  const labelText = isDark ? '#F8FAFC' : '#0B1F47';

  if (variant === 'hub') {
    const emerald = isDark ? '#34D399' : '#059669';
    const ringBg = isDark ? 'rgba(52, 211, 153, 0.24)' : 'rgba(5, 150, 105, 0.20)';
    return L.divIcon({
      className: 'bharat-rail-div-icon',
      iconSize: [28, 28],
      iconAnchor: [14, 14],
      popupAnchor: [0, -14],
      html: `
        <div style="position:relative;width:28px;height:28px;display:flex;align-items:center;justify-content:center;">
          <span class="animate-radar-ripple" style="position:absolute;inset:2px;border-radius:9999px;background:${ringBg};"></span>
          <span style="position:relative;width:15px;height:15px;border-radius:9999px;background:${emerald};border:3px solid ${centerFill};box-shadow:0 2px 8px rgba(0,0,0,0.35);"></span>
          <span style="position:absolute;left:26px;top:50%;transform:translateY(-50%);white-space:nowrap;padding:2px 7px;border-radius:9999px;font-size:10.5px;font-weight:800;letter-spacing:0.02em;background:${emerald};color:${isDark ? '#060D1F' : '#FFFFFF'};box-shadow:0 3px 10px rgba(0,0,0,0.22);">
            HUB · ${escapeHtml(code)}
          </span>
        </div>
      `,
    });
  }

  if (variant === 'origin' || variant === 'destination') {
    const stroke = variant === 'origin' ? '#1D5BFF' : '#EA580C';
    const ringShadow = isFocused
      ? `0 0 0 5px ${variant === 'origin' ? 'rgba(29,91,255,0.28)' : 'rgba(234,88,12,0.28)'}`
      : '0 2px 8px rgba(0,0,0,0.28)';
    return L.divIcon({
      className: 'bharat-rail-div-icon',
      iconSize: [22, 22],
      iconAnchor: [11, 11],
      popupAnchor: [0, -12],
      html: `
        <div style="position:relative;width:22px;height:22px;display:flex;align-items:center;justify-content:center;">
          <span style="width:14px;height:14px;border-radius:9999px;background:${centerFill};border:3.5px solid ${stroke};box-shadow:${ringShadow};"></span>
          <span style="position:absolute;left:20px;top:50%;transform:translateY(-50%);white-space:nowrap;padding:2px 7px;border-radius:9999px;font-size:10.5px;font-weight:700;background:${labelBg};border:1px solid ${labelBorder};color:${labelText};box-shadow:0 2px 8px rgba(0,0,0,0.14);">
            ${escapeHtml(code)}
          </span>
        </div>
      `,
    });
  }

  const stopStroke = variant === 'stop-leg1' ? '#1D5BFF' : '#EA580C';
  const dotSize = isFocused ? 13 : 10;
  const focusHalo = isFocused
    ? `0 0 0 5px ${variant === 'stop-leg1' ? 'rgba(29,91,255,0.28)' : 'rgba(234,88,12,0.28)'}`
    : '0 1px 4px rgba(0,0,0,0.25)';

  return L.divIcon({
    className: 'bharat-rail-div-icon',
    iconSize: [18, 18],
    iconAnchor: [9, 9],
    popupAnchor: [0, -10],
    html: `
      <div style="position:relative;width:18px;height:18px;display:flex;align-items:center;justify-content:center;">
        <span style="width:${dotSize}px;height:${dotSize}px;border-radius:9999px;background:${centerFill};border:2.5px solid ${stopStroke};box-shadow:${focusHalo};transition:all 150ms ease;"></span>
        ${
          isFocused
            ? `<span style="position:absolute;left:18px;top:50%;transform:translateY(-50%);white-space:nowrap;padding:1.5px 6px;border-radius:9999px;font-size:10px;font-weight:700;background:${labelBg};border:1px solid ${stopStroke};color:${labelText};box-shadow:0 2px 8px rgba(0,0,0,0.18);">${escapeHtml(code)}</span>`
            : ''
        }
      </div>
    `,
  });
}

export const LeafletRouteMapCanvas: React.FC<LeafletRouteMapCanvasProps> = ({
  activeRoute,
  isDark,
  focusedStop,
  onSelectStop,
  isFullscreen = false,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const refLayerRef = useRef<L.TileLayer | null>(null);
  const routeLayerRef = useRef<L.LayerGroup | null>(null);
  const markersByKeyRef = useRef<Map<string, L.Marker>>(new Map());
  const prevRouteIdRef = useRef<string | null>(null);

  const getRouteBounds = useCallback((route: ConnectingRoutePlan): L.LatLngBounds => {
    const coords: L.LatLngExpression[] = [
      ...route.leg1.stops.map((s) => [s.lat, s.lng] as L.LatLngTuple),
      ...route.leg2.stops.map((s) => [s.lat, s.lng] as L.LatLngTuple),
    ];
    return L.latLngBounds(coords);
  }, []);

  // Initialize Leaflet map instance once on mount
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      zoomControl: false,
      attributionControl: true,
      scrollWheelZoom: true,
    });

    const tileLayer = L.tileLayer(isDark ? DARK_BASE_TILE_URL : LIGHT_BASE_TILE_URL, {
      attribution: '&copy; Esri, HERE, Garmin, OpenStreetMap',
      maxZoom: 16,
      minZoom: 4,
    }).addTo(map);

    const refLayer = L.tileLayer(isDark ? DARK_REF_TILE_URL : LIGHT_REF_TILE_URL, {
      maxZoom: 16,
      minZoom: 4,
      opacity: 0.9,
    }).addTo(map);

    const routeGroup = L.layerGroup().addTo(map);

    map.attributionControl.setPrefix(false);
    map.fitBounds(getRouteBounds(activeRoute), { padding: [46, 46] });

    mapRef.current = map;
    tileLayerRef.current = tileLayer;
    refLayerRef.current = refLayer;
    routeLayerRef.current = routeGroup;
    prevRouteIdRef.current = activeRoute.id;

    const resizeObserver = new ResizeObserver(() => {
      map.invalidateSize({ pan: false });
    });
    resizeObserver.observe(containerRef.current);

    return () => {
      resizeObserver.disconnect();
      map.remove();
      mapRef.current = null;
      tileLayerRef.current = null;
      refLayerRef.current = null;
      routeLayerRef.current = null;
      markersByKeyRef.current.clear();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Swap tile theme cleanly when toggling Light <-> Dark
  useEffect(() => {
    if (tileLayerRef.current) {
      tileLayerRef.current.setUrl(isDark ? DARK_BASE_TILE_URL : LIGHT_BASE_TILE_URL);
    }
    if (refLayerRef.current) {
      refLayerRef.current.setUrl(isDark ? DARK_REF_TILE_URL : LIGHT_REF_TILE_URL);
    }
  }, [isDark]);

  // Invalidate map size when toggling fullscreen modal
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const timer = window.setTimeout(() => {
      map.invalidateSize();
      map.fitBounds(getRouteBounds(activeRoute), { padding: [46, 46] });
    }, 120);
    return () => window.clearTimeout(timer);
  }, [isFullscreen, activeRoute, getRouteBounds]);

  // Render polylines & interactive stop markers for activeRoute
  useEffect(() => {
    const map = mapRef.current;
    const layerGroup = routeLayerRef.current;
    if (!map || !layerGroup) return;

    layerGroup.clearLayers();
    markersByKeyRef.current.clear();

    const leg1LatLngs: L.LatLngTuple[] = activeRoute.leg1.stops.map((s) => [s.lat, s.lng]);
    const leg2LatLngs: L.LatLngTuple[] = activeRoute.leg2.stops.map((s) => [s.lat, s.lng]);

    const casingColor = isDark ? '#060D1F' : '#FFFFFF';

    // Leg 1: Vande Bharat Cobalt (#1D5BFF)
    L.polyline(leg1LatLngs, {
      color: casingColor,
      weight: 7,
      opacity: 0.72,
      lineCap: 'round',
      lineJoin: 'round',
    }).addTo(layerGroup);

    L.polyline(leg1LatLngs, {
      color: '#1D5BFF',
      weight: 4,
      opacity: 0.96,
      lineCap: 'round',
      lineJoin: 'round',
    }).addTo(layerGroup);

    // Leg 2: Saffron (#EA580C)
    L.polyline(leg2LatLngs, {
      color: casingColor,
      weight: 7,
      opacity: 0.72,
      lineCap: 'round',
      lineJoin: 'round',
    }).addTo(layerGroup);

    L.polyline(leg2LatLngs, {
      color: '#EA580C',
      weight: 4,
      opacity: 0.96,
      lineCap: 'round',
      lineJoin: 'round',
    }).addTo(layerGroup);

    // Render Leg 1 stops (except the transfer hub which gets the unified Hub marker)
    activeRoute.leg1.stops.forEach((stop, index) => {
      const isLast = index === activeRoute.leg1.stops.length - 1;
      if (isLast && stop.stationCode === activeRoute.hubStationCode) return;

      const isOrigin = index === 0;
      const isFocused =
        focusedStop?.leg === 1 && focusedStop.stationCode === stop.stationCode;

      const marker = L.marker([stop.lat, stop.lng], {
        icon: createStopDivIcon({
          variant: isOrigin ? 'origin' : 'stop-leg1',
          code: stop.stationCode,
          isDark,
          isFocused,
        }),
        zIndexOffset: isOrigin ? 400 : isFocused ? 500 : 200,
      }).addTo(layerGroup);

      marker.bindPopup(
        buildStopPopupHtml({
          stop,
          roleLabel: isOrigin ? 'Origin · Leg 1' : 'Leg 1 Stop',
          roleAccent: isDark ? '#60A5FA' : '#1D5BFF',
          trainLabel: `${activeRoute.leg1.trainNumber} ${activeRoute.leg1.trainName}`,
          originCode: activeRoute.leg1.fromStation,
          liveStatus: activeRoute.leg1.liveStatus,
          isDark,
        }),
        { closeButton: true, offset: [0, -2] }
      );

      marker.on('mouseover', () => {
        marker.openPopup();
      });
      marker.on('click', () => {
        onSelectStop({ leg: 1, stationCode: stop.stationCode });
        marker.openPopup();
      });

      markersByKeyRef.current.set(`1:${stop.stationCode}`, marker);
    });

    // Render Unified Transfer Hub Marker
    const hubLeg1Stop =
      activeRoute.leg1.stops[activeRoute.leg1.stops.length - 1] ?? {
        stationCode: activeRoute.hubStationCode,
        stationName: activeRoute.hubStationName,
        lat: activeRoute.hubPoint.lat,
        lng: activeRoute.hubPoint.lng,
        arrivalTime: activeRoute.leg1.arrivalTime,
        departureTime: activeRoute.leg2.departureTime,
        haltMinutes: activeRoute.bufferMinutes,
        distanceKm: activeRoute.leg1DistanceKm,
        platform: activeRoute.bufferPlatform,
        elapsedFromOrigin: activeRoute.leg1.duration,
      };

    const isHubFocused = focusedStop?.stationCode === activeRoute.hubStationCode;

    const hubMarker = L.marker([hubLeg1Stop.lat, hubLeg1Stop.lng], {
      icon: createStopDivIcon({
        variant: 'hub',
        code: activeRoute.hubStationCode,
        isDark,
        isFocused: isHubFocused,
      }),
      zIndexOffset: 650,
    }).addTo(layerGroup);

    hubMarker.bindPopup(
      buildStopPopupHtml({
        stop: hubLeg1Stop,
        roleLabel: 'Transfer Hub',
        roleAccent: isDark ? '#34D399' : '#059669',
        trainLabel: `${activeRoute.leg1.trainNumber} → ${activeRoute.leg2.trainNumber}`,
        originCode: activeRoute.leg1.fromStation,
        liveStatus: activeRoute.leg1.liveStatus,
        isDark,
        hubExtra: {
          leg1Arrival: activeRoute.leg1.arrivalTime,
          leg2Departure: activeRoute.leg2.departureTime,
          bufferDuration: activeRoute.bufferDuration,
          effectiveBufferMinutes: activeRoute.effectiveBufferMinutes,
          bufferPlatform: activeRoute.bufferPlatform,
          leg2Status: activeRoute.leg2.liveStatus,
        },
      }),
      { closeButton: true, offset: [0, -2] }
    );

    hubMarker.on('mouseover', () => {
      hubMarker.openPopup();
    });
    hubMarker.on('click', () => {
      onSelectStop({ leg: 1, stationCode: activeRoute.hubStationCode });
      hubMarker.openPopup();
    });

    markersByKeyRef.current.set(`1:${activeRoute.hubStationCode}`, hubMarker);
    markersByKeyRef.current.set(`2:${activeRoute.hubStationCode}`, hubMarker);

    // Render Leg 2 stops (except the starting transfer hub)
    activeRoute.leg2.stops.forEach((stop, index) => {
      if (index === 0 && stop.stationCode === activeRoute.hubStationCode) return;

      const isDestination = index === activeRoute.leg2.stops.length - 1;
      const isFocused =
        focusedStop?.leg === 2 && focusedStop.stationCode === stop.stationCode;

      const marker = L.marker([stop.lat, stop.lng], {
        icon: createStopDivIcon({
          variant: isDestination ? 'destination' : 'stop-leg2',
          code: stop.stationCode,
          isDark,
          isFocused,
        }),
        zIndexOffset: isDestination ? 400 : isFocused ? 500 : 200,
      }).addTo(layerGroup);

      marker.bindPopup(
        buildStopPopupHtml({
          stop,
          roleLabel: isDestination ? 'Destination · Leg 2' : 'Leg 2 Stop',
          roleAccent: isDark ? '#FB923C' : '#EA580C',
          trainLabel: `${activeRoute.leg2.trainNumber} ${activeRoute.leg2.trainName}`,
          originCode: activeRoute.leg2.fromStation,
          liveStatus: activeRoute.leg2.liveStatus,
          isDark,
        }),
        { closeButton: true, offset: [0, -2] }
      );

      marker.on('mouseover', () => {
        marker.openPopup();
      });
      marker.on('click', () => {
        onSelectStop({ leg: 2, stationCode: stop.stationCode });
        marker.openPopup();
      });

      markersByKeyRef.current.set(`2:${stop.stationCode}`, marker);
    });

    // Smoothly fly bounds when active route switches
    if (prevRouteIdRef.current !== activeRoute.id) {
      prevRouteIdRef.current = activeRoute.id;
      map.flyToBounds(getRouteBounds(activeRoute), {
        padding: [46, 46],
        duration: 0.7,
      });
    }
  }, [activeRoute, isDark, focusedStop, onSelectStop, getRouteBounds]);

  // Smoothly fly to focused stop when selected from left accordion
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !focusedStop) return;
    const key = `${focusedStop.leg}:${focusedStop.stationCode}`;
    const marker = markersByKeyRef.current.get(key);
    if (!marker) return;

    const targetLatLng = marker.getLatLng();
    map.flyTo(targetLatLng, Math.max(map.getZoom(), 7), { duration: 0.6 });
    marker.openPopup();
  }, [focusedStop]);

  const handleZoomIn = () => {
    mapRef.current?.zoomIn();
  };

  const handleZoomOut = () => {
    mapRef.current?.zoomOut();
  };

  const handleRecenter = () => {
    onSelectStop(null);
    mapRef.current?.closePopup();
    mapRef.current?.flyToBounds(getRouteBounds(activeRoute), {
      padding: [46, 46],
      duration: 0.65,
    });
  };

  return (
    <div className="bharat-rail-map relative h-full w-full">
      <div ref={containerRef} className="h-full w-full" />

      {/* Custom Map Zoom & Recenter Controls */}
      <div
        className={cn(
          'absolute top-3 right-3 z-[400] flex flex-col rounded-xl border shadow-md overflow-hidden backdrop-blur-md',
          isDark
            ? 'bg-[#0E1A33]/92 border-[#94C5FF]/20 text-[#F8FAFC]'
            : 'bg-white/95 border-[#DCE5F2] text-[#0B2559]'
        )}
      >
        <button
          type="button"
          onClick={handleZoomIn}
          aria-label="Zoom in"
          title="Zoom in"
          className={cn(
            'flex h-8 w-8 items-center justify-center border-b transition-colors cursor-pointer',
            isDark
              ? 'border-[#94C5FF]/15 hover:bg-white/10'
              : 'border-[#DCE5F2] hover:bg-[#F4F7FC]'
          )}
        >
          <Plus size={15} />
        </button>
        <button
          type="button"
          onClick={handleZoomOut}
          aria-label="Zoom out"
          title="Zoom out"
          className={cn(
            'flex h-8 w-8 items-center justify-center border-b transition-colors cursor-pointer',
            isDark
              ? 'border-[#94C5FF]/15 hover:bg-white/10'
              : 'border-[#DCE5F2] hover:bg-[#F4F7FC]'
          )}
        >
          <Minus size={15} />
        </button>
        <button
          type="button"
          onClick={handleRecenter}
          aria-label="Recenter route"
          title="Recenter route"
          className={cn(
            'flex h-8 w-8 items-center justify-center transition-colors cursor-pointer',
            isDark ? 'hover:bg-white/10 text-[#F5C451]' : 'hover:bg-[#F4F7FC] text-[#1D5BFF]'
          )}
        >
          <Compass size={15} />
        </button>
      </div>

      {/* Floating Legend */}
      <div
        className={cn(
          'pointer-events-none absolute bottom-3 left-3 z-[400] max-w-[calc(100%-6rem)] rounded-xl border px-3 py-2 text-[11px] font-medium backdrop-blur-md shadow-sm',
          isDark
            ? 'bg-[#0E1A33]/90 border-[#94C5FF]/20 text-slate-200'
            : 'bg-white/92 border-[#DCE5F2] text-[#435574]'
        )}
      >
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="inline-flex items-center gap-1.5 font-semibold">
            <span className="h-2 w-4 rounded-full bg-[#1D5BFF]" />
            <span>Leg 1</span>
          </span>
          <span className="inline-flex items-center gap-1.5 font-semibold">
            <span
              className={cn(
                'h-2.5 w-2.5 rounded-full',
                isDark ? 'bg-[#34D399]' : 'bg-[#059669]'
              )}
            />
            <span>Transfer Hub</span>
          </span>
          <span className="inline-flex items-center gap-1.5 font-semibold">
            <span className="h-2 w-4 rounded-full bg-[#EA580C]" />
            <span>Leg 2</span>
          </span>
          <span className={cn('hidden sm:inline', isDark ? 'text-slate-400' : 'text-slate-500')}>
            · Click any stop for schedule &amp; delay info
          </span>
        </div>
      </div>
    </div>
  );
};

export default LeafletRouteMapCanvas;
