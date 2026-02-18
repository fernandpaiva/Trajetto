import { NextRequest, NextResponse } from "next/server";
import { getDirections } from "@/lib/openRouteService";
import { calcularPedagiosNaRota } from "@/lib/tollService";

interface RouteRequest {
    originLat: number;
    originLng: number;
    destinationLat: number;
    destinationLng: number;
}

export async function POST(request: NextRequest) {
    try {
        const body: RouteRequest = await request.json();

        const { originLat, originLng, destinationLat, destinationLng } = body;

        if (
            originLat == null ||
            originLng == null ||
            destinationLat == null ||
            destinationLng == null
        ) {
            return NextResponse.json(
                { error: "Coordenadas de origem e destino são obrigatórias" },
                { status: 400 }
            );
        }

        // 1. Obter rotas (até 3 alternativas)
        const routes = await getDirections(
            originLat,
            originLng,
            destinationLat,
            destinationLng
        );

        // 2. Para cada rota, calcular pedágios
        const routesWithTolls = routes.map((route, i) => {
            const tolls = calcularPedagiosNaRota(route.geometry);
            const totalTollCost = tolls.reduce((sum, t) => sum + t.valor_carro, 0);

            return {
                distanceKm: route.distanceKm,
                durationMinutes: route.durationMinutes,
                geometry: route.geometry,
                tolls,
                totalTollCost: Math.round(totalTollCost * 100) / 100,
                summary: `Rota ${i + 1}: ${route.distanceKm}km, ${tolls.length} pedágio(s)`,
            };
        });

        // 3. Filtrar rotas duplicadas (ex: rota 3 igual a rota 2)
        const uniqueRoutes: typeof routesWithTolls = [];

        for (const route of routesWithTolls) {
            const isDuplicate = uniqueRoutes.some((existing) => {
                const distDiff = Math.abs(existing.distanceKm - route.distanceKm);
                const costDiff = Math.abs(existing.totalTollCost - route.totalTollCost);
                // Se diferença de distância < 1km e mesmo custo de pedágio → considera igual
                return distDiff < 1.0 && costDiff < 0.1;
            });

            if (!isDuplicate) {
                uniqueRoutes.push(route);
            }
        }

        return NextResponse.json(uniqueRoutes);
    } catch (error) {
        console.error("Erro ao calcular rota:", error);
        return NextResponse.json(
            { error: error instanceof Error ? error.message : "Erro ao calcular rota" },
            { status: 500 }
        );
    }
}
