export type PriceToken = {
    currency: string;
    price: number;
    date?: string;
};

export async function fetchPrices(): Promise<PriceToken[]> {
    const url = import.meta.env.VITE_PRICES_URL ?? "https://interview.switcheo.com/prices.json";
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) throw new Error(`Failed to fetch prices (${res.status})`);
    const data = await res.json();

    const rows: PriceToken[] = Array.isArray(data)
        ? data
            .filter((r: any) => typeof r?.price === "number" && r?.currency)
            .map((r: any) => ({ currency: r.currency, price: r.price, date: r.date}))
        : Object.entries<any>(data)
            .filter(([, v]) => typeof v?.price === "number")
            .map(([currency, v]) => ({ currency, price: v.price, date: v.date }));

    return rows;
}
