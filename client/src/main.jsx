import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Activity,
  BarChart3,
  Bot,
  Building2,
  CheckCircle2,
  ChevronRight,
  Clock3,
  Layers3,
  MapPin,
  PackageCheck,
  Radar,
  Route,
  Search,
  ShieldCheck,
  ShoppingBasket,
  Sparkles,
  Store,
  Tags,
  TrendingUp,
  XCircle
} from "lucide-react";
import "./styles.css";

const API_BASE = import.meta.env.VITE_API_BASE || "";
const QUICK_BASKETS = [
  "milk, bread, toothpaste, rice, shampoo",
  "eggs, diapers, dishwash liquid, milk",
  "breakfast items and baby diapers",
  "oral care, basmati rice, hair shampoo"
];
const CUSTOMER_FLOW = [
  { title: "Basket Input", detail: "Customer enters one item or a full shopping list." },
  { title: "AI Product Match", detail: "Agent converts vague text into real catalogue items." },
  { title: "Branch Decision", detail: "System compares stock, distance, missing items, and substitutions." },
  { title: "Shortest Route", detail: "Route optimizer orders shelves from entrance to cashier." }
];
const SUPERMARKET_FLOW = [
  { title: "Create Branch", detail: "Store adds address, opening hours, entrance, and cashier points." },
  { title: "Map Aisles", detail: "Admin defines aisles, shelves, shelf levels, and product zones." },
  { title: "Assign Products", detail: "Products are linked to exact aisle, shelf, level, price, and stock." },
  { title: "Analyze Demand", detail: "Manager sees searches, out-of-stock signals, and layout friction." }
];

function App() {
  const [view, setView] = useState("customer");
  const [stores, setStores] = useState([]);
  const [insights, setInsights] = useState(null);

  useEffect(() => {
    fetch(`${API_BASE}/api/stores`).then((res) => res.json()).then(setStores);
    fetch(`${API_BASE}/api/admin/insights`).then((res) => res.json()).then(setInsights);
  }, []);

  return (
    <main className="shell">
      <nav className="topbar">
        <div className="brand">
          <div className="brandMark"><ShoppingBasket size={23} /></div>
          <div>
            <h1>AisleMate AI</h1>
            <p>Agentic retail intelligence</p>
          </div>
        </div>
        <div className="switcher" aria-label="Portal switcher">
          <button className={view === "customer" ? "active" : ""} onClick={() => setView("customer")}>
            <Bot size={17} /> Customer
          </button>
          <button className={view === "admin" ? "active" : ""} onClick={() => setView("admin")}>
            <Building2 size={17} /> Supermarket
          </button>
        </div>
      </nav>

      {view === "customer" ? <CustomerView stores={stores} /> : <AdminView stores={stores} insights={insights} />}
    </main>
  );
}

