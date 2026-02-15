"use client";

import { TollInfo } from "@/lib/api";
import { Ruler, Clock, CircleDollarSign, Ticket, Milestone, CheckCircle } from "lucide-react";

interface TollResultsProps {
    tolls: TollInfo[];
    totalCost: number;
    distanceKm: number;
    durationMinutes: number;
    summary: string;
}

export default function TollResults({
    tolls,
    totalCost,
    distanceKm,
    durationMinutes,
    summary,
}: TollResultsProps) {
    const formatDuration = (mins: number) => {
        const h = Math.floor(mins / 60);
        const m = Math.round(mins % 60);
        return h > 0 ? `${h}h ${m}min` : `${m}min`;
    };

    return (
        <div className="toll-results">
            {/* Resumo da rota */}
            <div className="route-summary">
                <div className="summary-item">
                    <Ruler className="summary-icon text-slate-400" size={20} />
                    <div>
                        <div className="summary-value">{distanceKm} km</div>
                        <div className="summary-label">Distância</div>
                    </div>
                </div>
                <div className="summary-item">
                    <Clock className="summary-icon text-slate-400" size={20} />
                    <div>
                        <div className="summary-value">{formatDuration(durationMinutes)}</div>
                        <div className="summary-label">Duração</div>
                    </div>
                </div>
                <div className="summary-item highlight">
                    <CircleDollarSign className="summary-icon text-green-500" size={20} />
                    <div>
                        <div className="summary-value">R$ {totalCost.toFixed(2)}</div>
                        <div className="summary-label">{tolls.length} pedágio(s)</div>
                    </div>
                </div>
            </div>

            {/* Lista de pedágios */}
            {tolls.length > 0 ? (
                <div className="toll-list">
                    <h3 className="toll-list-title flex items-center gap-2">
                        <Ticket size={18} /> Pedágios na rota
                    </h3>
                    {tolls.map((toll, i) => (
                        <div key={i} className="toll-card p-3 mb-2" style={{ animationDelay: `${i * 0.08}s` }}>
                            <div className="toll-card-header flex justify-between items-start mb-1">
                                <span className="toll-name text-sm font-medium leading-tight">{toll.nome}</span>
                                <span className="toll-cost text-base font-bold text-green-500 whitespace-nowrap ml-2">R$ {toll.valor_carro.toFixed(2)}</span>
                            </div>
                            <div className="toll-card-details">
                                <div className="toll-road">
                                    <Milestone size={14} />
                                    {toll.road}
                                </div>
                                {toll.state && <span className="toll-state">{toll.state}</span>}
                            </div>
                            <div className="toll-card-details text-xs text-slate-500 flex items-center justify-between">
                                <div className="toll-road flex items-center gap-1">
                                    <Milestone size={12} />
                                    {toll.road || "Rodovia"}
                                </div>
                                {toll.concessionaire && (
                                    <div className="toll-concessionaire truncate max-w-[120px] text-right">{toll.concessionaire}</div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="no-tolls">
                    <CheckCircle className="no-tolls-icon text-green-500" size={48} />
                    <p>Nenhum pedágio encontrado nesta rota!</p>
                </div>
            )}
        </div>
    );
}
