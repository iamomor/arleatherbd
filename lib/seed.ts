import type { Category, Product, PromoCode, Settings } from "./types";

export const seedSettings: Settings = {
  brandName: "Salma Signature",
  tagline: "Crafted for a Timeless You — genuine leather, made by hand in Hazaribagh.",
  phone: "01932-000608",
  instagram: "@arleatherbd",
  messenger: "@arleatherbd",
  address: "Hazaribagh, Zigatola, Dhaka 1209 (Tannery More)",
  facebook: "https://www.facebook.com/arleather.official",
  email: "arman623080@gmail.com",
  heroEyebrow: "SALMA SIGNATURE — LEATHER & CRAFT",
  heroTitle1: "Crafted to Elevate.",
  heroTitle2: "Designed to Lead.",
  heroText: "Full-grain leather shoes, bags and belts, cut and stitched by hand in Hazaribagh. Order online, pay cash at your door — anywhere in Bangladesh.",
  story: "We are a family workshop in Hazaribagh. Every Salma Signature piece is cut, stitched and finished by hand here in Dhaka — and if anything is not right, you call us and we fix it. That is the whole business.",
  aboutText: "Salma Signature is a Hazaribagh workshop making genuine leather shoes, bags, belts and wallets by hand — pattern drafting, hand cutting, master stitching and finishing under one roof, so every piece carries the discipline of the craft.",
  deliveryInside: 70,
  deliveryOutside: 130,
  notificationEmail: "",
  saleActive: true,
  saleEyebrow: "SEASON SALE • LIMITED TIME",
  saleTitle: "Eid Collection Sale",
  saleSubtitle: "Handcrafted leather shoes, bags, belts and wallets — now at special prices. Cash on Delivery across Bangladesh.",
  saleDiscountText: "Up to 30% Off",
  saleButtonLabel: "Shop the Sale",
  saleButtonLink: "/shop?sale=1",
  saleImageUrl: "",
  saleBgColour: "#291a10",
  termsText: "", privacyText: "", refundText: "", deliveryText: "",
  hours: "Always open — order anytime, we reply on Messenger & WhatsApp",
  announcementActive: true,
  announcementMessages: "Cash on Delivery across Bangladesh\nUse code WELCOME10 for 10% off (up to ৳500)\nDelivery ৳70 inside Dhaka · ৳130 outside Dhaka",
  announcementMessagesBn: "সারা বাংলাদেশে ক্যাশ অন ডেলিভারি\nWELCOME10 কোডে ১০% ছাড় (সর্বোচ্চ ৳৫০০)\nঢাকার ভিতরে ডেলিভারি ৳৭০ · ঢাকার বাইরে ৳১৩০",
  popupActive: true,
  popupTitle: "Eid Collection Sale",
  popupTitleBn: "ঈদ কালেকশন সেল",
  popupSubtitle: "Handcrafted genuine leather — now at special prices. Cash on Delivery across Bangladesh.",
  popupSubtitleBn: "হাতে তৈরি আসল চামড়ার পণ্য — এখন বিশেষ দামে। সারা বাংলাদেশে ক্যাশ অন ডেলিভারি।",
  popupImageUrl: "",
  popupButtonLabel: "Shop the Sale",
  popupButtonLink: "/shop?sale=1",
  popupDiscountText: "Up to 30% Off",
};

