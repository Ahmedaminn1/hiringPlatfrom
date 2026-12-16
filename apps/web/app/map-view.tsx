'use client';

import { useEffect, useRef, useState } from 'react';
import 'leaflet/dist/leaflet.css';
import type { Map as LeafletMap, Marker } from 'leaflet';
import { useT } from '../lib/i18n/client';

const CAIRO: [number, number] = [30.0444, 31.2357];
/** The same box the server accepts: inside Egypt. */
const inEgypt = (lat: number, lng: number) => lat >= 21.5 && lat <= 32 && lng >= 24.5 && lng <= 37;

interface Props {
  lat?: number | null;
  lng?: number | null;
  /** When set, the visitor taps the map to place the pin and the two numbers are posted as `lat` and `lng`. */
  editable?: boolean;
  label: string;
}

/**
 * An OpenStreetMap map with one pin. The map pictures are the only thing loaded from another site (tile.openstreetmap.org).
 * Reading: pan and zoom. Editing: tap to move the pin, or use the visitor's own position when they allow it.
 */
export function MapView({ lat, lng, editable, label }: Props) {
  const t = useT();
  const box = useRef<HTMLDivElement>(null);
  const mapRef = useRef<LeafletMap | null>(null);
  const pinRef = useRef<Marker | null>(null);
  const [point, setPoint] = useState<[number, number] | null>(lat != null && lng != null ? [lat, lng] : null);
  const [note, setNote] = useState('');

  useEffect(() => {
    let gone = false;
    void import('leaflet').then((L) => {
      if (gone || !box.current || mapRef.current) return;
      const map = L.map(box.current, { scrollWheelZoom: false, attributionControl: true }).setView(point ?? CAIRO, point ? 15 : 11);
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      }).addTo(map);
      const icon = L.divIcon({ className: 'map-pin', html: '<span></span>', iconSize: [28, 38], iconAnchor: [14, 38] });
      if (point) pinRef.current = L.marker(point, { icon }).addTo(map);
      if (editable) {
        map.on('click', (e) => {
          const { lat: a, lng: b } = e.latlng;
          if (!inEgypt(a, b)) {
            setNote(t('اختار مكان جوه مصر.'));
            return;
          }
          setNote('');
          setPoint([a, b]);
          if (pinRef.current) pinRef.current.setLatLng(e.latlng);
          else pinRef.current = L.marker(e.latlng, { icon }).addTo(map);
        });
      }
      mapRef.current = map;
    });
    return () => {
      gone = true;
      mapRef.current?.remove();
      mapRef.current = null;
      pinRef.current = null;
    };
    // The map is built once; later changes of the point are applied by the handlers above.
  }, []);

  const useMyPlace = () => {
    if (!navigator.geolocation) return setNote(t('المتصفح مابيدعمش تحديد المكان.'));
    navigator.geolocation.getCurrentPosition(
      (p) => {
        const { latitude: a, longitude: b } = p.coords;
        if (!inEgypt(a, b)) return setNote(t('مكانك الحالي مش جوه مصر. دوس على الخريطة واختار مكان الشركة.'));
        setNote('');
        setPoint([a, b]);
        const map = mapRef.current;
        if (!map) return;
        map.setView([a, b], 16);
        if (pinRef.current) pinRef.current.setLatLng([a, b]);
        else
          void import('leaflet').then((L) => {
            pinRef.current = L.marker([a, b], {
              icon: L.divIcon({ className: 'map-pin', html: '<span></span>', iconSize: [28, 38], iconAnchor: [14, 38] }),
            }).addTo(map);
          });
      },
      () => setNote(t('مقدرناش نعرف مكانك. دوس على الخريطة واختار مكان الشركة.')),
    );
  };

  const clear = () => {
    pinRef.current?.remove();
    pinRef.current = null;
    setPoint(null);
    setNote('');
  };

  return (
    <div className="map-wrap">
      <div ref={box} className="map-box" role="application" aria-label={label} />
      {editable ? (
        <>
          <input type="hidden" name="lat" value={point ? String(point[0]) : ''} />
          <input type="hidden" name="lng" value={point ? String(point[1]) : ''} />
          <p className="hint">
            {point ? t('اتحدد مكان الشركة على الخريطة. دوس على مكان تاني لو عايز تغيّره.') : t('دوس على الخريطة عشان تحدد مكان الشركة.')}
          </p>
          <div className="map-actions">
            <button type="button" className="button secondary" onClick={useMyPlace}>
              {t('استخدم مكاني الحالي')}
            </button>
            {point ? (
              <button type="button" className="button secondary" onClick={clear}>
                {t('امسح الموقع')}
              </button>
            ) : null}
          </div>
          {note ? (
            <p className="error" role="alert">
              {note}
            </p>
          ) : null}
        </>
      ) : null}
    </div>
  );
}
