"use client";

import { TollInfo } from "@/lib/api";
import { Ruler, Clock, CircleDollarSign, Ticket, CheckCircle } from "lucide-react";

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
                        <div key={i} className="toll-card" style={{ animationDelay: `${i * 0.06}s`, padding: '12px 14px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <span className="toll-name" style={{ fontSize: '13px', fontWeight: 600 }}>{toll.nome}</span>
                                <span className="toll-cost" style={{ fontSize: '14px', fontWeight: 800 }}>R$ {toll.valor_carro.toFixed(2)}</span>
                            </div>
                            {toll.concessionaire && (
                                <div style={{ fontSize: '11px', color: '#64748b', marginTop: '4px' }}>{toll.concessionaire}</div>
                            )}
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
