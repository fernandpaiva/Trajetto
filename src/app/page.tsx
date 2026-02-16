"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import SearchInput from "@/components/SearchInput";
import TollResults from "@/components/TollResults";
import { calculateRoute, GeocodeResult, RouteResponse } from "@/lib/api";
import { Map as MapIcon, MapPin, Rocket, ChevronDown, ChevronUp } from "lucide-react";

const Map = dynamic(() => import("@/components/Map"), {
    ssr: false,
    loading: () => <div className="map-loading">Carregando mapa...</div>,
});

export default function Home() {
    const [origin, setOrigin] = useState<GeocodeResult | null>(null);
    const [destination, setDestination] = useState<GeocodeResult | null>(null);
    const [allRoutes, setAllRoutes] = useState<RouteResponse[]>([]);
    const [selectedRoute, setSelectedRoute] = useState(0);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [mobileCollapsed, setMobileCollapsed] = useState(false);

    const routeData = allRoutes.length > 0 ? allRoutes[selectedRoute] : null;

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
            setAllRoutes(data);
            setSelectedRoute(0);
            setMobileCollapsed(false);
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
                {/* Painel lateral (Sidebar / Bottom Sheet no mobile) */}
                <aside className={`sidebar ${mobileCollapsed ? "mobile-collapsed" : ""}`}>
                    {/* Botão minimizar/expandir — visível só no mobile */}
                    <button
                        className="mobile-toggle-btn"
                        onClick={() => setMobileCollapsed(!mobileCollapsed)}
                        aria-label={mobileCollapsed ? "Expandir painel" : "Minimizar painel"}
                    >
                        {mobileCollapsed ? (
                            <ChevronUp size={20} />
                        ) : (
                            <ChevronDown size={20} />
                        )}
                        <span>{mobileCollapsed ? "Expandir" : "Minimizar"}</span>
                    </button>

                    {/* Conteúdo colapsável */}
                    <div className="sidebar-content">
                        <div className="search-panel">
                            <h2 className="panel-title flex items-center gap-2 text-lg font-bold text-slate-100 mb-6">
                                <MapPin size={20} className="text-[#6366f1]" /> Planeje sua rota
                            </h2>

                            <div className="flex flex-col gap-4">
                                <SearchInput
                                    label="Origem"
                                    icon={<MapPin size={14} className="text-green-400" />}
                                    onSelect={setOrigin}
                                    placeholder="Ex: Rua Augusta, São Paulo"
                                />

                                <SearchInput
                                    label="Destino"
                                    icon={<MapPin size={14} className="text-red-400" />}
                                    onSelect={setDestination}
                                    placeholder="Ex: Ubatuba, SP"
                                />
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

                        {/* Seletor de rotas + Resultados */}
                        {allRoutes.length > 0 && (
                            <>
                                {/* Route selector tabs */}
                                {allRoutes.length > 1 && (
                                    <div style={{ padding: '12px 16px 0', display: 'flex', gap: '8px' }}>
                                        {allRoutes.map((route, i) => (
                                            <button
                                                key={i}
                                                onClick={() => setSelectedRoute(i)}
                                                style={{
                                                    flex: 1,
                                                    padding: '10px 8px',
                                                    borderRadius: '10px',
                                                    border: selectedRoute === i ? '2px solid #6366f1' : '1px solid rgba(255,255,255,0.1)',
                                                    background: selectedRoute === i ? 'rgba(99,102,241,0.15)' : 'rgba(255,255,255,0.03)',
                                                    color: selectedRoute === i ? '#a5b4fc' : '#94a3b8',
                                                    cursor: 'pointer',
                                                    transition: 'all 0.2s',
                                                    textAlign: 'center' as const,
                                                    fontSize: '12px',
                                                    fontWeight: 600,
                                                }}
                                            >
                                                <div style={{ fontSize: '11px', opacity: 0.7, marginBottom: '2px' }}>Rota {i + 1}</div>
                                                <div style={{ fontSize: '13px', fontWeight: 800, color: '#22c55e' }}>
                                                    R$ {route.totalTollCost.toFixed(2)}
                                                </div>
                                                <div style={{ fontSize: '10px', marginTop: '2px' }}>
                                                    {route.distanceKm}km
                                                </div>
                                            </button>
                                        ))}
                                    </div>
                                )}

                                {routeData && (
                                    <TollResults
                                        tolls={routeData.tolls}
                                        totalCost={routeData.totalTollCost}
                                        distanceKm={routeData.distanceKm}
                                        durationMinutes={routeData.durationMinutes}
                                        summary={routeData.summary}
                                    />
                                )}
                            </>
                        )}
                    </div>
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

            {/* Footer flutuante */}
            <footer
                style={{
                    position: "fixed",
                    bottom: "8px",
                    left: "50%",
                    transform: "translateX(-50%)",
                    fontSize: "11px",
                    color: "rgba(0, 0, 0, 0.6)",
                    zIndex: 1000,
                    pointerEvents: "auto",
                    textAlign: "center",
                }}
            >
                Desenvolvido por{" "}
                <a
                    href="https://www.linkedin.com/in/fernando-paiva-12b8371b1"
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                        color: "rgba(0, 0, 0, 0.8)",
                        textDecoration: "underline",
                        transition: "color 0.2s",
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.color = "#000")}
                    onMouseLeave={(e) => (e.currentTarget.style.color = "rgba(0, 0, 0, 0.8)")}
                >
                    Fernando Paiva
                </a>
            </footer>
        </main>
    );
}

