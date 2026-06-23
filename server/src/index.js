import "dotenv/config";
import cors from "cors";
import express from "express";
import mongoose from "mongoose";
import { stores } from "./data.js";
import { understandBasket, explainRecommendation } from "./agent.js";
import { optimizeRoute } from "./routeOptimizer.js";

const app = express();
const port = process.env.PORT || 5000;

app.use(cors({ origin: process.env.CLIENT_ORIGIN || "http://localhost:5173" }));
app.use(express.json());

if (process.env.MONGODB_URI) {
  mongoose
    .connect(process.env.MONGODB_URI)
    .then(() => console.log("MongoDB connected"))
    .catch((error) => console.warn("MongoDB connection skipped:", error.message));
}

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, ai: Boolean(process.env.OPENAI_API_KEY), stores: stores.length });
});

app.get("/api/stores", (_req, res) => {
  res.json(stores);
});

app.get("/api/admin/insights", (_req, res) => {
  res.json({
    topSearches: ["milk", "toothpaste", "rice", "shampoo", "diapers"],
    outOfStockSignals: [
      { product: "Dove Shampoo 340ml", branch: "FreshMart City Center", missedSearches: 23 },
      { product: "Dishwash Liquid 500ml", branch: "FreshMart Lakeside", missedSearches: 11 }
    ],
    staffLoadReduction: "Estimated 34% fewer repetitive product-location questions",
    layoutInsight: "Personal Care receives many route requests. Add signage near Aisle 4 / Beauty."
  });
});

app.post("/api/agent/shop", async (req, res) => {
  const { basketText } = req.body;
  if (!basketText?.trim()) {
    return res.status(400).json({ message: "basketText is required" });
  }

  const allProducts = stores.flatMap((store) => store.products);
  const understanding = await understandBasket(basketText, uniqueProducts(allProducts));
  const comparisons = stores.map((store) => compareStore(store, understanding.items));
  const bestStore = chooseBestStore(comparisons);
  const explanation = await explainRecommendation({
    requestedItems: understanding.items,
    bestStore,
    comparisons
  });

  res.json({
    requestedItems: understanding.items,
    understandingNote: understanding.note,
    recommendation: explanation,
    bestStoreId: bestStore.id,
    comparisons
  });
});

function compareStore(store, requestedItems) {
  const matches = requestedItems.map((item) => {
    const product = findProduct(store.products, item);
    return {
      requested: item,
      product,
      available: Boolean(product?.available)
    };
  });

  const availableProducts = matches.filter((match) => match.available).map((match) => match.product);
  const route = optimizeRoute(store, availableProducts);
  const missingItems = matches.filter((match) => !match.available).map((match) => match.requested);

  return {
    id: store.id,
    name: store.name,
    address: store.address,
    distanceKm: store.distanceKm,
    hours: store.hours,
    aisles: store.aisles,
    cashier: store.cashier,
    entrance: store.entrance,
    availableCount: availableProducts.length,
    totalRequested: requestedItems.length,
    missingItems,
    foundItems: matches.filter((match) => match.product).map((match) => match.product),
    alternatives: missingItems.map((item) => ({
      item,
      suggestions: suggestAlternatives(store.products, item)
    })),
    route
  };
}

function chooseBestStore(comparisons) {
  return [...comparisons].sort((a, b) => {
    const availabilityScore = b.availableCount - a.availableCount;
    if (availabilityScore !== 0) return availabilityScore;
    const routeScore = a.route.estimatedMinutes - b.route.estimatedMinutes;
    if (routeScore !== 0) return routeScore;
    return a.distanceKm - b.distanceKm;
  })[0];
}

function findProduct(products, query) {
  const normalized = query.toLowerCase();
  return products.find((product) => product.name.toLowerCase() === normalized && product.available)
    || products.find((product) => product.name.toLowerCase().includes(normalized) && product.available)
    || products.find((product) => product.keywords.toLowerCase().includes(normalized) && product.available)
    || products.find((product) => product.name.toLowerCase() === normalized)
    || products.find((product) => product.name.toLowerCase().includes(normalized))
    || products.find((product) => product.keywords.toLowerCase().includes(normalized));
}

function suggestAlternatives(products, item) {
  const words = item.toLowerCase().split(/\s+/).filter((word) => word.length > 3);
  return products
    .filter((product) => product.available)
    .filter((product) => words.some((word) => `${product.name} ${product.keywords} ${product.category}`.toLowerCase().includes(word)))
    .slice(0, 3)
    .map((product) => product.name);
}

function uniqueProducts(products) {
  return [...new Map(products.map((product) => [product.name, product])).values()];
}

app.listen(port, () => {
  console.log(`AisleMate AI server running on http://localhost:${port}`);
});
