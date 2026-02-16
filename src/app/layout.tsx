import type { Metadata } from "next";
import Script from "next/script";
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
            <head>
                <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
                <meta name="google-adsense-account" content="ca-pub-9187795376979792" />
                <Script
                    async
                    src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-9187795376979792"
                    crossOrigin="anonymous"
                    strategy="afterInteractive"
                />
            </head>
            <body>{children}</body>
        </html>
    );
}
