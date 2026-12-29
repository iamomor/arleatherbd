#!/usr/bin/env node
/**
 * Full workflow QA: normal user + admin, against a running production server.
 * Usage: npm run build && npm run start -- -p 3100   (terminal 1)
 *        node scripts/qa-workflow.mjs [baseUrl]       (terminal 2)
 * Demo mode (no Clerk/Supabase keys) exercises the in-memory demo state.
 */
import { filterProducts } from "../lib/filter.mjs";

const BASE = process.argv[2] || process.env.QA_BASE_URL || "http://localhost:3100";
let pass = 0, fail = 0;
const results = [];
function check(name, cond, extra = "") {
  if (cond) { pass++; results.push(`PASS  ${name}`); }
  else { fail++; results.push(`FAIL  ${name}${extra ? ` — ${extra}` : ""}`); }
}
async function req(path, opts) {
  const r = await fetch(BASE + path, opts);
  const text = await r.text();
  let json = null;
  try { json = JSON.parse(text); } catch { /* html */ }
  return { status: r.status, text, json };
}
const post = (path, body) => req(path, {
  method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
});
const customer = {
  customerName: "QA Tester", phone: "01712345678", altPhone: "01812345678",
  email: "qa@example.com", division: "Dhaka", district: "Dhaka", area: "Dhanmondi",
  address: "House 1, Road 2", postcode: "1205", notes: "QA order",
  payment: "Cash on Delivery", consent: true,
};

// ---- 1. Routes as a normal visitor ----
for (const path of ["/", "/shop", "/categories", "/size-guide", "/about", "/contact",
  "/cart", "/checkout", "/sign-in", "/sign-up", "/account/orders",
  "/track", "/wishlist", "/terms", "/privacy", "/refund", "/delivery", "/sitemap.xml", "/robots.txt", "/admin", "/admin/products", "/admin/categories", "/admin/orders", "/admin/customers", "/admin/promos", "/admin/settings"]) {
  const r = await req(path);
  check(`GET ${path} -> 200`, r.status === 200, `got ${r.status}`);
}
const home = await req("/");
check("Home shows sale poster", /Eid Collection Sale|Up to 30% Off/.test(home.text));
check("Home shows Salma Signature brand", /Salma Signature|SALMA/.test(home.text));
check("Home has no old AR Leather brand", !/AR Leather/.test(home.text));
check("Home announcement bar (COD/WELCOME10)", /Cash on Delivery across Bangladesh|WELCOME10/.test(home.text));
check("Home tabbed rails labels", /Best Sellers/.test(home.text) && /New Arrivals/.test(home.text) && /On Sale/.test(home.text));
check("Home Facebook follow section", /arleather\.official|Follow the workshop/.test(home.text));
check("Header wishlist + WhatsApp present", /Wishlist/.test(home.text) && /wa\.me/.test(home.text));
const signin = await req("/sign-in");
check("Sign-in renders (demo notice or Clerk)", /Sign In|Demo mode|Clerk/.test(signin.text));

// ---- 2. Catalog + filters ----
const boot = await req("/api/bootstrap");
check("Bootstrap returns catalog", boot.status === 200 && Array.isArray(boot.json?.products) && boot.json.products.length >= 19,
  `products=${boot.json?.products?.length}`);
const products = boot.json.products;
const categories = boot.json.categories;
const groupOf = (name) => categories.find((c) => c.name === name)?.group || name;
const cats = new Set(categories.map((c) => c.group || c.name));
for (const g of ["Men's Shoes", "Women's Shoes", "Bags", "Belts", "Wallets & Accessories"])
  check(`Category group exists: ${g}`, cats.has(g));

const bags = filterProducts(products, { cat: "Bags", groupOf });
check("Filter category=Bags returns only bags", bags.length >= 3 && bags.every((p) => p.category === "Bags"), `n=${bags.length}`);
const mens = filterProducts(products, { cat: "Men's Shoes", groupOf });
check("Filter category=Men's Shoes includes Formal/Boots/Loafers/Slides",
  mens.length >= 8 && mens.every((p) => groupOf(p.category) === "Men's Shoes"), `n=${mens.length}`);
