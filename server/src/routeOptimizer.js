export function optimizeRoute(store, selectedProducts) {
  const aisleById = new Map(store.aisles.map((aisle) => [aisle.id, aisle]));
  const stops = selectedProducts
    .map((item) => {
      const aisle = aisleById.get(item.location.aisleId);
      return aisle ? { ...aisle, productName: item.name, shelf: item.location.shelf, level: item.location.level } : null;
    })
    .filter(Boolean);

  const uniqueStops = dedupeStops(stops);
  const orderedStops = nearestNeighbor(store.entrance, uniqueStops);
  const route = [
    { label: "Entrance", type: "entrance", ...store.entrance },
    ...orderedStops.map((stop) => ({
      label: `${stop.name} - ${stop.productNames.join(", ")}`,
      type: "aisle",
      x: stop.x,
      y: stop.y,
      shelf: stop.shelves.join(", "),
      level: stop.levels.join(", ")
    })),
    { label: "Cashier", type: "cashier", ...store.cashier }
  ];

  return {
    route,
    distanceUnits: calculateDistance(route),
    estimatedMinutes: Math.max(2, Math.round(calculateDistance(route) * 0.75))
  };
}

function dedupeStops(stops) {
  const grouped = new Map();
  for (const stop of stops) {
    const current = grouped.get(stop.id) ?? { ...stop, productNames: [], shelves: [], levels: [] };
    current.productNames.push(stop.productName);
    current.shelves.push(stop.shelf);
    current.levels.push(`Level ${stop.level}`);
    grouped.set(stop.id, current);
  }
  return [...grouped.values()];
}

function nearestNeighbor(start, stops) {
  const remaining = [...stops];
  const ordered = [];
  let cursor = start;

  while (remaining.length) {
    remaining.sort((a, b) => manhattan(cursor, a) - manhattan(cursor, b));
    const next = remaining.shift();
    ordered.push(next);
    cursor = next;
  }

  return ordered;
}

function calculateDistance(route) {
  return route.slice(1).reduce((sum, point, index) => sum + manhattan(route[index], point), 0);
}

function manhattan(a, b) {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
}
