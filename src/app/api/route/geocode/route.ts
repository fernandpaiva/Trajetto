import { NextRequest, NextResponse } from "next/server";
import { geocode } from "@/lib/openRouteService";

export async function GET(request: NextRequest) {
    const query = request.nextUrl.searchParams.get("query");

    if (!query || query.trim() === "") {
        return NextResponse.json(
            { error: "Query is required" },
            { status: 400 }
        );
    }

    try {
        const results = await geocode(query);
        return NextResponse.json(results);
    } catch (error) {
        console.error("Erro no geocode:", error);
        return NextResponse.json(
            { error: "Erro ao buscar endereço" },
            { status: 500 }
        );
    }
}