const priced = filterProducts(products, { minPrice: 1000, maxPrice: 2000, groupOf });
check("Filter price 1000-2000", priced.length > 0 && priced.every((p) => p.price >= 1000 && p.price <= 2000), `n=${priced.length}`);
const black = filterProducts(products, { colour: "Black", groupOf });
check("Filter colour=Black (incl. variant colours)", black.length > 0 &&
  black.every((p) => p.colour === "Black" || p.variants.some((v) => v.colour === "Black")), `n=${black.length}`);
check("Filter colour=Black finds multi-colour Derby", black.some((p) => p.slug === "derby-tan"));
const maroon = filterProducts(products, { colour: "Maroon", groupOf });
check("Filter colour=Maroon finds tote variant", maroon.some((p) => p.slug === "leather-tote-cognac"), `n=${maroon.length}`);
const inStock = filterProducts(products, { availability: "in", groupOf });
check("Filter in-stock excludes sold-out", inStock.every((p) => p.variants.some((v) => v.stock > 0)) && !inStock.some((p) => p.slug === "crossbody-bag-tan"));
const outStock = filterProducts(products, { availability: "out", groupOf });
check("Filter out-of-stock finds sold-out items", outStock.length >= 1 && outStock.every((p) => p.variants.every((v) => v.stock <= 0)), `n=${outStock.length}`);
const sale = filterProducts(products, { onSale: true, groupOf });
check("Filter on-sale only discounted", sale.length >= 5 && sale.every((p) => p.comparePrice > p.price), `n=${sale.length}`);
const size38 = filterProducts(products, { size: "38", groupOf });
check("Filter size=38 (women/belt sizes work)", size38.length > 0 && size38.every((p) => p.variants.some((v) => String(v.size) === "38" && v.stock > 0)), `n=${size38.length}`);
const freeSize = filterProducts(products, { size: "Free Size", groupOf });
check("Filter size=Free Size returns bags/wallets", freeSize.length > 0 && freeSize.every((p) => ["Bags", "Wallets & Accessories"].includes(p.category)), `n=${freeSize.length}`);
const searched = filterProducts(products, { q: "wallet", groupOf });
check("Search 'wallet'", searched.length > 0 && searched.every((p) => /wallet/i.test(p.name + p.category)), `n=${searched.length}`);
const sortedLow = filterProducts(products, { sort: "low", groupOf });
check("Sort price low->high", sortedLow.every((p, i) => i === 0 || sortedLow[i - 1].price <= p.price));
const sortedDisc = filterProducts(products, { sort: "discount", groupOf });
const disc = (p) => (p.comparePrice > p.price ? 1 - p.price / p.comparePrice : 0);
check("Sort biggest discount first", disc(sortedDisc[0]) >= disc(sortedDisc[1]) && disc(sortedDisc[0]) > 0);
const combo = filterProducts(products, { cat: "Belts", colour: "Black", availability: "in", onSale: true, groupOf });
check("Combined filters (Belts+Black+in-stock+sale)", combo.length === 1 && combo[0].slug === "classic-belt-black", `n=${combo.length}`);

// ---- 3. Product pages ----
for (const slug of ["oxford-noir", "womens-ballet-flat-rose", "leather-tote-cognac", "classic-belt-black", "bifold-wallet-chestnut"]) {
  const r = await req(`/product/${slug}`);
  check(`GET /product/${slug} -> 200`, r.status === 200, `got ${r.status}`);
}

// ---- 4. Checkout: multi-item COD order (shoe + bag + belt) ----
const pick = (slug, size, qty) => {
  const p = products.find((x) => x.slug === slug);
  return { productId: p.id, name: p.name, size, colour: p.colour, qty, price: p.price };
};
const orderRes = await post("/api/orders", {
  ...customer, source: "checkout",
  items: [pick("oxford-noir", "42", 1), pick("leather-tote-cognac", "Free Size", 1), pick("classic-belt-black", "34", 2)],
});
check("Checkout multi-item COD order succeeds", orderRes.status === 200 && Boolean(orderRes.json?.number),
  `status=${orderRes.status} ${JSON.stringify(orderRes.json)}`);
const orderNumber = orderRes.json?.number;
check("Order total computed server-side", orderRes.json?.total === 4250 + 6850 + 1450 * 2 + 70, `total=${orderRes.json?.total}`);

