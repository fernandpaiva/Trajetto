# Trajetto

Calculadora de rotas e pedágios para o Brasil. Você informa a origem e o destino, e o Trajetto mostra a rota no mapa, a distância, o tempo de viagem e **cada pedágio do caminho com o valor para carro**, junto com o custo total.

**🔗 Acesse: [trajetto-nine.vercel.app](https://trajetto-nine.vercel.app)**

![Rota de São Paulo ao Rio de Janeiro com os pedágios no mapa](docs/screenshots/rota.jpg)

## Funcionalidades

- **Busca de endereço com autocomplete:** sugestões enquanto você digita, priorizando resultados no Brasil.
- **Rotas alternativas:** quando existem caminhos diferentes, mostra até 3 opções para comparar preço e distância.
- **Pedágios na rota:** lista cada praça com nome, concessionária e valor, e marca todas no mapa.
- **Resumo da viagem:** distância, duração estimada, custo total e número de pedágios.
- **Versão mobile:** no celular, o painel vira uma gaveta que dá para minimizar e ver o mapa inteiro.

| Busca de endereço | Mobile |
| --- | --- |
| ![Autocomplete de endereços](docs/screenshots/busca.jpg) | <img src="docs/screenshots/mobile.jpg" alt="Versão mobile com duas rotas alternativas" width="300"> |

## Como funciona

1. O front-end chama as rotas de API do Next.js (`/api/route/geocode` e `/api/route/calculate`). A chave da API fica só no servidor.
2. A rota é calculada no [OpenRouteService](https://openrouteservice.org/). Se ele falhar, o app usa o [OSRM](https://project-osrm.org/) como alternativa.
3. A geometria da rota é comparada com uma base de **484 praças de pedágio** ([src/data/toll_plazas.json](src/data/toll_plazas.json)). Uma praça entra na conta quando fica a até ~150 m do traçado.
4. Rotas alternativas praticamente iguais (diferença de menos de 1 km e mesmo custo) são agrupadas em uma só.

## Tecnologias

- [Next.js 16](https://nextjs.org/) (App Router) + React 19 + TypeScript
- [Leaflet](https://leafletjs.com/) / React Leaflet com mapas do OpenStreetMap
- OpenRouteService (geocoding e rotas) + OSRM (alternativa quando o ORS falha)
- Ícones [Lucide](https://lucide.dev/)

## Rodando localmente

Pré-requisitos: Node.js 20+ e uma chave gratuita do [OpenRouteService](https://openrouteservice.org/dev/#/signup).

```bash
git clone https://github.com/fernandpaiva/Trajetto.git
cd Trajetto
npm install
```

Crie um arquivo `.env.local` na raiz:

```env
ORS_API_KEY=sua_chave_aqui
```

Depois rode:

```bash
npm run dev
```

E abra [http://localhost:3000](http://localhost:3000).

## Estrutura

```
src/
├── app/
│   ├── page.tsx                  # Tela principal
│   └── api/route/
│       ├── geocode/route.ts      # Autocomplete de endereços
│       └── calculate/route.ts    # Rotas + cálculo de pedágios
├── components/                   # Map, SearchInput, TollResults
├── lib/
│   ├── openRouteService.ts       # Integração ORS/OSRM
│   └── tollService.ts            # Detecção de pedágios na rota
└── data/toll_plazas.json         # Base de praças de pedágio
```

## Observações

Os valores dos pedágios são para **carro de passeio** e vêm da base local, então podem estar desatualizados em relação às tarifas vigentes. Use como estimativa.

---

Desenvolvido por [Fernando Paiva](https://www.linkedin.com/in/fernando-paiva-12b8371b1).
