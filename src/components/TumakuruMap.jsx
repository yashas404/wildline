import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { Crosshair, MapPin } from 'lucide-react';
import { LOCALITIES, TUMAKURU_BOUNDS, TUMAKURU_CENTER } from '../utils/constants.js';

function createPinIcon(accentColor = '#DCE4DC') {
  return L.divIcon({
    className: 'wildline-custom-pin',
    html: `
      <div style="
        width: 24px;
        height: 24px;
        border-radius: 9999px 9999px 9999px 0;
        background: ${accentColor};
        border: 2.5px solid #18221C;
        transform: rotate(-45deg);
        box-shadow: 0 2px 6px rgba(30, 42, 34, 0.28);
        display: flex;
        align-items: center;
        justify-content: center;
      ">
        <div style="
          width: 7px;
          height: 7px;
          border-radius: 9999px;
          background: #18221C;
          transform: rotate(45deg);
        "></div>
      </div>
    `,
    iconSize: [24, 24],
    iconAnchor: [12, 24],
  });
}

export default function TumakuruMap({
  lat = TUMAKURU_CENTER[0],
  lng = TUMAKURU_CENTER[1],
  locality = 'Tumakuru City',
  onChange = null,
  readOnly = false,
  heightClass = 'h-64',
  accentColor = '#DCE4DC',
}) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const markerRef = useRef(null);
  const [gpsStatus, setGpsStatus] = useState('');

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [lat, lng],
      zoom: readOnly ? 12 : 11,
      scrollWheelZoom: !readOnly,
      attributionControl: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 18,
      attribution: '&copy; OpenStreetMap',
    }).addTo(map);

    // Subtle dashed 50×50 km boundary rectangle around Tumakuru South
    L.rectangle(TUMAKURU_BOUNDS, {
      color: '#DCE4DC',
      weight: 1.5,
      dashArray: '6 6',
      fillColor: '#DCE4DC',
      fillOpacity: 0.03,
      interactive: false,
    }).addTo(map);

    const marker = L.marker([lat, lng], {
      icon: createPinIcon(accentColor),
      draggable: !readOnly,
    }).addTo(map);

    if (!readOnly && onChange) {
      map.on('click', (e) => {
        const nextLat = Number(e.latlng.lat.toFixed(5));
        const nextLng = Number(e.latlng.lng.toFixed(5));
        marker.setLatLng([nextLat, nextLng]);
        onChange({ lat: nextLat, lng: nextLng });
      });

      marker.on('dragend', () => {
        const pos = marker.getLatLng();
        onChange({
          lat: Number(pos.lat.toFixed(5)),
          lng: Number(pos.lng.toFixed(5)),
        });
      });
    }

    mapRef.current = map;
    markerRef.current = marker;

    // Ensure crisp rendering inside modals / expandable panels
    const timer = window.setTimeout(() => {
      map.invalidateSize();
    }, 120);

    return () => {
      window.clearTimeout(timer);
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!mapRef.current || !markerRef.current) return;
    markerRef.current.setLatLng([lat, lng]);
    markerRef.current.setIcon(createPinIcon(accentColor));
    mapRef.current.panTo([lat, lng], { animate: true, duration: 0.35 });
  }, [lat, lng, accentColor]);

  const handleUseGPS = () => {
    if (!navigator.geolocation) {
      setGpsStatus('GPS unavailable on this device — pick a locality below.');
      return;
    }
    setGpsStatus('Locating...');
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const nextLat = Number(position.coords.latitude.toFixed(5));
        const nextLng = Number(position.coords.longitude.toFixed(5));
        setGpsStatus('GPS pin updated');
        if (onChange) {
          onChange({ lat: nextLat, lng: nextLng, locality: 'Current GPS Location' });
        }
        window.setTimeout(() => setGpsStatus(''), 2500);
      },
      () => {
        setGpsStatus('Permission denied — click the map or choose a locality.');
      },
      { enableHighAccuracy: true, timeout: 7000 }
    );
  };

  const handleLocalitySelect = (e) => {
    const chosen = LOCALITIES.find((loc) => loc.name === e.target.value);
    if (chosen && onChange) {
      onChange({ lat: chosen.lat, lng: chosen.lng, locality: chosen.name });
    }
  };

  return (
    <div className="space-y-3">
      {!readOnly && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={handleUseGPS}
            className="inline-flex items-center gap-1.5 rounded-full border border-moss/30 bg-moss-soft px-3.5 py-1.5 text-xs font-medium text-moss transition-colors hover:bg-moss hover:text-paper"
          >
            <Crosshair className="h-3.5 w-3.5" />
            <span>Use My Current Location</span>
          </button>

          <select
            value={LOCALITIES.some((l) => l.name === locality) ? locality : ''}
            onChange={handleLocalitySelect}
            aria-label="Fallback locality selector"
            className="rounded-full border border-borderline bg-paper px-3.5 py-1.5 text-xs text-ink outline-none transition-colors focus:border-moss"
          >
            <option value="" disabled>
              Select locality…
            </option>
            {LOCALITIES.map((loc) => (
              <option key={loc.name} value={loc.name}>
                {loc.name}
              </option>
            ))}
          </select>
        </div>
      )}

      {gpsStatus && (
        <p className="font-mono text-[11px] text-muted">{gpsStatus}</p>
      )}

      <div className={`relative overflow-hidden rounded-[16px] border border-borderline ${heightClass}`}>
        <div ref={containerRef} className="wildline-map h-full w-full" />
        <div className="pointer-events-none absolute bottom-2 left-2 z-[400] inline-flex items-center gap-1.5 rounded-full border border-borderline bg-paper/95 px-2.5 py-1 font-mono text-[10px] font-medium text-ink">
          <MapPin className="h-3 w-3 text-moss" />
          <span>
            {Number(lat).toFixed(5)}, {Number(lng).toFixed(5)}
          </span>
        </div>
        {!readOnly && (
          <div className="pointer-events-none absolute right-2 top-2 z-[400] rounded-full border border-borderline bg-paper/90 px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.08em] text-muted">
            Click map to drop pin
          </div>
        )}
      </div>
    </div>
  );
}