// Request-order single item
const reqRes = await post("/api/orders", {
  ...customer, source: "request", district: "Chattogram",
  items: [pick("womens-ballet-flat-rose", "38", 1)],
});
check("Request-order (women's shoe) succeeds", reqRes.status === 200 && Boolean(reqRes.json?.number), `status=${reqRes.status}`);

// Out-of-stock rejection
const oosRes = await post("/api/orders", {
  ...customer, source: "checkout", items: [pick("crossbody-bag-tan", "Free Size", 1)],
});
check("Out-of-stock order rejected 409", oosRes.status === 409, `status=${oosRes.status}`);

// Invalid phone rejection
const badRes = await post("/api/orders", {
  ...customer, phone: "12345", source: "checkout", items: [pick("oxford-noir", "42", 1)],
});
check("Invalid phone rejected 400", badRes.status === 400, `status=${badRes.status}`);

// ---- 5. Admin sees order + notification ----
const adminOrders = await req("/api/orders");
check("Admin order list contains new order",
  adminOrders.json?.orders?.some((o) => o.number === orderNumber && o.items.length === 3),
  `orders=${adminOrders.json?.orders?.length}`);
const notif = await req("/api/notifications");
check("Notification created on order (unread >= 1)",
  notif.status === 200 && notif.json?.unread >= 1 && notif.json.notifications.some((n) => n.orderNumber === orderNumber),
  `unread=${notif.json?.unread}`);

// ---- 6. Admin CRUD ----
const newProduct = {
  name: "QA Test Belt — Green", slug: "qa-test-belt-green", category: "Belts", price: 1650,
  comparePrice: 1950, colour: "Green", colourHex: "#2e4a2a", description: "QA belt", details: "QA",
  imageUrl: "", featured: false, active: true,
  variants: ["30", "32", "34"].map((size) => ({ id: `qa-${size}`, size, colour: "Green", stock: 3 })),
};
const created = await post("/api/admin", { action: "saveProduct", product: newProduct });
check("Admin create product", created.status === 200 && created.json?.ok, JSON.stringify(created.json));
const createdId = created.json?.id || "qa-test-belt-green";
const edited = await post("/api/admin", { action: "saveProduct", product: { ...newProduct, id: createdId, price: 1550 } });
check("Admin edit product price", edited.status === 200 && edited.json?.ok);
const boot2 = await req("/api/bootstrap");
check("Edited product visible in catalog at new price",
  boot2.json.products.some((p) => p.slug === "qa-test-belt-green" && p.price === 1550));
const deleted = await post("/api/admin", { action: "deleteProduct", id: createdId });
check("Admin delete product", deleted.status === 200 && deleted.json?.ok);
const boot3 = await req("/api/bootstrap");
check("Deleted product gone from catalog", !boot3.json.products.some((p) => p.slug === "qa-test-belt-green"));

const catCreated = await post("/api/admin", { action: "saveCategory", category: { name: "QA Category", slug: "qa-category", description: "QA", group: "Bags" } });
check("Admin create category", catCreated.status === 200 && catCreated.json?.ok);
const catId = catCreated.json?.id || "cat-qa-category";
const catDeleted = await post("/api/admin", { action: "deleteCategory", id: catId });
check("Admin delete category", catDeleted.status === 200 && catDeleted.json?.ok);

// Order status flow
const statusRes = await post("/api/admin", { action: "orderStatus", id: orderNumber, status: "confirmed" });
check("Admin order status -> confirmed", statusRes.status === 200 && statusRes.json?.ok, JSON.stringify(statusRes.json));
const ordersAfter = await req("/api/orders");
check("Order status persisted", ordersAfter.json.orders.find((o) => o.number === orderNumber)?.status === "confirmed");

// Settings incl. sale poster + notification email
const settingsRes = await post("/api/admin", {
  action: "saveSettings",
  settings: { saleTitle: "QA Sale Poster", saleActive: true, notificationEmail: "admin@example.com" },
});
check("Admin save settings (sale poster + notification email)", settingsRes.status === 200 && settingsRes.json?.ok);
const boot4 = await req("/api/bootstrap");
check("Settings persisted", boot4.json.settings.saleTitle === "QA Sale Poster" && boot4.json.settings.notificationEmail === "admin@example.com");
// Restore defaults so the shop doesn't ship QA text
await post("/api/admin", { action: "saveSettings", settings: { saleTitle: "Eid Collection Sale", notificationEmail: "" } });

