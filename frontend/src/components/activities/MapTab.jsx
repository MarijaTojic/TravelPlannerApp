import { useEffect, useRef, useState } from 'react';
import { useTravelPlan } from '../../context/TravelPlanContext';
import './MapTab.css';

const STATUS_COLORS = {
  planned: '#e9c46a',
  reserved: '#0a9396',
  completed: '#2a9d8f',
  cancelled: '#e76f51',
};

const STATUS_LEGEND = [
  { status: 'planned', color: '#e9c46a', label: 'Planirano' },
  { status: 'reserved', color: '#0a9396', label: 'Rezervisano' },
  { status: 'completed', color: '#2a9d8f', label: 'Zavrseno' },
  { status: 'cancelled', color: '#e76f51', label: 'Otkazano' },
];

export default function MapTab({ planId }) {
  const { activities, fetchActivities } = useTravelPlan();
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const [selectedDate, setSelectedDate] = useState('all');
  const [leafletLoaded, setLeafletLoaded] = useState(false);

  useEffect(() => {
    fetchActivities(planId);
  }, [planId]);

  // Ucitaj Leaflet dinamicki
  useEffect(() => {
    if (window.L) {
      setLeafletLoaded(true);
      return;
    }

    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
    document.head.appendChild(link);

    const script = document.createElement('script');
    script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
    script.onload = () => setLeafletLoaded(true);
    document.head.appendChild(script);
  }, []);

  // Inicijalizuj mapu
  useEffect(() => {
    if (!leafletLoaded || !mapRef.current || mapInstanceRef.current) return;

    const L = window.L;

    const map = L.map(mapRef.current).setView([44.8176, 20.4569], 5);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors'
    }).addTo(map);

    mapInstanceRef.current = map;

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [leafletLoaded]);

  // Crtaj markere i rutu
  useEffect(() => {
    if (!mapInstanceRef.current || !leafletLoaded) return;

    const L = window.L;
    const map = mapInstanceRef.current;

    map.eachLayer(layer => {
      if (layer._url) return;
      map.removeLayer(layer);
    });

    const filtered = selectedDate === 'all'
      ? activities
      : activities.filter(a => a.date?.slice(0, 10) === selectedDate);

    const withCoords = filtered.filter(a => a.latitude && a.longitude);
    if (withCoords.length === 0) return;

    const coords = [];

    withCoords.forEach((act, i) => {
      const color = STATUS_COLORS[act.status] || '#64748b';

      const icon = L.divIcon({
        className: '',
        html: `<div style="
          background:${color};color:white;
          width:32px;height:32px;border-radius:50%;
          display:flex;align-items:center;justify-content:center;
          font-size:13px;font-weight:700;
          border:2px solid white;
          box-shadow:0 2px 8px rgba(0,0,0,0.3);">${i + 1}</div>`,
        iconSize: [32, 32],
        iconAnchor: [16, 16],
      });

      L.marker([act.latitude, act.longitude], { icon })
        .addTo(map)
        .bindPopup(`
          <div style="font-family:sans-serif;min-width:160px;">
            <strong>${act.name}</strong>
            <div style="font-size:12px;color:#64748b;margin-top:4px;">
              📍 ${act.location || 'Nema lokacije'}<br/>
              🕐 ${act.time || '--:--'}<br/>
              💰 ${act.estimatedCost || 0} KM
            </div>
          </div>`);

      coords.push([act.latitude, act.longitude]);
    });

    if (coords.length > 1) {
      L.polyline(coords, {
        color: '#0a9396',
        weight: 3,
        opacity: 0.8,
        dashArray: '8 4',
      }).addTo(map);
    }

    const group = L.featureGroup(coords.map(c => L.marker(c)));
    map.fitBounds(group.getBounds().pad(0.2));

  }, [activities, selectedDate, leafletLoaded]);

  const dates = [...new Set(activities.map(a => a.date?.slice(0, 10)).filter(Boolean))].sort();
  const activitiesWithCoords = activities.filter(a => a.latitude && a.longitude);

  return (
    <div className="map-tab">
      <div className="map-header">
        <div>
          <h2 className="section-title">Ruta kretanja</h2>
          <p className="text-sm text-muted">{activitiesWithCoords.length} aktivnosti sa koordinatama</p>
        </div>
        <select className="form-control" style={{ width: 200 }}
          value={selectedDate} onChange={e => setSelectedDate(e.target.value)}>
          <option value="all">Sve aktivnosti</option>
          {dates.map(d => (
            <option key={d} value={d}>
              {new Date(d).toLocaleDateString('sr-Latn', { day: 'numeric', month: 'long' })}
            </option>
          ))}
        </select>
      </div>

      {!leafletLoaded ? (
        <div className="map-empty"><p>Ucitavanje mape...</p></div>
      ) : activitiesWithCoords.length === 0 ? (
        <div className="map-empty">
          <div style={{ fontSize: 48, marginBottom: 12 }}>📍</div>
          <h3>Nema aktivnosti sa koordinatama</h3>
          <p>Kada dodajete aktivnost, kliknite "Pronadji" pored polja Lokacija da automatski popunite koordinate.</p>
        </div>
      ) : (
        <>
          <div ref={mapRef} className="map-container" />
          <div className="map-legend">
            {STATUS_LEGEND.map(item => (
              <div key={item.status} className="map-legend-item">
                <div className="map-legend-dot" style={{ background: item.color }} />
                <span>{item.label}</span>
              </div>
            ))}
          </div>
          <div className="map-activity-list">
            {(selectedDate === 'all' ? activities : activities.filter(a => a.date?.slice(0, 10) === selectedDate))
              .filter(a => a.latitude && a.longitude)
              .map((act, i) => (
                <div key={act.id} className="map-activity-item">
                  <div className="map-activity-number"
                    style={{ background: STATUS_COLORS[act.status] || '#64748b' }}>
                    {i + 1}
                  </div>
                  <div className="map-activity-info">
                    <span className="map-activity-name">{act.name}</span>
                    <span className="map-activity-location">📍 {act.location}</span>
                  </div>
                  <span className="map-activity-time">{act.time || '--:--'}</span>
                </div>
              ))}
          </div>
        </>
      )}
    </div>
  );
}