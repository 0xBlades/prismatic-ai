import axios from "axios";

export interface MarketData {
    price?: number;
    volume?: number;
    liquidity?: number;
    volatility?: number;
    marketCap?: number;
    source: string;
}

export async function fetchCoinGeckoData(coinId: string): Promise<MarketData | null> {
    try {
        const response = await axios.get(`https://api.coingecko.com/api/v3/simple/price?ids=${coinId}&vs_currencies=usd&include_market_cap=true&include_24hr_vol=true&include_24hr_change=true`);
        const data = response.data[coinId];
        if (!data) return null;

        return {
            price: data.usd,
            volume: data.usd_24h_vol,
            marketCap: data.usd_market_cap,
            source: "CoinGecko"
        };
    } catch (error) {
        console.error("Error fetching CoinGecko data:", error);
        return null;
    }
}

export async function fetchGeckoTerminalData(network: string, address: string): Promise<MarketData | null> {
    try {
        const response = await axios.get(`https://api.geckoterminal.com/api/v2/networks/${network}/pools/${address}`);
        const pool = response.data.data.attributes;
        
        return {
            price: parseFloat(pool.base_token_price_usd),
            volume: parseFloat(pool.volume_usd.h24),
            liquidity: parseFloat(pool.reserve_in_usd),
            source: "GeckoTerminal"
        };
    } catch (error) {
        console.error("Error fetching GeckoTerminal data:", error);
        return null;
    }
}

export async function fetchAllMarketData(coinId: string, network?: string, poolAddress?: string): Promise<MarketData[]> {
    const results: MarketData[] = [];
    
    const cgData = await fetchCoinGeckoData(coinId);
    if (cgData) results.push(cgData);
    
    if (network && poolAddress) {
        const gtData = await fetchGeckoTerminalData(network, poolAddress);
        if (gtData) results.push(gtData);
    }
    
    return results;
}