export const seedCategories: Category[] = [
  { id: "cat-mens-shoes", name: "Men's Shoes", slug: "mens-shoes", description: "Formal, boots, loafers and slides for men", group: "Men's Shoes" },
  { id: "cat-formal", name: "Formal", slug: "formal", description: "Genuine leather selection", group: "Men's Shoes" },
  { id: "cat-boots", name: "Boots", slug: "boots", description: "Genuine leather selection", group: "Men's Shoes" },
  { id: "cat-loafers", name: "Loafers", slug: "loafers", description: "Genuine leather selection", group: "Men's Shoes" },
  { id: "cat-slides", name: "Slides", slug: "slides", description: "Genuine leather selection", group: "Men's Shoes" },
  { id: "cat-womens-shoes", name: "Women's Shoes", slug: "womens-shoes", description: "Handcrafted leather shoes for women", group: "Women's Shoes" },
  { id: "cat-bags", name: "Bags", slug: "bags", description: "Leather bags, totes and backpacks", group: "Bags" },
  { id: "cat-belts", name: "Belts", slug: "belts", description: "Full-grain leather belts", group: "Belts" },
  { id: "cat-wallets-accessories", name: "Wallets & Accessories", slug: "wallets-accessories", description: "Wallets, card holders and small leather goods", group: "Wallets & Accessories" },
];

export const topGroups = ["Men's Shoes", "Women's Shoes", "Bags", "Belts", "Wallets & Accessories"];

export const sizePresets: Record<string, string[]> = {
  "Men's Shoes": ["39", "40", "41", "42", "43", "44"],
  Formal: ["39", "40", "41", "42", "43", "44"],
  Boots: ["39", "40", "41", "42", "43", "44"],
  Loafers: ["39", "40", "41", "42", "43", "44"],
  Slides: ["39", "40", "41", "42", "43", "44"],
  "Women's Shoes": ["36", "37", "38", "39", "40", "41"],
  Belts: ["30", "32", "34", "36", "38"],
  Bags: ["Free Size"],
  "Wallets & Accessories": ["Free Size"],
};
export const sizesForCategory = (category: string) => sizePresets[category] || ["Free Size"];

const v = (pid: string, colour: string, hex: string, sizes: string[], stocks: number[]) =>
  sizes.map((size, i) => ({
    id: `${pid}-${colour.toLowerCase().replace(/\s+/g, "-")}-${size.replace(/\s+/g, "-").toLowerCase()}`,
    size, colour, colourHex: hex, stock: stocks[i] ?? 5,
  }));

type SeedOpts = { comparePrice?: number; featured?: boolean; sizes?: string[]; details?: string;
  extraColours?: { colour: string; hex: string; stocks: number[] }[] };
const P = (
  id: string, name: string, category: string, colour: string, hex: string, price: number,
  description: string, stocks: number[], opts: SeedOpts = {},
): Product => ({
  id, slug: id, name, category, price, comparePrice: opts.comparePrice ?? null, colour, colourHex: hex,
  description,
  details: opts.details || "Full-grain genuine leather. Hand-finished in Hazaribagh. Care: wipe with a dry cloth, condition monthly, keep away from direct heat.",
  imageUrl: null, images: [], featured: Boolean(opts.featured), active: true,
  variants: [
    ...v(id, colour, hex, opts.sizes || sizesForCategory(category), stocks),
    ...(opts.extraColours || []).flatMap((c) => v(id, c.colour, c.hex, opts.sizes || sizesForCategory(category), c.stocks)),
  ],
});