// Mark notifications read
const markRes = await post("/api/admin", { action: "markNotificationsRead" });
check("Mark notifications read", markRes.status === 200 && markRes.json?.ok);
const notifAfter = await req("/api/notifications");
check("Unread count cleared", notifAfter.json?.unread === 0, `unread=${notifAfter.json?.unread}`);

// ---- 7. Promo codes + tracking + full checkout fields ----
const promoOk = await post("/api/promo", { code: "welcome10", items: [pick("oxford-noir", "42", 1)] });
check("Promo WELCOME10 preview: 10% of 4250 = 425", promoOk.status === 200 && promoOk.json?.discount === 425,
  JSON.stringify(promoOk.json));
const promoBad = await post("/api/promo", { code: "NOPE123", subtotal: 5000 });
check("Invalid promo rejected 400", promoBad.status === 400, `status=${promoBad.status}`);

const promoOrder = await post("/api/orders", {
  ...customer, source: "checkout", promoCode: "WELCOME10",
  items: [pick("penny-loafer-chestnut", "42", 1)],
});
check("Order with promo succeeds", promoOrder.status === 200 && Boolean(promoOrder.json?.number),
  `status=${promoOrder.status} ${JSON.stringify(promoOrder.json)}`);
check("Promo discount server-applied (3450-345+70=3175)",
  promoOrder.json?.discount === 345 && promoOrder.json?.total === 3175,
  `discount=${promoOrder.json?.discount} total=${promoOrder.json?.total}`);
const promoNumber = promoOrder.json?.number;

const promoOrderBad = await post("/api/orders", {
  ...customer, source: "checkout", promoCode: "FAKECODE",
  items: [pick("penny-loafer-chestnut", "41", 1)],
});
check("Order with fake promo rejected 400 (no order placed)", promoOrderBad.status === 400,
  `status=${promoOrderBad.status}`);

const adminPromos = await req("/api/admin");
const welcome = adminPromos.json?.promos?.find((x) => x.code === "WELCOME10");
check("Admin promo list shows WELCOME10, usage incremented",
  adminPromos.status === 200 && welcome && welcome.usedCount >= 1, JSON.stringify(welcome));

const qaPromo = await post("/api/admin", { action: "savePromo", promo: {
  code: "QA500", type: "fixed", value: 500, minOrder: 10000, active: true } });
check("Admin create promo QA500", qaPromo.status === 200 && qaPromo.json?.ok, JSON.stringify(qaPromo.json));
const qaPromoMin = await post("/api/promo", { code: "QA500", subtotal: 5000 });
check("Promo min-order enforced", qaPromoMin.status === 400, `status=${qaPromoMin.status}`);
const qaPromoDel = await post("/api/admin", { action: "deletePromo", id: qaPromo.json?.id });
check("Admin delete promo", qaPromoDel.status === 200 && qaPromoDel.json?.ok);

// Tracking: correct phone (both formats), wrong phone leaks nothing
const trackOk = await post("/api/track", { number: promoNumber, phone: "01712345678" });
check("Track order with correct phone", trackOk.status === 200 && trackOk.json?.order?.number === promoNumber,
  `status=${trackOk.status}`);
check("Tracked order shows promo + address fields",
  trackOk.json?.order?.promoCode === "WELCOME10" && trackOk.json?.order?.area === "Dhanmondi" &&
  trackOk.json?.order?.division === "Dhaka" && trackOk.json?.order?.postcode === "1205" &&
  trackOk.json?.order?.altPhone === "01812345678");
const trackIntl = await post("/api/track", { number: promoNumber, phone: "+8801712345678" });
check("Track accepts +880 phone format", trackIntl.status === 200);
const trackWrong = await post("/api/track", { number: promoNumber, phone: "01999999999" });
check("Track with wrong phone -> 404, no leak", trackWrong.status === 404 && !trackWrong.json?.order);