function CustomerView({ stores }) {
  const [basketText, setBasketText] = useState(QUICK_BASKETS[0]);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const best = result?.comparisons.find((store) => store.id === result.bestStoreId);
  const activeStore = best ?? stores[0];
  const parsedItems = result?.requestedItems ?? basketText.split(/[,;\n]+/).map((item) => item.trim()).filter(Boolean);

  async function runAgent() {
    setLoading(true);
    setError("");
    try {
      const response = await fetch(`${API_BASE}/api/agent/shop`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ basketText })
      });
      if (!response.ok) throw new Error("Agent service unavailable");
      setResult(await response.json());
    } catch (agentError) {
      setError(agentError.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="workspace">
      <div className="customerHero">
        <div className="heroCopy">
          <div className="eyebrow"><Sparkles size={16} /> Customer POV</div>
          <h2>Shopping list to best branch to shortest in-store route.</h2>
          <p>The customer side only works because the supermarket side has already digitized branches, aisles, shelves, products, and stock.</p>
        </div>
        <div className="heroStats" aria-label="Live demo stats">
          <StatPill icon={<Store />} label="Branches" value={stores.length || 2} />
          <StatPill icon={<PackageCheck />} label="Mapped items" value="16" />
          <StatPill icon={<Clock3 />} label="Route ETA" value={best ? `${best.route.estimatedMinutes}m` : "--"} />
        </div>
      </div>

      <WorkflowBoard title="Customer Logic" steps={CUSTOMER_FLOW} />

      <div className="customerLayout">
        <aside className="panel plannerPanel">
          <div className="panelHeader">
            <div>
              <span className="kicker">Step 1</span>
              <h3>Customer Basket</h3>
            </div>
            <Bot size={22} />
          </div>
          <textarea value={basketText} onChange={(event) => setBasketText(event.target.value)} />
          <div className="quickGrid">
            {QUICK_BASKETS.map((basket) => (
              <button key={basket} onClick={() => setBasketText(basket)}>{basket}</button>
            ))}
          </div>
          <button className="primary" onClick={runAgent} disabled={loading}>
            <Radar size={18} /> {loading ? "Agents Planning..." : "Run Agent Workflow"}
          </button>
          {error && <div className="errorNote">{error}</div>}

          <div className="basketPreview">
            <span className="kicker">Detected Basket</span>
            <div className="chips">
              {parsedItems.map((item) => <span key={item}>{item}</span>)}
            </div>
          </div>
        </aside>

        <section className="stack">
          <div className="agentStrip">
            <AgentStep icon={<Search />} title="2. Understand" active={Boolean(result)} />
            <AgentStep icon={<PackageCheck />} title="3. Check Stock" active={Boolean(result)} />
            <AgentStep icon={<Store />} title="4. Compare Branches" active={Boolean(result)} />
            <AgentStep icon={<Route />} title="5. Optimize Route" active={Boolean(result)} />
          </div>

          <div className="branchGrid">
            {(result?.comparisons ?? stores).map((store) => (
              <BranchCard key={store.id} store={store} isBest={store.id === result?.bestStoreId} />
            ))}
          </div>

          <div className="panel recommendationPanel">
            <div className="panelHeader">
              <div>
                <span className="kicker">Decision Output</span>
                <h3>{best ? best.name : "Awaiting Branch Decision"}</h3>
              </div>
              <ShieldCheck size={22} />
            </div>
            <p>{result?.recommendation ?? "Add a basket and run the agent workflow to compare availability, distance, substitutions, and walking time."}</p>
            {result?.understandingNote && <small>{result.understandingNote}</small>}
          </div>
        </section>

        <section className="panel mapPanel">
          <div className="panelHeader">
            <div>
              <span className="kicker">Digital Store Twin</span>
              <h3>{activeStore?.name ?? "Route Output"}</h3>
            </div>
            <Layers3 size={22} />
          </div>
          {activeStore ? <StoreMap store={activeStore} /> : <EmptyRoute />}
        </section>
      </div>
    </section>
  );
}

function AgentStep({ icon, title, active }) {
  return (
    <div className={`agentStep ${active ? "active" : ""}`}>
      {icon}
      <span>{title}</span>
      <ChevronRight size={15} />
    </div>
  );
}

function BranchCard({ store, isBest }) {
  const hasComparison = typeof store.availableCount === "number";
  const coverage = hasComparison ? Math.round((store.availableCount / store.totalRequested) * 100) : 0;

  return (
    <article className={`branchCard ${isBest ? "best" : ""}`}>
      <div className="branchTop">
        <div>
          <span className="kicker">{store.distanceKm} km away</span>
          <h3>{store.name}</h3>
        </div>
        {isBest && <strong className="badge">Best</strong>}
      </div>
      <p><MapPin size={14} /> {store.address ?? "Branch address"} | {store.hours}</p>
      {hasComparison ? (
        <>
          <div className="scoreLine">
            <span style={{ width: `${coverage}%` }} />
          </div>
          <div className="branchStats">
            <span><CheckCircle2 size={15} /> {store.availableCount}/{store.totalRequested} items</span>
            <span><Route size={15} /> {store.route.estimatedMinutes} min</span>
          </div>
        </>
      ) : (
        <div className="branchStats">
          <span><Store size={15} /> {store.products?.length ?? 0} products</span>
          <span><Layers3 size={15} /> {store.aisles?.length ?? 0} aisles</span>
        </div>
      )}
      {store.missingItems?.length > 0 && (
        <div className="missing">
          <XCircle size={15} />
          <span>Missing: {store.missingItems.join(", ")}</span>
        </div>
      )}
      {store.alternatives?.some((item) => item.suggestions.length) && (
        <div className="alternatives">
          <span className="kicker">Alternatives</span>
          {store.alternatives.map((item) => item.suggestions.length ? (
            <small key={item.item}>{item.item}: {item.suggestions.join(", ")}</small>
          ) : null)}
        </div>
      )}
    </article>
  );
}

