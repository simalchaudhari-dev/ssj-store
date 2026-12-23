export const SHOP_DATA = {
  shop: {
    name: "M/s. Joravarmal Surajmal & Son's",
    short: "JSS",
    tagline: "Supplier of all kinds of building materials and agriculture",
    address: "Jhalod Road, Limkheda, Dist. Dahod",
    phones: ["89806 60000", "94849 70000"],
    currency: "₹"
  },
  categories: [
    { id: "cement-steel", name: "Cement & Steel", icon: "brick" },
    { id: "roofing", name: "Roofing Sheets", icon: "roof" },
    { id: "plumbing", name: "Pipes & Plumbing", icon: "pipe" },
    { id: "chemicals", name: "Construction Chemicals", icon: "chemical" },
    { id: "tanks", name: "Water Tanks", icon: "tank" },
    { id: "pumps", name: "Pumps", icon: "pump" },
    { id: "farm", name: "Farm Machinery", icon: "farm" },
    { id: "generators", name: "Generators", icon: "generator" }
  ],
  // Demo prices only – replace with real rates later.
  products: [
    { id: 1, name: "UltraTech Weather Plus Cement 50 kg", cat: "cement-steel", brand: "UltraTech", price: 395, mrp: 430, unit: "bag", stock: 500, rating: 4.7, image: "/images/cement.jpg", desc: "The Engineer's Choice. Weather-resistant cement for strong slabs, columns and plaster." },
    { id: 2, name: "Kamdhenu TMT Steel Bar (Fe 500D)", cat: "cement-steel", brand: "Kamdhenu", price: 68, mrp: 74, unit: "kg", stock: 8000, rating: 4.6, image: "/images/tmt-steel.jpg", desc: "High strength earthquake-resistant TMT bars. Available in 8, 10, 12, 16, 20 mm." },
    { id: 3, name: "Steel Plate / Sheet (MS)", cat: "cement-steel", brand: "Local", price: 72, mrp: 80, unit: "kg", stock: 2500, rating: 4.3, image: "/images/steel-sheet.jpg", desc: "Mild steel sheets for fabrication, sheds and doors. Cut-to-size on request." },
    { id: 4, name: "Cement Roofing Sheet (Corrugated)", cat: "roofing", brand: "Local", price: 640, mrp: 700, unit: "sheet", stock: 300, rating: 4.2, image: "/images/cement-sheet.jpg", desc: "Durable fibre cement sheets for farms, godowns and sheds." },
    { id: 5, name: "Colour Coated Roofing Sheet", cat: "roofing", brand: "Local", price: 410, mrp: 460, unit: "per metre", stock: 1200, rating: 4.5, image: "/images/color-sheet.jpg", desc: "Colour coated profile sheets in blue, red and green. Rust-resistant finish." },
    { id: 6, name: "Astral PVC Pipes & Fittings", cat: "plumbing", brand: "Astral / Kothari", price: 185, mrp: 210, unit: "per piece", stock: 900, rating: 4.6, image: "/images/pvc-pipes.jpg", desc: "Complete range of Astral and Kothari PVC pipes, bends, tees and sockets." },
    { id: 7, name: "M.S. Square / Round Pipe (Fabrication)", cat: "plumbing", brand: "Local", price: 78, mrp: 85, unit: "kg", stock: 3000, rating: 4.4, image: "/images/ms-pipe.jpg", desc: "M.S. pipes for sheds, gates, grills and structural fabrication." },
    { id: 8, name: "HDPE Pipe & Coil (Irrigation)", cat: "plumbing", brand: "Local", price: 95, mrp: 110, unit: "per metre", stock: 2000, rating: 4.5, image: "/images/hdpe-pipes.jpg", desc: "Black and blue HDPE pipes for farm irrigation and borewell lines." },
    { id: 9, name: "Construction Chemical Combo (Waterproofing)", cat: "chemicals", brand: "Local", price: 1250, mrp: 1400, unit: "set", stock: 120, rating: 4.4, image: "/images/chemical.jpg", desc: "Waterproofing, bonding and curing chemicals for long-lasting construction." },
    { id: 10, name: "Sintex Water Tank 1000 L", cat: "tanks", brand: "Sintex", price: 6800, mrp: 7400, unit: "piece", stock: 40, rating: 4.8, image: "/images/water-tank.jpg", desc: "Multi-layer, UV-stabilised water storage tank. Hygienic and long lasting." },
    { id: 11, name: "Diesel Pump Set (Trolley Mounted)", cat: "pumps", brand: "Local", price: 58000, mrp: 63000, unit: "set", stock: 8, rating: 4.6, image: "/images/diesel-pump.jpg", desc: "Heavy duty diesel engine with centrifugal pump on trolley. Ideal for irrigation." },
    { id: 12, name: "Honda Petrol Water Pump", cat: "pumps", brand: "Honda", price: 24500, mrp: 26500, unit: "piece", stock: 15, rating: 4.7, image: "/images/honda-pump.jpg", desc: "Portable, fuel-efficient Honda pump. Easy to start, reliable in the field." },
    { id: 13, name: "Submersible Pump for Borewell", cat: "pumps", brand: "CRI", price: 16500, mrp: 18000, unit: "piece", stock: 25, rating: 4.6, image: "/images/submersible.jpg", desc: "Borewell submersible pumps in multiple HP ratings. Energy efficient." },
    { id: 14, name: "Openwell Pump Set", cat: "pumps", brand: "Kirloskar", price: 21000, mrp: 23000, unit: "piece", stock: 12, rating: 4.5, image: "/images/openwell-pump.jpg", desc: "Monoblock openwell pump for wells and ponds. Strong and quiet." },
    { id: 15, name: "Flour Mill (Ghanti) Set", cat: "farm", brand: "Swastik", price: 42000, mrp: 46000, unit: "set", stock: 6, rating: 4.5, image: "/images/flour-mill.jpg", desc: "Complete flour mill with engine. Suitable for village and small business use." },
    { id: 16, name: "Mini Rice Mill", cat: "farm", brand: "Local", price: 85000, mrp: 92000, unit: "set", stock: 4, rating: 4.4, image: "/images/rice-mill.jpg", desc: "Compact rice mill machine for small-scale processing." },
    { id: 17, name: "Kirloskar Generator Set", cat: "generators", brand: "Kirloskar", price: 345000, mrp: 369000, unit: "set", stock: 3, rating: 4.8, image: "/images/generator.jpg", desc: "Silent diesel generator set for shops, farms and homes. Auto-start options." }
  ],
  orders: [] // filled by makeOrders() below
};


