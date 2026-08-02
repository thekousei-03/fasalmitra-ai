// Mandi (agricultural market) price lookup.
// Tries the free data.gov.in Agmarknet dataset for real, live prices.
// Falls back to static sample data if there's no key, the crop isn't found,
// or the API call fails for any reason — so the demo never breaks.

// This is the commonly used data.gov.in resource ID for the "Variety-wise
// Daily Market Prices" dataset. Government portals occasionally restructure
// datasets/fields, so if live results look wrong, double check the resource
// ID and field names on your data.gov.in dashboard against this ID.
const RESOURCE_ID = "35985678-0d79-46b4-9ed6-6f13308a1d24";
const SAMPLE_PRICES = {
    Tomato: [{ market: "Sample Mandi", price: "₹1,340 / qtl" }],
    Wheat: [{ market: "Sample Mandi", price: "₹2,180 / qtl" }],
    Cotton: [{ market: "Sample Mandi", price: "₹6,920 / qtl" }],
    Soybean: [{ market: "Sample Mandi", price: "₹4,050 / qtl" }],
    Chilli: [{ market: "Sample Mandi", price: "₹14,200 / qtl" }],
    Rice: [{ market: "Sample Mandi", price: "₹2,340 / qtl" }]
};

function sampleFallback(crop) {
    const rows = SAMPLE_PRICES[crop] || SAMPLE_PRICES.Tomato;
    return { source: "sample", crop, rows };
}

async function getMandiPrices(crop) {
    const apiKey = process.env.DATA_GOV_IN_API_KEY;

    if (!apiKey || !crop) {
        return sampleFallback(crop);
    }

    try {
        const url = `https://api.data.gov.in/resource/${RESOURCE_ID}` +
            `?api-key=${encodeURIComponent(apiKey)}` +
            `&format=json&limit=5` +
            `&filters[commodity]=${encodeURIComponent(crop)}`;

        const response = await fetch(url);

        if (!response.ok) {
            console.error("data.gov.in mandi API error:", response.status, await response.text());
            return sampleFallback(crop);
        }

        const data = await response.json();
        const records = data.records || [];

        if (records.length === 0) {
            return sampleFallback(crop);
        }

        const rows = records.slice(0, 5).map((r) => ({
            market: [r.market, r.district, r.state].filter(Boolean).join(", ") || "Unknown market",
            price: r.modal_price ? `₹${r.modal_price} / qtl` : "Price unavailable"
        }));

        return { source: "live", crop, rows };
    } catch (err) {
        console.error("Mandi API call failed, falling back to sample data:", err);
        return sampleFallback(crop);
    }
}

export { getMandiPrices };