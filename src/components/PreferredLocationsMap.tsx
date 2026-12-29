import React, { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';

interface PreferredLocationsMapProps {
  locations: string[];
  isDarkMode: boolean;
}

interface Coords {
  lon: number;
  lat: number;
  name: string;
}

export const PreferredLocationsMap: React.FC<PreferredLocationsMapProps> = ({ locations, isDarkMode }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const [geoData, setGeoData] = useState<any>(null);
  const [coordsCache, setCoordsCache] = useState<Record<string, Coords>>({});
  
  // 1. Fetch World Map GeoJSON
  useEffect(() => {
    d3.json('https://raw.githubusercontent.com/holtzy/D3-graph-gallery/master/DATA/world.geojson')
      .then((data) => {
        setGeoData(data);
      })
      .catch((err) => console.error('Failed to load map data', err));
  }, []);

  // 2. Fetch Coordinates for new locations
  useEffect(() => {
    const fetchCoords = async () => {
      const newCache = { ...coordsCache };
      let updated = false;

      for (const loc of locations) {
        const key = loc.toLowerCase().trim();
        if (!newCache[key]) {
          try {
            // Respectful geocoding fetch
            const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(loc)}&limit=1`);
            const data = await res.json();
            if (data && data.length > 0) {
              newCache[key] = {
                lon: parseFloat(data[0].lon),
                lat: parseFloat(data[0].lat),
                name: loc
              };
              updated = true;
            } else {
              // Mark as not found to avoid re-fetching
              newCache[key] = { lon: 0, lat: 0, name: loc }; 
              updated = true;
            }
            // Small delay to respect API rate limits
            await new Promise(resolve => setTimeout(resolve, 500));
          } catch (e) {
            console.error('Geocoding error for', loc, e);
          }
        }
      }

      if (updated) {
        setCoordsCache(newCache);
      }
    };

    fetchCoords();
  }, [locations]);

  // 3. Render D3 Map
  useEffect(() => {
    if (!geoData || !containerRef.current || !svgRef.current) return;

    const container = containerRef.current;
    const svg = d3.select(svgRef.current);
    
    // Clear previous renders
    svg.selectAll("*").remove();

    const width = container.clientWidth;
    const height = 250;

    svg
      .attr('width', width)
      .attr('height', height)
      .attr('viewBox', `0 0 ${width} ${height}`)
      .style('background-color', 'transparent');

    // Projection and Path
    const projection = d3.geoMercator()
      .scale(width / 6.5)
      .translate([width / 2, height / 1.5]);

    const path = d3.geoPath().projection(projection);

    // Map styling based on theme
    const mapFill = isDarkMode ? '#27272a' : '#e4e4e7'; // zinc-800 / zinc-200
    const mapStroke = isDarkMode ? '#3f3f46' : '#ffffff'; // zinc-700 / white

    // Draw Countries
    const g = svg.append('g');
    
    g.selectAll('path')
      .data(geoData.features)
      .enter()
      .append('path')
      .attr('d', path as any)
      .attr('fill', mapFill)
      .attr('stroke', mapStroke)
      .attr('stroke-width', 0.5)
      .style('transition', 'fill 0.3s');

    // Draw Location Markers
    const activeCoords = locations
      .map(loc => coordsCache[loc.toLowerCase().trim()])
      .filter(c => c && (c.lon !== 0 || c.lat !== 0));

    const markerGroup = svg.append('g');

    // Pulsing background circles
    markerGroup.selectAll('.pulse')
      .data(activeCoords)
      .enter()
      .append('circle')
      .attr('class', 'pulse')
      .attr('cx', (d: any) => projection([d.lon, d.lat])?.[0] || 0)
      .attr('cy', (d: any) => projection([d.lon, d.lat])?.[1] || 0)
      .attr('r', 4)
      .attr('fill', '#10b981') // emerald-500
      .attr('opacity', 0.6)
      .style('pointer-events', 'none')
      .call(pulse);

    // Solid foreground circles
    markerGroup.selectAll('.pin')
      .data(activeCoords)
      .enter()
      .append('circle')
      .attr('class', 'pin')
      .attr('cx', (d: any) => projection([d.lon, d.lat])?.[0] || 0)
      .attr('cy', (d: any) => projection([d.lon, d.lat])?.[1] || 0)
      .attr('r', 3)
      .attr('fill', '#059669') // emerald-600
      .attr('stroke', isDarkMode ? '#18181b' : '#ffffff')
      .attr('stroke-width', 1.5)
      .style('cursor', 'pointer')
      .append('title')
      .text((d: any) => d.name);

    function pulse(selection: any) {
      function repeat() {
        selection
          .attr('r', 4)
          .attr('opacity', 0.6)
          .transition()
          .duration(1500)
          .attr('r', 12)
          .attr('opacity', 0)
          .on('end', repeat);
      }
      repeat();
    }

    // Handle Resize
    const resizeObserver = new ResizeObserver(entries => {
      for (let entry of entries) {
        const newWidth = entry.contentRect.width;
        svg.attr('width', newWidth).attr('viewBox', `0 0 ${newWidth} ${height}`);
        projection.scale(newWidth / 6.5).translate([newWidth / 2, height / 1.5]);
        g.selectAll('path').attr('d', path as any);
        markerGroup.selectAll('circle')
          .attr('cx', (d: any) => projection([d.lon, d.lat])?.[0] || 0)
          .attr('cy', (d: any) => projection([d.lon, d.lat])?.[1] || 0);
      }
    });

    resizeObserver.observe(container);

    return () => resizeObserver.disconnect();
  }, [geoData, coordsCache, locations, isDarkMode]);

  return (
    <div className="w-full relative rounded-xl overflow-hidden border border-zinc-200/80 dark:border-zinc-800 bg-white/50 dark:bg-zinc-900/50 mt-4" ref={containerRef}>
      {!geoData && (
        <div className="absolute inset-0 flex items-center justify-center text-xs font-semibold text-zinc-400">
          Loading map data...
        </div>
      )}
      <svg ref={svgRef} className="block w-full"></svg>
    </div>
  );
};
