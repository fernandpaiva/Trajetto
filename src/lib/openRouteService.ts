const ORS_BASE_URL = "https://api.heigit.org";

function getApiKey(): string {
    const key = process.env.ORS_API_KEY;
    if (!key) throw new Error("ORS_API_KEY não configurada em .env.local");
    return key;
}

// ── Tipos ──────────────────────────────────────────────

export interface GeocodeResult {
    label: string;
    latitude: number;
    longitude: number;
    region?: string;
    country?: string;
}

export interface RouteResult {
    distanceKm: number;
    durationMinutes: number;
    geometry: number[][]; // [lat, lng][]
}

// ── Geocoding ──────────────────────────────────────────

export async function geocode(query: string): Promise<GeocodeResult[]> {
    const apiKey = getApiKey();
    const url = `${ORS_BASE_URL}/pelias/v1/autocomplete?api_key=${apiKey}&text=${encodeURIComponent(query)}&boundary.country=BR&focus.point.lat=-22.5&focus.point.lon=-47.4&size=8`;

    const response = await fetch(url);
    const json = await response.json();

    if (!response.ok) {
        console.error("Geocoding falhou:", response.status, json);
        throw new Error(`Geocoding falhou: ${response.status}`);
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return json.features.map((feature: any) => ({
        label: feature.properties.label ?? "",
        latitude: feature.geometry.coordinates[1],
        longitude: feature.geometry.coordinates[0],
        region: feature.properties.region ?? undefined,
        country: feature.properties.country ?? undefined,
    }));
}

// ── Directions ─────────────────────────────────────────

export async function getDirections(
    originLat: number,
    originLng: number,
    destLat: number,
    destLng: number
): Promise<RouteResult[]> {
    // 1. Tenta ORS com rotas alternativas
    let result = await fetchOrsDirections(originLat, originLng, destLat, destLng, true);
    if (result && result.length > 0) return result;

    // 2. Fallback: OSRM (sem limite de distância, suporta alternativas)
    console.warn("ORS falhou com alternativas, tentando OSRM");
    result = await fetchOsrmDirections(originLat, originLng, destLat, destLng);
    if (result && result.length > 0) return result;

    // 3. Último fallback: ORS sem alternativas
    console.warn("OSRM falhou, tentando ORS sem alternativas");
    result = await fetchOrsDirections(originLat, originLng, destLat, destLng, false);
    if (!result || result.length === 0) {
        throw new Error("Não foi possível calcular a rota.");
    }
    return result;
}

// ── ORS Directions ─────────────────────────────────────

async function fetchOrsDirections(
    originLat: number,
    originLng: number,
    destLat: number,
    destLng: number,
    withAlternatives: boolean
): Promise<RouteResult[] | null> {
    const apiKey = getApiKey();
    const url = `${ORS_BASE_URL}/openrouteservice/v2/directions/driving-car`;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const requestBody: Record<string, any> = {
        coordinates: [
            [originLng, originLat],
            [destLng, destLat],
        ],
        instructions: false,
        geometry: true,
    };

    if (withAlternatives) {
        requestBody.alternative_routes = {
            target_count: 3,
            weight_factor: 1.6,
            share_factor: 0.6,
        };
    }

    console.log(`Directions (alt=${withAlternatives}): (${originLat},${originLng}) -> (${destLat},${destLng})`);

    const response = await fetch(url, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: apiKey,
        },
        body: JSON.stringify(requestBody),
    });

    const responseBody = await response.text();

    if (!response.ok) {
        // Se falhou por limite de distância com alternativas → fallback
        if (withAlternatives && responseBody.includes("2004")) {
            console.warn("Rotas alternativas excederam limite de distância, fazendo fallback");
            return null;
        }
        console.error("Directions falhou:", response.status, responseBody);
        throw new Error(`Directions falhou: ${response.status} - ${responseBody}`);
    }

    const json = JSON.parse(responseBody);

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return json.routes.map((route: any) => {
        const encodedPolyline: string = route.geometry;
        const coordinates = decodePolyline(encodedPolyline);

        return {
            distanceKm: Math.round((route.summary.distance / 1000) * 10) / 10,
            durationMinutes: Math.round((route.summary.duration / 60) * 10) / 10,
            geometry: coordinates,
        };
    });
}

// ── OSRM Fallback ──────────────────────────────────────

async function fetchOsrmDirections(
    originLat: number,
    originLng: number,
    destLat: number,
    destLng: number
): Promise<RouteResult[] | null> {
    try {
        const url = `https://router.project-osrm.org/route/v1/driving/${originLng},${originLat};${destLng},${destLat}?alternatives=3&overview=full&geometries=polyline`;

        console.log(`OSRM Directions: (${originLat},${originLng}) -> (${destLat},${destLng})`);

        const response = await fetch(url);
        const json = await response.json();

        if (!response.ok || json.code !== "Ok") {
            console.error("OSRM falhou:", response.status);
            return null;
        }

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        return json.routes.map((route: any) => {
            const coordinates = decodePolyline(route.geometry);
            return {
                distanceKm: Math.round((route.distance / 1000) * 10) / 10,
                durationMinutes: Math.round((route.duration / 60) * 10) / 10,
                geometry: coordinates,
            };
        });
    } catch (ex) {
        console.error("Erro ao consultar OSRM:", ex);
        return null;
    }
}

// ── Polyline Decoder ───────────────────────────────────

function decodePolyline(encoded: string): number[][] {
    const polyline: number[][] = [];
    let index = 0;
    let lat = 0;
    let lng = 0;

    while (index < encoded.length) {
        let shift = 0;
        let result = 0;
        let b: number;

        do {
            b = encoded.charCodeAt(index++) - 63;
            result |= (b & 0x1f) << shift;
            shift += 5;
        } while (b >= 0x20);

        const dlat = result & 1 ? ~(result >> 1) : result >> 1;
        lat += dlat;

        shift = 0;
        result = 0;

        do {
            b = encoded.charCodeAt(index++) - 63;
            result |= (b & 0x1f) << shift;
            shift += 5;
        } while (b >= 0x20);

        const dlng = result & 1 ? ~(result >> 1) : result >> 1;
        lng += dlng;

        polyline.push([lat / 1e5, lng / 1e5]);
    }

    return polyline;
}
