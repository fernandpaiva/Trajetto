import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
    title: "Trajetto — Calculador de Rotas e Pedágios",
    description: "Calcule rotas e pedágios no Brasil. Descubra os pedágios no seu caminho e o custo total da viagem.",
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="pt-BR">
            <body>{children}</body>
        </html>
    );
}
