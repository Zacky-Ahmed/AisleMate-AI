import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import { BarChart3, Bot, Building2, CheckCircle2, MapPin, Route, Search, ShoppingBasket, Store, XCircle } from "lucide-react";
import "./styles.css";

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:5000";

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
          <div className="brandMark"><ShoppingBasket size={22} /></div>
          <div>
            <h1>AisleMate AI</h1>
            <p>Agentic retail navigator</p>
          </div>
        </div>
        <div className="switcher">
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
  const [basketText, setBasketText] = useState("milk, bread, toothpaste, rice, shampoo");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const best = result?.comparisons.find((store) => store.id === result.bestStoreId);

  async function runAgent() {
    setLoading(true);
    const response = await fetch(`${API_BASE}/api/agent/shop`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ basketText })
    });
    setResult(await response.json());
    setLoading(false);
  }

  return (
    <section className="grid customerGrid">
      <div className="panel searchPanel">
        <div className="sectionTitle">
          <Search size={19} />
          <h2>Smart Basket Route</h2>
        </div>
        <textarea value={basketText} onChange={(event) => setBasketText(event.target.value)} />
        <button className="primary" onClick={runAgent} disabled={loading}>
          <Bot size={18} /> {loading ? "Agents thinking..." : "Run Shopping Agent"}
        </button>
        {result && (
          <div className="agentNote">
            <strong>AI Recommendation</strong>
            <p>{result.recommendation}</p>
            <small>{result.understandingNote}</small>
          </div>
        )}
      </div>

      <div className="panel">
        <div className="sectionTitle">
          <Store size={19} />
          <h2>Branch Comparison</h2>
        </div>
        <div className="comparisonList">
          {(result?.comparisons ?? stores).map((store) => (
            <BranchCard key={store.id} store={store} isBest={store.id === result?.bestStoreId} />
          ))}
        </div>
      </div>

      <div className="panel routePanel">
        <div className="sectionTitle">
          <Route size={19} />
          <h2>Optimized Store Route</h2>
        </div>
        {best ? <StoreMap store={best} /> : <EmptyRoute />}
      </div>
    </section>
  );
}

function BranchCard({ store, isBest }) {
  const hasComparison = typeof store.availableCount === "number";
  return (
    <article className={`branchCard ${isBest ? "best" : ""}`}>
      <div>
        <h3>{store.name}</h3>
        <p><MapPin size={14} /> {store.distanceKm} km • {store.hours}</p>
      </div>
      {hasComparison && (
        <div className="branchStats">
          <span><CheckCircle2 size={15} /> {store.availableCount}/{store.totalRequested} available</span>
          <span><Route size={15} /> {store.route.estimatedMinutes} min route</span>
        </div>
      )}
      {store.missingItems?.length > 0 && (
        <div className="missing">
          <XCircle size={15} />
          <span>Missing: {store.missingItems.join(", ")}</span>
        </div>
      )}
      {isBest && <strong className="badge">Best branch</strong>}
    </article>
  );
}

function StoreMap({ store }) {
  const points = store.route.route;
  const maxX = Math.max(...points.map((point) => point.x), ...store.aisles.map((aisle) => aisle.x), 12);
  const maxY = Math.max(...points.map((point) => point.y), ...store.aisles.map((aisle) => aisle.y), 7);

  return (
    <div className="mapWrap">
      <svg className="storeMap" viewBox={`-1 -1 ${maxX + 3} ${maxY + 3}`} role="img" aria-label="Store route map">
        <polyline
          points={points.map((point) => `${point.x},${point.y}`).join(" ")}
          fill="none"
          stroke="#14b8a6"
          strokeWidth="0.18"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {store.aisles.map((aisle) => (
          <g key={aisle.id}>
            <rect x={aisle.x - 0.55} y={aisle.y - 0.35} width="1.1" height="0.7" rx="0.08" fill="#e8eef8" stroke="#9aa9bd" strokeWidth="0.04" />
            <text x={aisle.x} y={aisle.y + 0.05} textAnchor="middle" fontSize="0.24" fill="#26384f">{aisle.name}</text>
          </g>
        ))}
        {points.map((point, index) => (
          <g key={`${point.label}-${index}`}>
            <circle cx={point.x} cy={point.y} r="0.22" fill={point.type === "cashier" ? "#f59e0b" : point.type === "entrance" ? "#2563eb" : "#14b8a6"} />
            <text x={point.x} y={point.y - 0.38} textAnchor="middle" fontSize="0.24" fill="#172033">{index + 1}</text>
          </g>
        ))}
      </svg>
      <ol className="routeSteps">
        {points.map((point, index) => (
          <li key={`${point.label}-step`}>
            <strong>{index + 1}. {point.label}</strong>
            {point.shelf && <span>{point.shelf} • {point.level}</span>}
          </li>
        ))}
      </ol>
    </div>
  );
}

function EmptyRoute() {
  return (
    <div className="empty">
      <Route size={36} />
      <p>Run the shopping agent to compare branches and generate the shortest basket path.</p>
    </div>
  );
}

function AdminView({ stores, insights }) {
  const totalProducts = useMemo(() => stores.reduce((sum, store) => sum + store.products.length, 0), [stores]);

  return (
    <section className="adminLayout">
      <div className="metricBand">
        <Metric icon={<Store />} label="Branches" value={stores.length} />
        <Metric icon={<ShoppingBasket />} label="Products mapped" value={totalProducts} />
        <Metric icon={<BarChart3 />} label="Staff load impact" value="34%" />
      </div>

      <div className="grid adminGrid">
        {stores.map((store) => (
          <div className="panel" key={store.id}>
            <div className="sectionTitle">
              <Building2 size={19} />
              <h2>{store.name}</h2>
            </div>
            <p className="muted">{store.address} • {store.hours}</p>
            <div className="productTable">
              {store.products.map((product) => (
                <div className="productRow" key={product.id}>
                  <span>
                    <strong>{product.name}</strong>
                    <small>{product.category} • {product.location.shelf} • Level {product.location.level}</small>
                  </span>
                  <span className={product.available ? "stock good" : "stock bad"}>{product.available ? `${product.stock} in stock` : "Out"}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
        <div className="panel insights">
          <div className="sectionTitle">
            <BarChart3 size={19} />
            <h2>Manager Insight Agent</h2>
          </div>
          {insights && (
            <>
              <p>{insights.staffLoadReduction}</p>
              <p>{insights.layoutInsight}</p>
              <h3>Top Searches</h3>
              <div className="chips">{insights.topSearches.map((item) => <span key={item}>{item}</span>)}</div>
              <h3>Out-of-stock Signals</h3>
              {insights.outOfStockSignals.map((item) => (
                <div className="signal" key={`${item.branch}-${item.product}`}>
                  <strong>{item.product}</strong>
                  <small>{item.branch} • {item.missedSearches} missed searches</small>
                </div>
              ))}
            </>
          )}
        </div>
      </div>
    </section>
  );
}

function Metric({ icon, label, value }) {
  return (
    <div className="metric">
      {icon}
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

createRoot(document.getElementById("root")).render(<App />);
