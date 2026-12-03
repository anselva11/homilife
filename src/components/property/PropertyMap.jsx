import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { formatIDR, formatRentalPeriod } from '../../utils/formatters';

export function PropertyMap({ properties = [], center = [-2.5489, 118.0149], zoom = 5 }) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center,
      zoom,
      scrollWheelZoom: false,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(map);

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    // Clear existing markers
    map.eachLayer((layer) => {
      if (layer instanceof L.Marker || layer instanceof L.CircleMarker) {
        map.removeLayer(layer);
      }
    });

    const validProps = properties.filter(
      (p) => typeof p.latitude === 'number' && typeof p.longitude === 'number'
    );

    if (validProps.length > 0) {
      const bounds = [];
      validProps.forEach((prop) => {
        bounds.push([prop.latitude, prop.longitude]);
        const marker = L.circleMarker([prop.latitude, prop.longitude], {
          radius: 9,
          fillColor: '#2498E8',
          color: '#FFFFFF',
          weight: 2.5,
          opacity: 1,
          fillOpacity: 0.95,
        }).addTo(map);

        marker.bindPopup(
          `<div style="min-width:170px;font-family:Plus Jakarta Sans,sans-serif;">
            <strong style="color:#183B56;font-size:13px;">${prop.property_name}</strong>
            <div style="color:#667085;font-size:11px;margin:2px 0 6px;">${prop.city}, ${prop.province}</div>
            <div style="color:#2498E8;font-weight:700;font-size:13px;">${formatIDR(prop.price)} <span style="font-weight:400;color:#667085;">${formatRentalPeriod(prop.rental_period)}</span></div>
            <a href="/properties/${prop.id}" style="display:inline-block;margin-top:6px;color:#2498E8;font-weight:600;font-size:12px;text-decoration:none;">View Details &rarr;</a>
          </div>`
        );
      });

      if (bounds.length === 1) {
        map.setView(bounds[0], 13);
      } else {
        map.fitBounds(bounds, { padding: [36, 36], maxZoom: 13 });
      }
    } else {
      map.setView(center, zoom);
    }
  }, [properties, center, zoom]);

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-brand-soft shadow-card">
      <div ref={containerRef} className="h-[420px] w-full" />
    </div>
  );
}
