"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import SearchInput from "@/components/SearchInput";
import TollResults from "@/components/TollResults";
import { calculateRoute, GeocodeResult, RouteResponse } from "@/lib/api";
import { Map as MapIcon, MapPin, Rocket } from "lucide-react";

const Map = dynamic(() => import("@/components/Map"), {
    ssr: false,
    loading: () => <div className="map-loading">Carregando mapa...</div>,
});

export default function Home() {
    const [origin, setOrigin] = useState<GeocodeResult | null>(null);
    const [destination, setDestination] = useState<GeocodeResult | null>(null);
    const [routeData, setRouteData] = useState<RouteResponse | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleCalculate = async () => {
        if (!origin || !destination) {
            setError("Selecione origem e destino");
            return;
        }

        setIsLoading(true);
        setError(null);

        try {
            const data = await calculateRoute(
                origin.latitude,
                origin.longitude,
                destination.latitude,
                destination.longitude
            );
            setRouteData(data);
        } catch (err) {
            setError("Erro ao calcular rota. Tente novamente.");
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <main className="app">
            {/* Header */}
            <header className="header">
                <div className="header-content">
                    <div className="logo">
                        <span className="logo-icon"><MapIcon size={28} /></span>
                        <h1>Trajetto</h1>
                    </div>
                    <p className="subtitle">Calcule rotas e pedágios no Brasil</p>
                </div>
            </header>

            <div className="main-layout">
                {/* Painel lateral (Sidebar) */}
                <aside className="sidebar">
                    <div className="search-panel">
                        <h2 className="panel-title flex items-center gap-2 text-lg font-bold text-slate-100 mb-6">
                            <MapPin size={20} className="text-[#6366f1]" /> Planeje sua rota
                        </h2>

                        <div className="flex gap-4 relative">
                            {/* Timeline Column */}
                            <div className="flex flex-col items-center w-6 shrink-0 relative py-3">
                                {/* Origin Dot - Aligned with first input center */}
                                <div className="w-3 h-3 mt-3 rounded-full border-[3px] border-green-500 bg-[#0f0f1a] shadow-[0_0_10px_rgba(34,197,94,0.4)] z-10 shrink-0"></div>

                                {/* Connecting Line */}
                                <div className="flex-1 w-[2px] bg-gradient-to-b from-green-500/30 to-red-500/30 my-1"></div>

                                {/* Destination Pin - Aligned with second input center */}
                                <MapPin size={16} className="text-red-500 z-10 filter drop-shadow-[0_0_8px_rgba(239,68,68,0.4)] mb-3 shrink-0" />
                            </div>

                            {/* Inputs Column */}
                            <div className="flex flex-col gap-4 flex-1">
                                {/* Origin Input Wrapper - Higher Z-Index ensures dropdown goes OVER destination */}
                                <div className="relative z-30">
                                    <SearchInput
                                        onSelect={setOrigin}
                                        placeholder="De onde você sai?"
                                        className="bg-[#0f0f1a]"
                                    />
                                </div>

                                {/* Destination Input Wrapper - Lower Z-Index */}
                                <div className="relative z-20">
                                    <SearchInput
                                        onSelect={setDestination}
                                        placeholder="Para onde vai?"
                                        className="bg-[#0f0f1a]"
                                    />
                                </div>
                            </div>
                        </div>

                        <button
                            className={`calculate-btn ${isLoading ? "loading" : ""}`}
                            onClick={handleCalculate}
                            disabled={isLoading || !origin || !destination}
                        >
                            {isLoading ? (
                                <span className="btn-loading">
                                    <span className="spinner"></span>
                                    Calculando...
                                </span>
                            ) : (
                                <>
                                    <Rocket size={18} className="mr-2" />
                                    Calcular Rota
                                </>
                            )}
                        </button>

                        {error && <div className="error-msg">{error}</div>}
                    </div>

                    {/* Resultados abaixo do painel de busca */}
                    {routeData && (
                        <TollResults
                            tolls={routeData.tolls}
                            totalCost={routeData.totalTollCost}
                            distanceKm={routeData.distanceKm}
                            durationMinutes={routeData.durationMinutes}
                            summary={routeData.summary}
                        />
                    )}
                </aside>

                {/* Mapa */}
                <section className="map-section">
                    <Map
                        geometry={routeData?.geometry ?? null}
                        tolls={routeData?.tolls ?? []}
                        originCoords={origin ? [origin.latitude, origin.longitude] : null}
                        destCoords={destination ? [destination.latitude, destination.longitude] : null}
                    />
                </section>
            </div>
        </main>
    );
}
