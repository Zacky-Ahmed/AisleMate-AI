export const stores = [
  {
    id: "freshmart-city",
    name: "FreshMart City Center",
    distanceKm: 1.2,
    address: "Main Street, City Center",
    hours: "8:00 AM - 10:00 PM",
    entrance: { x: 0, y: 0 },
    cashier: { x: 10, y: 0 },
    aisles: [
      { id: "a1", name: "Bakery", x: 2, y: 2 },
      { id: "a2", name: "Dairy", x: 4, y: 2 },
      { id: "a3", name: "Grocery", x: 6, y: 2 },
      { id: "a4", name: "Personal Care", x: 8, y: 2 },
      { id: "a5", name: "Household", x: 3, y: 5 },
      { id: "a6", name: "Baby Care", x: 7, y: 5 }
    ],
    products: [
      product("p1", "Anchor Fresh Milk 1L", "milk dairy fresh milk", "Dairy", 520, 21, "a2", "Shelf B", 2),
      product("p2", "Whole Wheat Bread", "bread bakery breakfast", "Bakery", 390, 18, "a1", "Shelf A", 1),
      product("p3", "Colgate Toothpaste 120g", "toothpaste oral care dental", "Personal Care", 450, 12, "a4", "Shelf C", 2),
      product("p4", "Basmati Rice 5kg", "rice basmati grocery grains", "Grocery", 2450, 8, "a3", "Shelf D", 3),
      product("p5", "Dove Shampoo 340ml", "shampoo hair care", "Personal Care", 1150, 0, "a4", "Shelf E", 1),
      product("p6", "Sunsilk Shampoo 340ml", "shampoo hair care alternative", "Personal Care", 980, 14, "a4", "Shelf E", 2),
      product("p7", "Baby Diapers M Pack", "diapers baby care", "Baby Care", 3150, 5, "a6", "Shelf F", 1),
      product("p8", "Dishwash Liquid 500ml", "dishwash household cleaning", "Household", 620, 16, "a5", "Shelf A", 2)
    ]
  },
  {
    id: "freshmart-lakeside",
    name: "FreshMart Lakeside",
    distanceKm: 2.1,
    address: "Lake Road, Lakeside",
    hours: "7:30 AM - 11:00 PM",
    entrance: { x: 0, y: 0 },
    cashier: { x: 12, y: 0 },
    aisles: [
      { id: "b1", name: "Fresh Bakery", x: 2, y: 3 },
      { id: "b2", name: "Dairy & Chilled", x: 5, y: 3 },
      { id: "b3", name: "Rice & Staples", x: 8, y: 3 },
      { id: "b4", name: "Beauty", x: 10, y: 5 },
      { id: "b5", name: "Home Care", x: 4, y: 6 },
      { id: "b6", name: "Baby World", x: 8, y: 6 }
    ],
    products: [
      product("q1", "Anchor Fresh Milk 1L", "milk dairy fresh milk", "Dairy", 515, 13, "b2", "Shelf C", 1),
      product("q2", "Whole Wheat Bread", "bread bakery breakfast", "Bakery", 410, 25, "b1", "Shelf A", 2),
      product("q3", "Colgate Toothpaste 120g", "toothpaste oral care dental", "Personal Care", 445, 11, "b4", "Shelf B", 2),
      product("q4", "Basmati Rice 5kg", "rice basmati grocery grains", "Grocery", 2390, 9, "b3", "Shelf D", 1),
      product("q5", "Dove Shampoo 340ml", "shampoo hair care", "Personal Care", 1120, 7, "b4", "Shelf C", 1),
      product("q6", "Baby Diapers M Pack", "diapers baby care", "Baby Care", 3100, 9, "b6", "Shelf F", 2),
      product("q7", "Dishwash Liquid 500ml", "dishwash household cleaning", "Household", 600, 0, "b5", "Shelf E", 2),
      product("q8", "Brown Eggs 10 Pack", "eggs breakfast protein", "Dairy", 780, 18, "b2", "Shelf D", 1)
    ]
  }
];

function product(id, name, keywords, category, price, stock, aisleId, shelf, level) {
  return {
    id,
    name,
    keywords,
    category,
    price,
    stock,
    available: stock > 0,
    location: { aisleId, shelf, level }
  };
}