// Admin status change reflects in tracking
await post("/api/admin", { action: "orderStatus", id: promoNumber, status: "shipped" });
const trackShipped = await post("/api/track", { number: promoNumber, phone: "01712345678" });
check("Admin status shipped reflected in tracking", trackShipped.json?.order?.status === "shipped");

// Full fields persisted for admin
const ordersFull = await req("/api/orders");
const fullOrder = ordersFull.json?.orders?.find((o) => o.number === promoNumber);
check("Admin order carries division/area/postcode/altPhone/promo",
  fullOrder?.division === "Dhaka" && fullOrder?.area === "Dhanmondi" &&
  fullOrder?.postcode === "1205" && fullOrder?.altPhone === "01812345678" &&
  fullOrder?.promoCode === "WELCOME10" && fullOrder?.discount === 345);

// ---- 8. Colour x size variants + BN + policy pages ----
const derby = products.find((p) => p.slug === "derby-tan");
check("Derby has 3 colours with per-colour stock",
  new Set(derby.variants.map((v) => v.colour)).size === 3 &&
  derby.variants.some((v) => v.colour === "Black" && v.size === "41" && v.stock === 0) &&
  derby.variants.some((v) => v.colour === "Tan" && v.size === "41" && v.stock > 0));
// Black 41 is sold out even though Tan 41 is in stock -> colour-aware rejection
const colourOos = await post("/api/orders", {
  ...customer, source: "checkout",
  items: [{ productId: derby.id, name: derby.name, size: "41", colour: "Black", qty: 1, price: derby.price }],
});
check("Order Black size 41 (sold out colour) rejected 409", colourOos.status === 409, `status=${colourOos.status}`);
const colourOk = await post("/api/orders", {
  ...customer, source: "checkout",
  items: [{ productId: derby.id, name: derby.name, size: "42", colour: "Black", qty: 1, price: derby.price }],
});
check("Order Black size 42 (in stock colour) succeeds", colourOk.status === 200 && Boolean(colourOk.json?.number),
  `status=${colourOk.status} ${JSON.stringify(colourOk.json)}`);
check("New order numbers use SS- prefix", /^SS-/.test(colourOk.json?.number || ""));
const bootAfterColour = await req("/api/bootstrap");
const derbyAfter = bootAfterColour.json.products.find((p) => p.slug === "derby-tan");
check("Stock decremented from Black 42 only, Tan 42 untouched",
  derbyAfter.variants.find((v) => v.colour === "Black" && v.size === "42").stock ===
    derby.variants.find((v) => v.colour === "Black" && v.size === "42").stock - 1 &&
  derbyAfter.variants.find((v) => v.colour === "Tan" && v.size === "42").stock ===
    derby.variants.find((v) => v.colour === "Tan" && v.size === "42").stock);
check("Bootstrap settings brand is Salma Signature",
  bootAfterColour.json.settings.brandName === "Salma Signature" &&
  /Zigatola/.test(bootAfterColour.json.settings.address || "") &&
  /facebook\.com/.test(bootAfterColour.json.settings.facebook || ""));
for (const path of ["/terms", "/privacy", "/refund", "/delivery"]) {
  const r = await req(path);
  check(`Policy ${path} renders brand text`, r.status === 200 && /Salma Signature/.test(r.text), `status=${r.status}`);
}
// BN dictionary presence: client strings ship in JS chunks referenced by home.
const chunkUrls = [...home.text.matchAll(/src="(\/[^"]+\.js)"/g)].map((m) => m[1]);
let bnFound = /কার্ট|অর্ডার করুন/.test(home.text);
for (const u of chunkUrls) {
  if (bnFound) break;
  const c = await req(u);
  if (/কার্টে যোগ করুন/.test(c.text) && /এই সাইজটি এখন স্টকে নেই/.test(c.text)) bnFound = true;
}
check("BN dictionary shipped (cart + size-unavailable strings)", bnFound, `chunks=${chunkUrls.length}`);

// Auth surface
const me = await req("/api/me");
check("/api/me responds with actor state", me.status === 200 && "isAdmin" in me.json && "demo" in me.json);

console.log(results.join("\n"));
console.log(`\nQA WORKFLOW: ${pass} passed, ${fail} failed, ${pass + fail} total (base ${BASE})`);
process.exit(fail ? 1 : 0);
