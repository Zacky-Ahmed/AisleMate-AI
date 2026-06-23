import OpenAI from "openai";

const client = process.env.OPENAI_API_KEY ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY }) : null;

export async function understandBasket(rawInput, allProducts) {
  const fallback = fallbackBasket(rawInput, allProducts);
  if (!client) {
    return {
      items: fallback,
      note: "OPENAI_API_KEY is not configured, so keyword matching was used."
    };
  }

  try {
    const response = await client.responses.create({
      model: process.env.OPENAI_MODEL || "gpt-4.1-mini",
      input: [
        {
          role: "system",
          content:
            "You are the Product Understanding Agent for a supermarket locator. Map customer shopping text to product names from the catalog. Return only strict JSON."
        },
        {
          role: "user",
          content: JSON.stringify({
            customerInput: rawInput,
            catalog: allProducts.map((p) => ({ name: p.name, category: p.category, keywords: p.keywords })),
            requiredJsonShape: { items: ["canonical product name"], intentSummary: "short summary" }
          })
        }
      ],
      text: {
        format: {
          type: "json_schema",
          name: "basket_understanding",
          schema: {
            type: "object",
            additionalProperties: false,
            properties: {
              items: { type: "array", items: { type: "string" } },
              intentSummary: { type: "string" }
            },
            required: ["items", "intentSummary"]
          }
        }
      }
    });

    const parsed = JSON.parse(response.output_text);
    return {
      items: parsed.items.length ? parsed.items : fallback,
      note: parsed.intentSummary
    };
  } catch (error) {
    return {
      items: fallback,
      note: `AI parsing failed, so keyword matching was used. ${error.message}`
    };
  }
}

export async function explainRecommendation({ requestedItems, bestStore, comparisons }) {
  const fallback = `${bestStore.name} is recommended because it has ${bestStore.availableCount}/${requestedItems.length} requested items and an optimized route of ${bestStore.route.estimatedMinutes} minutes.`;
  if (!client) return fallback;

  try {
    const response = await client.responses.create({
      model: process.env.OPENAI_MODEL || "gpt-4.1-mini",
      input: [
        {
          role: "system",
          content:
            "You are the Branch Recommendation Agent. Explain the best supermarket choice in friendly, concise customer language."
        },
        {
          role: "user",
          content: JSON.stringify({
            requestedItems,
            recommendedBranch: bestStore.name,
            branchComparisons: comparisons.map((store) => ({
              name: store.name,
              distanceKm: store.distanceKm,
              availableCount: store.availableCount,
              missingItems: store.missingItems,
              routeMinutes: store.route.estimatedMinutes
            }))
          })
        }
      ]
    });

    return response.output_text || fallback;
  } catch {
    return fallback;
  }
}

function fallbackBasket(rawInput, products) {
  const terms = rawInput
    .toLowerCase()
    .split(/[,;\n]+/)
    .map((term) => term.trim())
    .filter(Boolean);

  return terms.map((term) => {
    const match = products.find((product) => {
      const haystack = `${product.name} ${product.category} ${product.keywords}`.toLowerCase();
      return haystack.includes(term) || term.split(/\s+/).some((word) => word.length > 2 && haystack.includes(word));
    });
    return match?.name || term;
  });
}
