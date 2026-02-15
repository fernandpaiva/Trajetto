const API_BASE = "http://localhost:5294/api/route";

export interface GeocodeResult {
  label: string;
  latitude: number;
  longitude: number;
  region?: string;
  country?: string;
}

export interface TollInfo {
  id: number;
  nome: string;
  road: string;
  valor_carro: number;
  latitude: number;
  longitude: number;
  state?: string;
  concessionaire?: string;
}

export interface RouteResponse {
  distanceKm: number;
  durationMinutes: number;
  geometry: number[][];
  tolls: TollInfo[];
  totalTollCost: number;
  summary: string;
}

export async function geocode(query: string): Promise<GeocodeResult[]> {
  const res = await fetch(`${API_BASE}/geocode?query=${encodeURIComponent(query)}`);
  if (!res.ok) throw new Error("Erro ao buscar endereço");
  return res.json();
}

export async function calculateRoute(
  originLat: number,
  originLng: number,
  destLat: number,
  destLng: number
): Promise<RouteResponse> {
  const res = await fetch(`${API_BASE}/calculate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      originLat,
      originLng,
      destinationLat: destLat,
      destinationLng: destLng,
    }),
  });
  if (!res.ok) {
    const errorBody = await res.text();
    console.error("Erro API calculate:", res.status, errorBody);
    throw new Error(`Erro ao calcular rota: ${res.status}`);
  }
  return res.json();
}