/* ---- Demo order history (deterministic, so charts always have data) ---- */
function makeOrders(products) {
  let seed = 11;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const pick = (a) => a[Math.floor(rnd() * a.length)];
  const names = ["Kiran Parmar", "Mahesh Bhabhor", "Dilip Damor", "Ramesh Patel", "Jayesh Rathod", "Hitesh Katara", "Naresh Machhar", "Sanjay Baria", "Pravin Solanki", "Bharat Ninama", "Vinod Chauhan", "Ashok Garasiya"];
  const customers = names.map((n) => ({ name: n, phone: "9" + String(100000000 + Math.floor(rnd() * 899999999)).slice(0, 9) }));
  const places = ["Limkheda", "Jhalod", "Dahod", "Devgadh Baria", "Garbada", "Fatepura", "Sanjeli"];
  // cheaper products are ordered more often than generators etc.
  const weights = products.map((p) => 1 / Math.sqrt(p.price));
  const total = weights.reduce((a, b) => a + b, 0);
  const pickProduct = () => { let r = rnd() * total; for (let k = 0; k < products.length; k++) { r -= weights[k]; if (r <= 0) return products[k]; } return products[0]; };
  const qtyFor = (p) => (p.price < 200 ? 20 + Math.floor(rnd() * 130) : p.price < 1000 ? 5 + Math.floor(rnd() * 35) : p.price < 10000 ? 1 + Math.floor(rnd() * 4) : 1);

  const N = 64, orders = [];
  for (let i = 0; i < N; i++) {
    const daysAgo = Math.round(((N - 1 - i) * 66) / N);
    const date = new Date(Date.UTC(2026, 11, 17, 4 + Math.floor(rnd() * 12), Math.floor(rnd() * 60)) - daysAgo * 864e5).toISOString();
    const cust = pick(customers);
    const items = [];
    for (let k = 0, n = 1 + Math.floor(rnd() * 3); k < n; k++) {
      const p = pickProduct();
      if (!items.some((x) => x.id === p.id)) items.push({ id: p.id, name: p.name, price: p.price, qty: qtyFor(p) });
    }
    const subtotal = items.reduce((s, x) => s + x.price * x.qty, 0);
    const delivery = rnd() < 0.25 ? "pickup" : "home";
    const deliveryFee = delivery === "home" && subtotal < 5000 ? 150 : 0;
    const status = i < N - 8 ? ([5, 14, 22, 31, 40, 52].includes(i) ? "Cancelled" : "Delivered") : pick(["New", "Processing", "Processing", "New", "Delivered"]);
    const method = pick(["UPI", "UPI", "Credit / Debit card", "Net banking", delivery === "home" ? "Cash on delivery" : "Pay at showroom", delivery === "home" ? "Cash on delivery" : "Pay at showroom"]);
    const online = ["UPI", "Credit / Debit card", "Net banking"].includes(method);
    orders.push({
      id: "JSS" + (1001 + i), seed: true, date, customer: cust.name, phone: cust.phone,
      email: "", address: delivery === "pickup" ? "Pickup from showroom" : pick(places) + ", Dahod", notes: "", delivery, deliveryFee,
      payment: method, paymentStatus: online ? "Paid (demo)" : status === "Delivered" ? "Paid (cash)" : method === "Cash on delivery" ? "Pay on delivery" : "Pay at showroom",
      items, subtotal, total: subtotal + deliveryFee, status,
    });
  }
  return orders;
}
SHOP_DATA.orders = makeOrders(SHOP_DATA.products);

export const fmt = (n) => SHOP_DATA.shop.currency + Number(n).toLocaleString("en-IN");
