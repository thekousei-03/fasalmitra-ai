import express from "express";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import { diagnose as mockDiagnose } from "./mockDiagnosis.js";
import { getMandiPrices } from "./mandiPrices.js";

dotenv.config();

const __dirname = path.dirname(fileURLToPath(
    import.meta.url));
const app = express();

app.use(express.json({ limit: "10mb" }));
app.use(express.static(path.join(__dirname, "public")));

const SYSTEM_PROMPT = `You are an agricultural pathology assistant inside FasalMitra AI, a crop advisory app for Indian smallholder farmers.
You will be shown a photo that a farmer took of a crop leaf. Analyze it and respond with a single JSON object ONLY — no markdown fences, no preamble, no explanation outside the JSON.
If the image does not show a plant/leaf clearly, set issueType to 'unclear' and explain in notes.
JSON schema: {
"cropGuess": string,
"issueName": string,
"issueType": "pest"|"disease"|"nutrient_deficiency"|"healthy"|"unclear",
"confidence": "low"|"medium"|"high",
"severity": "low"|"medium"|"high",
"symptoms": [string, string],
"treatmentSteps": [string, string, string],
"prevention": [string, string],
"fertilizerAdvice": string,
"irrigationAdvice": string,
"notes": string
}. Keep each string under 20 words, practical, and usable by a smallholder farmer with basic literacy.`;

app.post("/api/diagnose", async(req, res) => {
    try {
        const { base64Image, mediaType } = req.body;

        if (!base64Image || !mediaType) {
            return res.status(400).json({ error: "Missing image data" });
        }

        // No key configured at all — skip straight to the free local engine.
        if (!process.env.ANTHROPIC_API_KEY) {
            console.log("No ANTHROPIC_API_KEY set — using local mock diagnosis engine.");
            return res.json(mockDiagnose(base64Image));
        }

        try {
            const response = await fetch("https://api.anthropic.com/v1/messages", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "x-api-key": process.env.ANTHROPIC_API_KEY,
                    "anthropic-version": "2023-06-01"
                },
                body: JSON.stringify({
                    model: "claude-sonnet-4-6",
                    max_tokens: 1000,
                    system: SYSTEM_PROMPT,
                    messages: [{
                        role: "user",
                        content: [
                            { type: "image", source: { type: "base64", media_type: mediaType, data: base64Image } },
                            { type: "text", text: "Analyze this crop leaf photo and respond with the JSON object described in your instructions." }
                        ]
                    }]
                })
            });

            if (!response.ok) {
                const errText = await response.text();
                console.error("Anthropic API error, falling back to mock engine:", response.status, errText);
                return res.json(mockDiagnose(base64Image));
            }

            const data = await response.json();
            const textBlock = (data.content || []).map((b) => b.text || "").join("\n");
            const clean = textBlock.replace(/```json|```/g, "").trim();

            let parsed;
            try {
                parsed = JSON.parse(clean);
            } catch (e) {
                console.error("Failed to parse model output, falling back to mock engine:", clean);
                return res.json(mockDiagnose(base64Image));
            }

            res.json(parsed);
        } catch (apiErr) {
            console.error("Anthropic API call failed, falling back to mock engine:", apiErr);
            return res.json(mockDiagnose(base64Image));
        }
    } catch (err) {
        console.error("Server error:", err);
        res.status(500).json({ error: "Server error — check server logs" });
    }
});

app.get("/api/mandi", async(req, res) => {
    try {
        const crop = req.query.crop;
        if (!crop) {
            return res.status(400).json({ error: "Missing crop query parameter" });
        }
        const result = await getMandiPrices(crop);
        res.json(result);
    } catch (err) {
        console.error("Mandi route error:", err);
        res.status(500).json({ error: "Server error — check server logs" });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`FasalMitra AI running at http://localhost:${PORT}`);
});