import tollData from "@/data/toll_plazas.json";

// ── Tipos ──────────────────────────────────────────────

export interface Pedagio {
    id: number;
    nome: string;
    latitude: number;
    longitude: number;
    valor_carro: number;
    road: string;
    state: string;
    concessionaire: string;
    direction: number | null;
}

// Tolerância em graus (~150m). 1 grau ≈ 111.32 km → 0.15km / 111.32 ≈ 0.00135
const TOLERANCE_DEGREES = 0.00135;

// ── Dados carregados uma vez ───────────────────────────

const pedagios: Pedagio[] = tollData as Pedagio[];

// ── Cálculo de pedágios na rota ────────────────────────

export function calcularPedagiosNaRota(routeCoordinates: number[][]): Pedagio[] {
    if (!routeCoordinates || routeCoordinates.length < 2) return [];

    // Converter rota para segmentos [lng, lat] (x, y) para cálculos geométricos
    // routeCoordinates vem como [lat, lng], precisamos inverter para [lng, lat] nos cálculos
    const routeSegments = routeCoordinates.map((c) => ({ x: c[1], y: c[0] })); // x=lng, y=lat

    const pedagiosEncontrados: Pedagio[] = [];

    for (const pedagio of pedagios) {
        const px = pedagio.longitude;
        const py = pedagio.latitude;

        // Encontrar a distância mínima do ponto do pedágio a qualquer segmento da rota
        let minDist = Infinity;
        let closestSegIdx = -1;

        for (let i = 0; i < routeSegments.length - 1; i++) {
            const dist = pointToSegmentDistance(
                px,
                py,
                routeSegments[i].x,
                routeSegments[i].y,
                routeSegments[i + 1].x,
                routeSegments[i + 1].y
            );
            if (dist < minDist) {
                minDist = dist;
                closestSegIdx = i;
            }
        }

        // Se está dentro da tolerância (~150m)
        if (minDist < TOLERANCE_DEGREES) {
            // Verificar direção se o pedágio tiver essa info
            if (pedagio.direction !== null && pedagio.direction !== undefined) {
                // Calcular azimute da rota no segmento mais próximo
                // Pegar pontos ao redor para um azimute mais suave
                const startIdx = Math.max(0, closestSegIdx - 1);
                const endIdx = Math.min(routeSegments.length - 1, closestSegIdx + 2);

                const p1 = routeSegments[startIdx];
                const p2 = routeSegments[endIdx];

                if (p1.x === p2.x && p1.y === p2.y) continue;

                const dx = p2.x - p1.x;
                const dy = p2.y - p1.y;
                const angleRad = Math.atan2(dy, dx);
                const angleDeg = angleRad * (180 / Math.PI);

                // Converter para azimute geográfico (0=N, 90=E)
                const routeAzimuth = (90 - angleDeg + 360) % 360;
                const tollAzimuth = pedagio.direction;

                // Diferença angular
                let diff = Math.abs(routeAzimuth - tollAzimuth);
                if (diff > 180) diff = 360 - diff;

                // Se diferença > 90°, sentido contrário → ignora
                if (diff > 90) continue;
            }

            pedagiosEncontrados.push(pedagio);
        }
    }

    return pedagiosEncontrados;
}

// ── Distância ponto a segmento ─────────────────────────

/**
 * Calcula a distância mínima de um ponto (px, py) a um segmento de reta (ax, ay)-(bx, by)
 * Retorna a distância em graus (mesma unidade das coordenadas)
 */
function pointToSegmentDistance(
    px: number,
    py: number,
    ax: number,
    ay: number,
    bx: number,
    by: number
): number {
    const dx = bx - ax;
    const dy = by - ay;
    const lenSq = dx * dx + dy * dy;

    if (lenSq === 0) {
        // Segmento degenerado (ponto)
        const ddx = px - ax;
        const ddy = py - ay;
        return Math.sqrt(ddx * ddx + ddy * ddy);
    }

    // Projeção do ponto no segmento (parametrizada t ∈ [0,1])
    let t = ((px - ax) * dx + (py - ay) * dy) / lenSq;
    t = Math.max(0, Math.min(1, t));

    // Ponto mais próximo no segmento
    const closestX = ax + t * dx;
    const closestY = ay + t * dy;

    const distX = px - closestX;
    const distY = py - closestY;
    return Math.sqrt(distX * distX + distY * distY);
}