function StoreMap({ store }) {
  const fallbackRoute = {
    route: [
      { label: "Entrance", type: "entrance", ...store.entrance },
      { label: "Cashier", type: "cashier", ...store.cashier }
    ],
    estimatedMinutes: "--"
  };
  const routeData = store.route ?? fallbackRoute;
  const points = routeData.route;
  const maxX = Math.max(...points.map((point) => point.x), ...store.aisles.map((aisle) => aisle.x), 12);
  const maxY = Math.max(...points.map((point) => point.y), ...store.aisles.map((aisle) => aisle.y), 7);

  return (
    <div className="mapWrap">
      <div className="mapCanvas">
        <svg className="storeMap" viewBox={`-1 -1 ${maxX + 3} ${maxY + 3}`} role="img" aria-label="Store route map">
          <defs>
            <pattern id="grid" width="1" height="1" patternUnits="userSpaceOnUse">
              <path d="M 1 0 L 0 0 0 1" fill="none" stroke="#d9e3df" strokeWidth="0.025" />
            </pattern>
          </defs>
          <rect x="-1" y="-1" width={maxX + 3} height={maxY + 3} fill="url(#grid)" />
          <polyline
            points={points.map((point) => `${point.x},${point.y}`).join(" ")}
            fill="none"
            stroke="#0f9f8f"
            strokeWidth="0.18"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {store.aisles.map((aisle) => (
            <g key={aisle.id}>
              <rect x={aisle.x - 0.68} y={aisle.y - 0.42} width="1.36" height="0.84" rx="0.08" fill="#ffffff" stroke="#b8c5d6" strokeWidth="0.045" />
              <rect x={aisle.x - 0.58} y={aisle.y - 0.28} width="1.16" height="0.1" rx="0.03" fill="#f4b860" />
              <rect x={aisle.x - 0.58} y={aisle.y - 0.04} width="1.16" height="0.1" rx="0.03" fill="#62b6cb" />
              <rect x={aisle.x - 0.58} y={aisle.y + 0.2} width="1.16" height="0.1" rx="0.03" fill="#84a98c" />
              <text x={aisle.x} y={aisle.y + 0.62} textAnchor="middle" fontSize="0.22" fill="#26384f">{aisle.name}</text>
            </g>
          ))}
          {points.map((point, index) => (
            <g key={`${point.label}-${index}`}>
              <circle cx={point.x} cy={point.y} r="0.24" fill={point.type === "cashier" ? "#e66f51" : point.type === "entrance" ? "#2f6690" : "#0f9f8f"} />
              <text x={point.x} y={point.y + 0.08} textAnchor="middle" fontSize="0.22" fontWeight="700" fill="#ffffff">{index + 1}</text>
            </g>
          ))}
        </svg>
      </div>
      <div className="routeDock">
        <div className="routeMetric">
          <span>Estimated Walk</span>
          <strong>{routeData.estimatedMinutes} min</strong>
        </div>
        <ol className="routeSteps">
          {points.map((point, index) => (
            <li key={`${point.label}-step`}>
              <b>{index + 1}</b>
              <span>
                <strong>{point.label}</strong>
                {point.shelf && <small>{point.shelf} | {point.level}</small>}
              </span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

function EmptyRoute() {
  return (
    <div className="empty">
      <Route size={36} />
      <p>Awaiting basket route</p>
    </div>
  );
}

function AdminView({ stores, insights }) {
  const totalProducts = useMemo(() => stores.reduce((sum, store) => sum + store.products.length, 0), [stores]);
  const outOfStock = useMemo(() => stores.flatMap((store) => store.products).filter((product) => !product.available).length, [stores]);

  return (
    <section className="workspace adminWorkspace">
      <div className="adminHero">
        <div>
          <div className="eyebrow"><Building2 size={16} /> Supermarket POV</div>
          <h2>Build the digital store that powers customer navigation.</h2>
        </div>
        <div className="heroStats">
          <StatPill icon={<Store />} label="Branches" value={stores.length} />
          <StatPill icon={<ShoppingBasket />} label="Products" value={totalProducts} />
          <StatPill icon={<XCircle />} label="Out of stock" value={outOfStock} />
        </div>
      </div>

      <WorkflowBoard title="Supermarket Setup Logic" steps={SUPERMARKET_FLOW} />

      <div className="metricBand">
        <Metric icon={<Activity />} label="Search Deflection" value="34%" tone="blue" />
        <Metric icon={<TrendingUp />} label="Discoverability" value="+21%" tone="green" />
        <Metric icon={<Clock3 />} label="Avg. Route Save" value="6m" tone="amber" />
      </div>

      <div className="adminGrid">
        {stores.map((store) => (
          <div className="panel branchOps" key={store.id}>
            <div className="panelHeader">
              <div>
                <span className="kicker">Branch Digital Twin | {store.address}</span>
                <h3>{store.name}</h3>
              </div>
              <Store size={22} />
            </div>
            <div className="aisleRail">
              {store.aisles.map((aisle) => <span key={aisle.id}>{aisle.name}</span>)}
            </div>
            <div className="productTable">
              {store.products.map((product) => (
                <div className="productRow" key={product.id}>
                  <span>
                    <strong>{product.name}</strong>
                    <small>{product.category} | {product.location.aisleId.toUpperCase()} | {product.location.shelf} | Level {product.location.level}</small>
                  </span>
                  <span className={product.available ? "stock good" : "stock bad"}>{product.available ? `${product.stock} in stock` : "Out"}</span>
                </div>
              ))}
            </div>
          </div>
        ))}

        <div className="panel insights">
          <div className="panelHeader">
            <div>
              <span className="kicker">After Customer Usage</span>
              <h3>Demand, layout, and staff signals</h3>
            </div>
            <BarChart3 size={22} />
          </div>
          {insights && (
            <div className="insightGrid">
              <div className="insightLead">
                <p>{insights.staffLoadReduction}</p>
                <p>{insights.layoutInsight}</p>
              </div>
              <div>
                <h4>Top Searches</h4>
                <div className="chips">{insights.topSearches.map((item) => <span key={item}>{item}</span>)}</div>
              </div>
              <div>
                <h4>Out-of-stock Signals</h4>
                {insights.outOfStockSignals.map((item) => (
                  <div className="signal" key={`${item.branch}-${item.product}`}>
                    <Tags size={16} />
                    <span>
                      <strong>{item.product}</strong>
                      <small>{item.branch} | {item.missedSearches} missed searches</small>
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function WorkflowBoard({ title, steps }) {
  return (
    <section className="workflowBoard" aria-label={title}>
      <div className="workflowTitle">
        <span className="kicker">{title}</span>
        <strong>Input to agent reasoning to business output</strong>
      </div>
      <div className="workflowSteps">
        {steps.map((step, index) => (
          <div className="workflowStep" key={step.title}>
            <b>{index + 1}</b>
            <span>
              <strong>{step.title}</strong>
              <small>{step.detail}</small>
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}

function StatPill({ icon, label, value }) {
  return (
    <div className="statPill">
      {icon}
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function Metric({ icon, label, value, tone }) {
  return (
    <div className={`metric ${tone}`}>
      {icon}
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

createRoot(document.getElementById("root")).render(<App />);
