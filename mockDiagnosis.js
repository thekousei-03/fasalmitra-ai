// Free, local, offline diagnosis engine.
// Used as a fallback when the real Claude vision API isn't available (no API key
// or no credits) so the demo still works end-to-end at zero cost. Same JSON shape
// as the real AI response, so swapping in a trained model later needs no frontend
// changes — just replace how `diagnose()` decides which profile to return.

const PROFILES = [{
        cropGuess: "Tomato",
        issueName: "Early Blight (Alternaria solani)",
        issueType: "disease",
        confidence: "medium",
        severity: "medium",
        symptoms: [
            "Dark concentric rings on older, lower leaves",
            "Yellowing around the spots, leaves drying from the base up"
        ],
        treatmentSteps: [
            "Remove and destroy affected leaves to stop spread",
            "Apply a copper-based or mancozeb fungicide every 7–10 days",
            "Avoid overhead watering — water at the base instead"
        ],
        prevention: [
            "Rotate crops each season, avoid planting tomato after tomato",
            "Space plants for airflow and stake them off the soil"
        ],
        fertilizerAdvice: "Balanced NPK; avoid excess nitrogen which softens tissue and invites blight.",
        irrigationAdvice: "Water early morning at soil level; keep foliage dry to slow fungal spread.",
        notes: "Simulated demo result — production build will use a trained CNN, see Tech Stack."
    },
    {
        cropGuess: "Cotton",
        issueName: "Aphid Infestation",
        issueType: "pest",
        confidence: "medium",
        severity: "low",
        symptoms: [
            "Clusters of small insects under leaves, curling new growth",
            "Sticky honeydew residue attracting ants"
        ],
        treatmentSteps: [
            "Spray neem oil solution (5%) directly on affected undersides",
            "Introduce or protect natural predators like ladybird beetles",
            "Re-check in 4–5 days; repeat spray if aphids persist"
        ],
        prevention: [
            "Avoid excess nitrogen fertilizer, which encourages soft new growth aphids prefer",
            "Monitor weekly during early vegetative stage"
        ],
        fertilizerAdvice: "Reduce nitrogen slightly this cycle; balance with potassium for stronger stems.",
        irrigationAdvice: "Maintain normal irrigation schedule — pest pressure isn't water-related here.",
        notes: "Simulated demo result — production build will use a trained CNN, see Tech Stack."
    },
    {
        cropGuess: "Wheat",
        issueName: "Nitrogen Deficiency",
        issueType: "nutrient_deficiency",
        confidence: "low",
        severity: "medium",
        symptoms: [
            "Uniform yellowing starting from older, lower leaves",
            "Stunted growth compared to surrounding plants"
        ],
        treatmentSteps: [
            "Apply urea top-dressing at recommended local rate",
            "Split the dose — half now, half after 2–3 weeks",
            "Recheck leaf color after 7 days for improvement"
        ],
        prevention: [
            "Soil-test before each season to plan fertilizer dose accurately",
            "Incorporate crop residue or compost to build long-term soil nitrogen"
        ],
        fertilizerAdvice: "Apply urea (46-0-0) top-dressing; split into two applications 2–3 weeks apart.",
        irrigationAdvice: "Irrigate lightly right after top-dressing to help nutrients reach the root zone.",
        notes: "Simulated demo result — production build will use a trained CNN, see Tech Stack."
    },
    {
        cropGuess: "Chilli",
        issueName: "Bacterial Leaf Spot",
        issueType: "disease",
        confidence: "medium",
        severity: "high",
        symptoms: [
            "Small water-soaked spots turning dark brown with yellow halo",
            "Spots merging into larger dead patches in humid weather"
        ],
        treatmentSteps: [
            "Remove and burn/bury severely infected plants to limit spread",
            "Spray copper oxychloride at first sign of spotting",
            "Avoid working in the field when leaves are wet"
        ],
        prevention: [
            "Use certified disease-free seed next season",
            "Avoid dense planting; ensure good drainage after rain"
        ],
        fertilizerAdvice: "Avoid excess nitrogen during outbreak; it delays plant recovery.",
        irrigationAdvice: "Switch to drip or furrow irrigation — overhead watering spreads bacteria.",
        notes: "Simulated demo result — production build will use a trained CNN, see Tech Stack."
    },
    {
        cropGuess: "Soybean",
        issueName: "Healthy — no significant issue detected",
        issueType: "healthy",
        confidence: "medium",
        severity: "low",
        symptoms: [
            "Uniform green color across the leaf surface",
            "No visible spots, curling, or insect damage"
        ],
        treatmentSteps: [
            "No treatment needed at this time",
            "Continue routine monitoring every few days",
            "Maintain current watering and fertilizer schedule"
        ],
        prevention: [
            "Keep monitoring weekly, especially after rain",
            "Rotate crops next season as a general precaution"
        ],
        fertilizerAdvice: "Current nutrition appears adequate; maintain standard seasonal schedule.",
        irrigationAdvice: "Maintain current irrigation routine; no adjustment needed.",
        notes: "Simulated demo result — production build will use a trained CNN, see Tech Stack."
    },
    {
        cropGuess: "Rice",
        issueName: "Leaf Blast (Magnaporthe oryzae)",
        issueType: "disease",
        confidence: "medium",
        severity: "high",
        symptoms: [
            "Spindle-shaped grey-centered lesions with brown margins",
            "Lesions merging, causing leaf tips to wither"
        ],
        treatmentSteps: [
            "Apply a tricyclazole-based fungicide as soon as lesions appear",
            "Drain excess standing water temporarily to reduce humidity",
            "Remove and destroy severely infected leaves"
        ],
        prevention: [
            "Use blast-resistant seed varieties where available",
            "Avoid excess nitrogen and dense sowing, both raise blast risk"
        ],
        fertilizerAdvice: "Reduce nitrogen dose this cycle; split remaining doses across growth stages.",
        irrigationAdvice: "Avoid water stagnation; maintain shallow, well-drained flooding instead.",
        notes: "Simulated demo result — production build will use a trained CNN, see Tech Stack."
    }
];

/**
 * Deterministic selection: the same photo always returns the same profile,
 * so the demo feels consistent rather than random on repeated clicks.
 */
import { createHash } from "crypto";

function diagnose(base64Image) {
    const digest = createHash("sha256").update(base64Image).digest("hex");
    const num = parseInt(digest.slice(0, 8), 16);
    const index = num % PROFILES.length;
    return PROFILES[index];
}

export { diagnose };