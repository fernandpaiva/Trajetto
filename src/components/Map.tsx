"use client";

import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { TollInfo } from "@/lib/api";

interface MapProps {
    geometry: number[][] | null;
    tolls: TollInfo[];
    originCoords: [number, number] | null;
    destCoords: [number, number] | null;
}

// Fix Leaflet default icon paths
const defaultIcon = L.icon({
    iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
    iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
    shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41],
});

const tollIcon = L.icon({
    iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
    shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
    iconSize: [20, 33],
    iconAnchor: [10, 33],
    popupAnchor: [1, -28],
    shadowSize: [33, 33],
    className: "toll-marker",
});

export default function Map({ geometry, tolls, originCoords, destCoords }: MapProps) {
    const mapRef = useRef<L.Map | null>(null);
    const mapContainerRef = useRef<HTMLDivElement>(null);
    const routeLayerRef = useRef<L.LayerGroup | null>(null);

    // Inicializa o mapa uma vez
    useEffect(() => {
        if (!mapContainerRef.current || mapRef.current) return;

        const map = L.map(mapContainerRef.current, {
            center: [-15.78, -47.93], // Centro do Brasil
            zoom: 4,
            zoomControl: true,
        });

        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
            maxZoom: 19,
        }).addTo(map);

        routeLayerRef.current = L.layerGroup().addTo(map);
        mapRef.current = map;

        return () => {
            map.remove();
            mapRef.current = null;
        };
    }, []);

    // Atualiza rota e markers quando mudarem
    useEffect(() => {
        if (!mapRef.current || !routeLayerRef.current) return;

        routeLayerRef.current.clearLayers();

        // Marker de origem
        if (originCoords) {
            L.marker(originCoords, { icon: defaultIcon })
                .bindPopup('<div style="font-family: Inter, sans-serif;"><b>Origem</b></div>')
                .addTo(routeLayerRef.current!);
        }

        // Marker de destino
        if (destCoords) {
            L.marker(destCoords, { icon: defaultIcon })
                .bindPopup('<div style="font-family: Inter, sans-serif;"><b>Destino</b></div>')
                .addTo(routeLayerRef.current!);
        }

        // Polyline da rota
        if (geometry && geometry.length > 0) {
            const polyline = L.polyline(geometry as L.LatLngExpression[], {
                color: "#6366f1",
                weight: 5,
                opacity: 0.85,
                smoothFactor: 1,
            }).addTo(routeLayerRef.current!);

            // Markers de pedágios
            tolls.forEach((toll) => {
                const tollIcon = L.divIcon({
                    className: "custom-toll-icon",
                    html: `<div style="background-color: #ef4444; width: 12px; height: 12px; border-radius: 50%; border: 2px solid white; box-shadow: 0 0 4px rgba(0,0,0,0.5);"></div>`,
                });

                L.marker([toll.latitude, toll.longitude], { icon: tollIcon })
                    .bindPopup(
                        `<div style="font-family: Inter, sans-serif; color: #0f172a; padding: 4px;">
              <strong style="font-size:14px; display:block; margin-bottom:4px;">${toll.nome}</strong>
              <div style="font-size:16px; font-weight:800; color:#16a34a; margin-bottom:4px;">R$ ${toll.valor_carro.toFixed(2)}</div>
              <div style="font-size:12px; color:#64748b;">${toll.road}</div>
              ${toll.state ? `<span style="font-size:10px; background:#e0e7ff; color:#4f46e5; padding:2px 6px; border-radius:4px; font-weight:700;">${toll.state}</span>` : ""}
              ${toll.concessionaire ? `<br/><span style="color:#94a3b8;font-size:11px;">${toll.concessionaire}</span>` : ""}
            </div>`
                    )
                    .addTo(routeLayerRef.current!);
            });

            // Fit bounds com padding
            mapRef.current.fitBounds(polyline.getBounds(), { padding: [50, 50] });
        } else if (originCoords && destCoords) {
            // Se temos ambos os pontos mas nenhuma rota ainda
            const bounds = L.latLngBounds([originCoords, destCoords]);
            mapRef.current.fitBounds(bounds, { padding: [50, 50] });
        } else if (originCoords) {
            mapRef.current.setView(originCoords, 12);
        } else if (destCoords) {
            mapRef.current.setView(destCoords, 12);
        }
    }, [geometry, tolls, originCoords, destCoords]);

    return <div ref={mapContainerRef} className="map-container" />;
}
