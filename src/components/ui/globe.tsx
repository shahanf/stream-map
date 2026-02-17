"use client";

import React, { useEffect, useRef, useState, useMemo } from "react";

export interface HubCity {
  lat: number;
  lng: number;
  label: string;
  color: string;
}

export interface GlobeConfig {
  pointSize?: number;
  globeColor?: string;
  showAtmosphere?: boolean;
  atmosphereColor?: string;
  atmosphereAltitude?: number;
  emissive?: string;
  emissiveIntensity?: number;
  shininess?: number;
  polygonColor?: string;
  ambientLight?: string;
  directionalLeftLight?: string;
  directionalTopLight?: string;
  pointLight?: string;
  arcTime?: number;
  arcLength?: number;
  rings?: number;
  maxRings?: number;
  initialPosition?: { lat: number; lng: number };
  initialAltitude?: number;
  autoRotate?: boolean;
  autoRotateSpeed?: number;
  hubs?: HubCity[];
}

export interface Position {
  order: number;
  startLat: number;
  startLng: number;
  endLat: number;
  endLng: number;
  arcAlt: number;
  color: string;
}

export function World({
  globeConfig,
  data,
  londonData = [],
}: {
  globeConfig: GlobeConfig;
  data: Position[];
  londonData?: Position[];
}) {
  const globeRef = useRef<HTMLDivElement>(null);
  const [GlobeComponent, setGlobeComponent] = useState<React.ComponentType<any> | null>(null);
  const [globeJson, setGlobeJson] = useState<any>(null);
  const [mounted, setMounted] = useState(false);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });

  // Dynamically import react-globe.gl (client only)
  useEffect(() => {
    import("react-globe.gl").then((mod) => {
      setGlobeComponent(() => mod.default);
    });
    fetch("/globe.json")
      .then((r) => r.json())
      .then(setGlobeJson)
      .catch(() => null);
    setMounted(true);
  }, []);

  // Measure container via ResizeObserver — fires immediately on layout
  useEffect(() => {
    if (!globeRef.current) return;
    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        if (width > 0 && height > 0) {
          setDimensions({ width: Math.round(width), height: Math.round(height) });
        }
      }
    });
    ro.observe(globeRef.current);
    return () => ro.disconnect();
  }, []);

  // Sliding window with random bursts of activity (10–20 arcs visible)
  const BASE_VISIBLE = 12;
  const [cursor, setCursor] = useState(0);
  const [windowSize, setWindowSize] = useState(BASE_VISIBLE);

  useEffect(() => {
    if (data.length === 0) return;
    let timeout: ReturnType<typeof setTimeout>;

    const tick = () => {
      setCursor((prev) => (prev + 1) % data.length);

      const isBurst = Math.random() < 0.15;
      const isLull = !isBurst && Math.random() < 0.1;

      if (isBurst) {
        // Burst: spike to 16–20 arcs, fast pace
        setWindowSize(16 + Math.floor(Math.random() * 5));
        timeout = setTimeout(tick, 250 + Math.random() * 350);
      } else if (isLull) {
        // Lull: drop to 10, slower pace
        setWindowSize(10);
        timeout = setTimeout(tick, 1500 + Math.random() * 1500);
      } else {
        // Normal: drift toward base (12)
        setWindowSize((prev) => {
          if (prev > BASE_VISIBLE) return prev - 1;
          if (prev < BASE_VISIBLE) return prev + 1;
          return BASE_VISIBLE;
        });
        timeout = setTimeout(tick, 700 + Math.random() * 700);
      }
    };

    timeout = setTimeout(tick, 800);
    return () => clearTimeout(timeout);
  }, [data.length]);

  const visibleUsArcs = useMemo(() => {
    if (data.length === 0) return [];
    const count = Math.min(windowSize, data.length);
    const result: Position[] = [];
    for (let i = 0; i < count; i++) {
      const idx = (cursor - i + data.length) % data.length;
      result.push(data[idx]);
    }
    return result;
  }, [data, cursor, windowSize]);

  // Separate London arc cycle — slower, independent timing, 1–3 visible
  const [londonCursor, setLondonCursor] = useState(0);

  useEffect(() => {
    if (londonData.length === 0) return;
    const interval = setInterval(() => {
      setLondonCursor((prev) => (prev + 1) % londonData.length);
    }, 5000 + Math.random() * 4000);
    return () => clearInterval(interval);
  }, [londonData.length]);

  const visibleLondonArcs = useMemo(() => {
    if (londonData.length === 0) return [];
    const count = Math.min(3, londonData.length);
    const result: Position[] = [];
    for (let i = 0; i < count; i++) {
      const idx = (londonCursor - i + londonData.length) % londonData.length;
      result.push(londonData[idx]);
    }
    return result;
  }, [londonData, londonCursor]);

  // Merge both sets
  const visibleArcs = useMemo(
    () => [...visibleUsArcs, ...visibleLondonArcs],
    [visibleUsArcs, visibleLondonArcs]
  );

  // Ring data: US arcs pulse at both ends; London arcs only pulse at London origin
  const ringsData = useMemo(() => {
    const usRings = visibleUsArcs.slice(0, 4).flatMap((d) => [
      { lat: d.startLat, lng: d.startLng, color: d.color },
      { lat: d.endLat, lng: d.endLng, color: d.color },
    ]);
    const londonRings = visibleLondonArcs.slice(0, 1).map((d) => ({
      lat: d.startLat, lng: d.startLng, color: d.color,
    }));
    return [...usRings, ...londonRings];
  }, [visibleUsArcs, visibleLondonArcs]);

  // Hub city HTML labels — offset slightly east, rotated 10 degrees
  const hubs = globeConfig.hubs ?? [];
  const hubLabels = useMemo(
    () => hubs.map((h) => ({
      lat: h.lat - 3,
      lng: h.lng + (h.lng > -10 ? -7 : 7), // London shifts left, US hubs shift right
      color: h.color,
      text: h.label,
    })),
    [hubs]
  );

  // Camera setup — all hooks must be above the early return
  const initial = globeConfig.initialPosition ?? { lat: 0, lng: 0 };
  const altitude = globeConfig.initialAltitude ?? 0.92;
  const initialPov = useMemo(
    () => ({ lat: initial.lat, lng: initial.lng, altitude }),
    [initial.lat, initial.lng, altitude]
  );
  const globeInstanceRef = useRef<any>(null);

  if (!GlobeComponent || !mounted || dimensions.width === 0) {
    return <div ref={globeRef} className="w-full h-full" />;
  }

  const Globe = GlobeComponent;

  const onGlobeReady = () => {
    globeInstanceRef.current?.pointOfView(initialPov, 0);
    // Remove Earth's axial tilt — reset the scene rotation
    const scene = globeInstanceRef.current?.scene?.();
    if (scene) {
      scene.rotation.x = -10 * (Math.PI / 180);
      scene.rotation.y = 0;
      scene.rotation.z = 0;
    }
  };

  return (
    <div ref={globeRef} className="w-full h-full flex items-center justify-center">
      <Globe
        ref={globeInstanceRef}
        width={dimensions.width}
        height={dimensions.height}
        globeImageUrl=""
        backgroundColor="rgba(0,0,0,0)"
        animateIn={false}
        onGlobeReady={onGlobeReady}
        // Globe appearance
        globeMaterial={(() => {
          const THREE = require("three");
          return new THREE.MeshPhongMaterial({
            color: globeConfig.globeColor ?? "#1a0b2e",
            emissive: globeConfig.emissive ?? "#1a0b2e",
            emissiveIntensity: globeConfig.emissiveIntensity ?? 0.15,
            shininess: (globeConfig.shininess ?? 0.9) * 100,
          });
        })()}
        // Atmosphere
        showAtmosphere={globeConfig.showAtmosphere ?? true}
        atmosphereColor={globeConfig.atmosphereColor ?? "#AC94F4"}
        atmosphereAltitude={globeConfig.atmosphereAltitude ?? 0.15}
        // Country polygons from globe.json
        hexPolygonsData={globeJson?.features ?? []}
        hexPolygonResolution={3}
        hexPolygonMargin={0.7}
        hexPolygonColor={() => globeConfig.polygonColor ?? "rgba(255, 255, 255, 0.9)"}
        hexPolygonAltitude={0.01}
        // Arcs
        arcsData={visibleArcs}
        arcStartLat={(d: Position) => d.startLat}
        arcStartLng={(d: Position) => d.startLng}
        arcEndLat={(d: Position) => d.endLat}
        arcEndLng={(d: Position) => d.endLng}
        arcColor={(d: Position) => d.color}
        arcAltitude={(d: Position) => d.arcAlt}
        arcStroke={0.5}
        arcDashLength={globeConfig.arcLength ?? 0.9}
        arcDashGap={0.4}
        arcDashAnimateTime={(d: Position) => {
          // London arcs (red) travel much slower
          const isLondon = d.color === "#ef4444" || d.color === "#f87171";
          return isLondon ? 12000 : (globeConfig.arcTime ?? 4000);
        }}
        // Rings at arc endpoints
        ringsData={ringsData}
        ringLat={(d: any) => d.lat}
        ringLng={(d: any) => d.lng}
        ringColor={(d: any) => () => d.color}
        ringMaxRadius={globeConfig.maxRings ?? 3}
        ringPropagationSpeed={1.5}
        ringRepeatPeriod={(globeConfig.arcTime ?? 2000) / (globeConfig.maxRings ?? 3)}
        // Hub city HTML labels (offset east, rotated 10deg)
        htmlElementsData={hubLabels}
        htmlLat={(d: any) => d.lat}
        htmlLng={(d: any) => d.lng}
        htmlAltitude={0.02}
        htmlElement={(d: any) => {
          const el = document.createElement("div");
          el.style.color = d.color;
          const isDesktop = dimensions.width > 768;
          el.style.fontSize = isDesktop ? "18px" : "28px";
          el.style.fontWeight = "900";
          el.style.fontFamily = "system-ui, sans-serif";
          el.style.transform = "rotate(-10deg)";
          el.style.whiteSpace = "nowrap";
          el.style.textShadow = "0 0 4px rgba(0,0,0,0.8)";
          el.style.pointerEvents = "none";
          el.textContent = d.text;
          return el;
        }}
        // Camera / rotation
        pointOfView={initialPov}
        autoRotate={globeConfig.autoRotate ?? false}
        autoRotateSpeed={globeConfig.autoRotateSpeed ?? 0.5}
      />
    </div>
  );
}
