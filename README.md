# AisleMate AI

Agentic supermarket navigator for Track 1 retail/business transformation.

## What It Shows

- Supermarket POV: two branch profiles, aisle maps, inventory, product locations, and manager insights.
- Customer POV: multi-product basket search, branch comparison, AI recommendations, alternatives, and shortest basket route.
- AI agent layer: OpenAI turns natural language customer intent into structured products, reasoning, and helpful explanations.
- Deterministic logic: inventory checks and route optimization stay predictable and explainable.

## Setup

1. Install dependencies:

```powershell
npm run install:all
```

2. Create `server/.env`:

```env
OPENAI_API_KEY=your_openai_api_key_here
PORT=5000
```

`MONGODB_URI` is optional. The prototype uses seeded in-memory data by default so the demo runs quickly.

3. Start the app:

```powershell
npm run dev
```

Frontend: `http://localhost:5173`

Backend: `http://localhost:5000`

## Demo Flow

1. Open the Admin Portal and show two supermarket branches with aisle/product data.
2. Open Customer Assistant.
3. Add multiple products such as `milk`, `bread`, `toothpaste`, `rice`, and `shampoo`.
4. Run the AI shopping agent.
5. Show the best branch, missing items, alternatives, and optimized route from entrance to cashier.