export const seedProducts: Product[] = [
  P("oxford-noir", "Oxford Noir", "Formal", "Black", "#1c1512", 4250, "Our best-selling formal oxford — genuine leather upper, cushioned insole, lightweight durable sole. Also in Brown.", [4, 6, 8, 7, 5, 0], { featured: true, extraColours: [{ colour: "Brown", hex: "#6b4423", stocks: [3, 5, 6, 0, 4, 2] }] }),
  P("derby-tan", "Derby Tan", "Formal", "Tan", "#a96f35", 3950, "Classic derby in warm tan leather, shaped for everyday formal wear. Also available in Black and Brown.", [3, 5, 6, 6, 4, 2], { featured: true, comparePrice: 4650, extraColours: [{ colour: "Black", hex: "#1c1512", stocks: [2, 4, 0, 5, 3, 1] }, { colour: "Brown", hex: "#6b4423", stocks: [0, 3, 4, 4, 2, 0] }] }),
  P("chelsea-boot-espresso", "Chelsea Boot — Espresso", "Boots", "Espresso", "#3a2417", 5950, "Timeless genuine leather Chelsea boot featuring flexible side gussets and a lightweight build.", [2, 4, 5, 5, 3, 1], { featured: true }),
  P("chukka-boot-sand", "Chukka Boot — Sand", "Boots", "Sand", "#c8a878", 4850, "Genuine leather ankle boot sculpted with a tapered silhouette and lightweight build.", [3, 4, 6, 4, 3, 2]),
  P("penny-loafer-chestnut", "Penny Loafer — Chestnut", "Loafers", "Chestnut", "#7a4322", 3450, "Hand-laced genuine leather penny loafer designed with a flexible lightweight build.", [5, 7, 8, 6, 4, 3], { featured: true, comparePrice: 3950 }),
  P("horsebit-loafer-black", "Horsebit Loafer — Black", "Loafers", "Black", "#1c1512", 3750, "Polished black loafer with a classic horsebit detail and cushioned footbed.", [4, 6, 7, 5, 4, 2]),
  P("leather-slide-natural", "Leather Slide — Natural", "Slides", "Natural", "#d9bd93", 2450, "Natural vegetable-tanned leather slide that moulds to your foot over time.", [6, 8, 9, 8, 6, 4], { comparePrice: 2950 }),
  P("cross-strap-slide-umber", "Cross-Strap Slide — Umber", "Slides", "Umber", "#5d3a20", 2650, "Cross-strap umber slide with a contoured, all-day comfort sole.", [5, 7, 8, 7, 5, 3]),
  // Women's shoes
  P("womens-ballet-flat-rose", "Ballet Flat — Rose Tan", "Women's Shoes", "Rose Tan", "#b98a6a", 2850, "Soft genuine leather ballet flat with cushioned insole for all-day wear.", [3, 5, 7, 6, 4, 2], { featured: true, comparePrice: 3400 }),
  P("womens-block-heel-black", "Block Heel — Black", "Women's Shoes", "Black", "#1c1512", 3650, "Elegant block heel in polished black leather with a stable, comfortable heel.", [2, 4, 6, 5, 3, 1]),
  P("womens-loafer-cream", "Women's Loafer — Cream", "Women's Shoes", "Cream", "#e6d7bd", 3250, "Cream leather loafer with hand stitching and a flexible lightweight sole.", [4, 6, 0, 5, 3, 2], { comparePrice: 3750 }),
  // Bags
  P("leather-tote-cognac", "Leather Tote — Cognac", "Bags", "Cognac", "#9a5a2a", 6850, "Spacious full-grain leather tote with inner zip pocket and cotton lining. Also in Black.", [6], { featured: true, comparePrice: 7950, extraColours: [{ colour: "Black", hex: "#1c1512", stocks: [0] }, { colour: "Maroon", hex: "#5e1f24", stocks: [4] }] }),
  P("leather-backpack-espresso", "Leather Backpack — Espresso", "Bags", "Espresso", "#3a2417", 8950, "Handcrafted leather backpack with padded laptop sleeve and brass fittings.", [4]),
  P("crossbody-bag-tan", "Crossbody Bag — Tan", "Bags", "Tan", "#a96f35", 4450, "Compact crossbody in warm tan leather with adjustable strap.", [0], { comparePrice: 5200 }),
  // Belts
  P("classic-belt-black", "Classic Belt — Black", "Belts", "Black", "#1c1512", 1450, "Full-grain leather belt with a solid brass buckle. Choose Black or Brown, waist sizes 30–38.", [8, 10, 12, 9, 6], { comparePrice: 1750, extraColours: [{ colour: "Brown", hex: "#6b4423", stocks: [5, 0, 9, 7, 4] }] }),
  P("classic-belt-brown", "Classic Belt — Brown", "Belts", "Brown", "#6b4423", 1450, "Full-grain brown leather belt, hand-burnished edges.", [7, 9, 11, 8, 5]),
  P("woven-belt-tan", "Woven Belt — Tan", "Belts", "Tan", "#a96f35", 1850, "Hand-woven tan leather belt for smart-casual wear.", [0, 3, 5, 4, 0], { comparePrice: 2200 }),
  // Wallets & accessories
  P("bifold-wallet-chestnut", "Bifold Wallet — Chestnut", "Wallets & Accessories", "Chestnut", "#7a4322", 1250, "Slim bifold wallet in chestnut leather with six card slots.", [15], { featured: true, comparePrice: 1550 }),
  P("card-holder-black", "Card Holder — Black", "Wallets & Accessories", "Black", "#1c1512", 750, "Minimal black leather card holder for everyday carry.", [0]),
  P("leather-key-case-natural", "Key Case — Natural", "Wallets & Accessories", "Natural", "#d9bd93", 650, "Natural vegetable-tanned leather key case that ages beautifully.", [12]),
];

