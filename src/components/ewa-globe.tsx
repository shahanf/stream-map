"use client";

import React from "react";
import { motion } from "motion/react";
import dynamic from "next/dynamic";
import { usArcs } from "@/data/us-arcs";
// import { londonArcs } from "@/data/london-arcs"; // Hidden for now — data still exists
import type { GlobeConfig } from "@/components/ui/globe";

const World = dynamic(
  () => import("@/components/ui/globe").then((m) => m.World),
  { ssr: false }
);

const EWA_PRIMARY = "#AC94F4";

const globeConfig: GlobeConfig = {
  pointSize: 4,
  globeColor: "#1a0b2e",
  showAtmosphere: true,
  atmosphereColor: EWA_PRIMARY,
  atmosphereAltitude: 0.15,
  emissive: "#1a0b2e",
  emissiveIntensity: 0.15,
  shininess: 0.9,
  polygonColor: "rgba(255, 255, 255, 0.6)",
  ambientLight: EWA_PRIMARY,
  directionalLeftLight: "#ffffff",
  directionalTopLight: "#ffffff",
  pointLight: EWA_PRIMARY,
  arcTime: 4000,
  arcLength: 0.9,
  rings: 1,
  maxRings: 3,
  // Default view on load: Americas centered, zoomed in (US prominent, N/S America in frame)
  initialPosition: { lat: 32, lng: -97 },
  initialAltitude: 1.3,
  autoRotate: false,
  autoRotateSpeed: 0.2,
  // Hub cities shown as point markers on the globe
  hubs: [
    { lat: 38.8977, lng: -77.0716, label: "Rosslyn, VA (HQ)", color: "#AC94F4" },
    { lat: 40.7127, lng: -74.0134, label: "NYC, NY (Spring Street)", color: "#d8c8fa" },
    // { lat: 51.5074, lng: -0.1278, label: "London, England (The Garage)", color: "#ef4444" }, // Hidden for now
  ],
};

export function EwaGlobe() {
  return (
    <div className="flex flex-col h-screen dark:bg-black bg-white relative w-full overflow-hidden">
      {/* Title — compact, sits above the globe */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1 }}
        className="relative z-20 shrink-0 pt-8 pb-2 px-4"
      >
        <h2 className="text-center text-2xl md:text-4xl font-bold text-black dark:text-white">
          The Stream Impact: Coast to Coast
        </h2>
        <p className="text-center text-lg md:text-xl font-normal text-neutral-700 dark:text-neutral-200 max-w-md mt-2 mx-auto">
          Backed by Real Data. True Financial Wellbeing.
          <br />
          Adoption across the US.
        </p>
      </motion.div>

      {/* Globe — fills remaining viewport height */}
      <div className="relative flex-1 w-full overflow-hidden">
        <div
          className="absolute w-full bottom-0 inset-x-0 h-40 bg-gradient-to-b pointer-events-none select-none from-transparent dark:to-black to-white z-40"
          aria-hidden
        />
        <div className="absolute inset-0 z-10">
          <World data={usArcs} londonData={[]} globeConfig={globeConfig} />
        </div>
      </div>
    </div>
  );
}