export const divisions = ["Dhaka", "Chattogram", "Khulna", "Rajshahi", "Sylhet", "Barishal", "Rangpur", "Mymensingh"];
export const districts = ["Dhaka", "Gazipur", "Narayanganj", "Tangail", "Chattogram", "Cox's Bazar", "Cumilla", "Khulna", "Jashore", "Rajshahi", "Bogura", "Sylhet", "Barishal", "Rangpur", "Dinajpur", "Mymensingh", "Other"];
export const seedPromos: PromoCode[] = [
  { id: "promo-welcome10", code: "WELCOME10", type: "percent", value: 10, minOrder: 0, maxDiscount: 500, active: true, expiresAt: null, usageLimit: null, usedCount: 0 },
];
export const processStages = [
  { n: "01", title: "Pattern Drafting", text: "Every design starts as a paper pattern, drawn and corrected by hand until the fit is right.",
    titleBn: "প্যাটার্ন তৈরি", textBn: "প্রতিটি ডিজাইন কাগজের প্যাটার্ন দিয়ে শুরু হয় — ফিট ঠিক না হওয়া পর্যন্ত হাতে আঁকা ও সংশোধন করা হয়।" },
  { n: "02", title: "Hand Cutting", text: "We inspect each hide and cut panels one by one, avoiding scars and weak spots.",
    titleBn: "হাতে কাটা", textBn: "প্রতিটি চামড়া পরীক্ষা করে একে একে প্যানেল কাটা হয়, দাগ ও দুর্বল জায়গা বাদ দিয়ে।" },
  { n: "03", title: "Master Stitching", text: "Dual-needle stitching by our senior karigars — the seam that decides how long a shoe lives.",
    titleBn: "দক্ষ সেলাই", textBn: "আমাদের সিনিয়র কারিগরদের ডাবল-নিডল সেলাই — এই সেলাই-ই ঠিক করে জুতা কতদিন টিকবে।" },
  { n: "04", title: "Finishing & Polish", text: "Edges burnished, sole set, then hand-polished and checked pair by pair before packing.",
    titleBn: "ফিনিশিং ও পলিশ", textBn: "কিনারা মসৃণ করা, সোল বসানো, তারপর হাতে পলিশ করে জোড়া ধরে ধরে পরীক্ষা করে প্যাক করা হয়।" },
];
export const sizeChart = [
  { bd: 39, uk: "5.5", eu: 39, cm: "24.5", inch: "9.65" },
  { bd: 40, uk: "6.5", eu: 40, cm: "25.2", inch: "9.92" },
  { bd: 41, uk: "7.5", eu: 41, cm: "25.9", inch: "10.20" },
  { bd: 42, uk: "8", eu: 42, cm: "26.5", inch: "10.43" },
  { bd: 43, uk: "9", eu: 43, cm: "27.2", inch: "10.71" },
  { bd: 44, uk: "9.5", eu: 44, cm: "27.9", inch: "10.98" },
  { bd: 45, uk: "10.5", eu: 45, cm: "28.6", inch: "11.26" },
];
