// Built-in policy page content (EN + BN). Admin can override any page from
// Admin → Content & Settings (termsText / privacyText / refundText /
// deliveryText); blank keeps this text. {brand} {phone} {inside} {outside}
// are filled from settings at render time.
export type PolicyKey = "terms" | "privacy" | "refund" | "delivery";
export type PolicySection = { h: string; p: string[] };

export const policyContent: Record<PolicyKey, { en: PolicySection[]; bn: PolicySection[] }> = {
  terms: {
    en: [
      { h: "About this shop", p: ["{brand} is a genuine-leather workshop and online shop based in Hazaribagh, Dhaka, Bangladesh. By ordering from this website you agree to the terms below."] },
      { h: "Orders & confirmation", p: ["You can order as a guest — no account is required. After you place an order, we call the phone number you gave to confirm the product, size, colour and address before dispatch. An order is final only after this confirmation call. If we cannot reach you after reasonable attempts, the order may be cancelled."] },
      { h: "Prices & payment", p: ["All prices are in Bangladeshi Taka (৳) and include no hidden charges. Delivery charge is shown at checkout before you confirm. We accept Cash on Delivery across Bangladesh — you pay when the product reaches your door. Promo codes apply only as described on the code and cannot be combined unless stated."] },
      { h: "Product & colour", p: ["Our products are made from genuine leather. Natural grain, shade variation and small marks are normal characteristics of real leather, not defects. Colours on screen may differ slightly from the actual product depending on your display."] },
      { h: "Stock", p: ["Sizes and colours shown as available are based on workshop stock at the time of ordering. If an item sells out before your confirmation call, we will inform you and offer an alternative or cancel that item — you will never be charged for something we cannot deliver."] },
      { h: "Contact", p: ["Questions about an order? Call us at {phone} (Sat–Thu, 10am–9pm) or message us on WhatsApp / Messenger."] },
    ],
    bn: [
      { h: "এই শপ সম্পর্কে", p: ["{brand} ঢাকার হাজারীবাগভিত্তিক একটি আসল চামড়ার ওয়ার্কশপ ও অনলাইন শপ। এই ওয়েবসাইট থেকে অর্ডার করলে নিচের শর্তগুলোতে আপনি সম্মত হচ্ছেন।"] },
      { h: "অর্ডার ও নিশ্চিতকরণ", p: ["অ্যাকাউন্ট ছাড়াই গেস্ট হিসেবে অর্ডার করা যাবে। অর্ডারের পর পাঠানোর আগে আমরা আপনার দেওয়া ফোন নম্বরে কল করে পণ্য, সাইজ, রঙ ও ঠিকানা নিশ্চিত করি। এই কনফার্মেশন কলের পরই অর্ডার চূড়ান্ত হয়। যুক্তিসঙ্গত চেষ্টার পর যোগাযোগ করা না গেলে অর্ডার বাতিল হতে পারে।"] },
      { h: "দাম ও পেমেন্ট", p: ["সব দাম বাংলাদেশি টাকায় (৳) এবং কোনো লুকানো চার্জ নেই। ডেলিভারি চার্জ চেকআউটে আগেই দেখানো হয়। সারা বাংলাদেশে ক্যাশ অন ডেলিভারি — পণ্য দরজায় পৌঁছালে টাকা দেবেন। প্রোমো কোড শুধু কোডে বর্ণিত শর্তে প্রযোজ্য।"] },
      { h: "পণ্য ও রঙ", p: ["আমাদের পণ্য আসল চামড়ায় তৈরি। প্রাকৃতিক গ্রেইন, রঙের সামান্য তারতম্য ও ছোট দাগ আসল চামড়ার স্বাভাবিক বৈশিষ্ট্য, ত্রুটি নয়। স্ক্রিনের রঙ আসল পণ্য থেকে সামান্য আলাদা দেখাতে পারে।"] },
      { h: "স্টক", p: ["দেখানো সাইজ ও রঙ অর্ডারের সময়ের ওয়ার্কশপ স্টক অনুযায়ী। কনফার্মেশন কলের আগেই কোনো পণ্য শেষ হয়ে গেলে আমরা জানিয়ে বিকল্প দেব অথবা সেই আইটেম বাতিল করব — যা দিতে পারব না তার জন্য কখনো টাকা নেওয়া হবে না।"] },
      { h: "যোগাযোগ", p: ["অর্ডার নিয়ে প্রশ্ন থাকলে কল করুন {phone} (শনি–বৃহস্পতি, সকাল ১০টা–রাত ৯টা) অথবা হোয়াটসঅ্যাপ / মেসেঞ্জারে মেসেজ করুন।"] },
    ],
  },
  privacy: {
    en: [
      { h: "What we collect", p: ["When you order, we collect your name, phone number(s), delivery address and order details. If you create an account, our sign-in provider (Clerk) holds your login information. We do not collect or store card or mobile-banking credentials — payment is Cash on Delivery."] },
      { h: "Why we collect it", p: ["Only to confirm, deliver and support your order: calling to confirm, handing your name/address/phone to the delivery rider, and contacting you about exchanges or issues."] },
      { h: "Who we share it with", p: ["Your delivery details are shared only with the courier/delivery partner carrying your parcel. We never sell your personal information, and we do not share it for advertising."] },
      { h: "Cookies & local storage", p: ["The site stores your cart, language choice and (in demo mode) orders in your own browser so the shop works smoothly. No third-party advertising trackers are used."] },
      { h: "Your choices", p: ["You can ask us to correct or delete your order information at any time by calling {phone}. Order records needed for accounting may be retained as required by law."] },
    ],
    bn: [
      { h: "আমরা যা সংগ্রহ করি", p: ["অর্ডারের সময় আমরা আপনার নাম, ফোন নম্বর, ডেলিভারির ঠিকানা ও অর্ডারের বিবরণ নিই। অ্যাকাউন্ট তৈরি করলে লগইনের তথ্য আমাদের সাইন-ইন সেবাদাতা (Clerk) সংরক্ষণ করে। আমরা কার্ড বা মোবাইল ব্যাংকিংয়ের তথ্য নিই না — পেমেন্ট ক্যাশ অন ডেলিভারি।"] },
      { h: "কেন সংগ্রহ করি", p: ["শুধু আপনার অর্ডার নিশ্চিত, ডেলিভারি ও সাপোর্টের জন্য: কনফার্মেশন কল, ডেলিভারি রাইডারকে নাম/ঠিকানা/ফোন দেওয়া, এবং এক্সচেঞ্জ বা সমস্যার ক্ষেত্রে যোগাযোগ।"] },
      { h: "কার সাথে ভাগ করি", p: ["আপনার ডেলিভারির তথ্য শুধু পার্সেল বহনকারী কুরিয়ার/ডেলিভারি পার্টনারের সাথে ভাগ করা হয়। আমরা আপনার ব্যক্তিগত তথ্য কখনো বিক্রি করি না এবং বিজ্ঞাপনের জন্য ভাগও করি না।"] },
      { h: "কুকি ও লোকাল স্টোরেজ", p: ["শপটি ঠিকমতো চলার জন্য আপনার কার্ট ও ভাষার পছন্দ আপনার নিজের ব্রাউজারেই রাখা হয়। কোনো তৃতীয় পক্ষের বিজ্ঞাপন ট্র্যাকার ব্যবহার করা হয় না।"] },
      { h: "আপনার অধিকার", p: ["যেকোনো সময় {phone} নম্বরে কল করে আপনার অর্ডারের তথ্য সংশোধন বা মুছে ফেলতে বলতে পারেন। হিসাবের প্রয়োজনে কিছু রেকর্ড আইন অনুযায়ী রাখা হতে পারে।"] },
    ],
  },
  refund: {
    en: [
      { h: "Size exchange (7 days)", p: ["If the size does not fit, you may exchange for another size (subject to stock) within 7 days of delivery, as long as the product is unused and in its original condition. Call {phone} and we will arrange the exchange."] },
      { h: "Wrong or damaged product", p: ["If we sent the wrong item, or the product arrives with a manufacturing defect, tell us within 48 hours of delivery with a photo. We will replace it or refund you in full, including delivery charge — the mistake is ours, the cost is ours."] },
      { h: "Change of mind", p: ["Because payment is Cash on Delivery, please check the product at your door. If you simply change your mind after delivery, unused items in original condition can be returned within 7 days; the return delivery cost is borne by the customer in this case."] },
      { h: "Refunds", p: ["Approved refunds are sent by bKash/Nagad or bank transfer within 3–5 working days of us receiving the returned product. Cash refunds are not handed to delivery riders."] },
      { h: "Not eligible", p: ["Used, worn-outdoors, washed or damaged-by-misuse items cannot be exchanged or refunded. Natural leather grain and shade variation are not defects."] },
    ],
    bn: [
      { h: "সাইজ বদল (৭ দিন)", p: ["সাইজ না মিললে ডেলিভারির ৭ দিনের মধ্যে অন্য সাইজে বদলে নিতে পারবেন (স্টক থাকা সাপেক্ষে), পণ্য অব্যবহৃত ও আগের অবস্থায় থাকতে হবে। {phone} নম্বরে কল করুন, আমরা এক্সচেঞ্জের ব্যবস্থা করব।"] },
      { h: "ভুল বা ত্রুটিপূর্ণ পণ্য", p: ["আমরা ভুল পণ্য পাঠালে, অথবা তৈরির ত্রুটি থাকলে, ডেলিভারির ৪৮ ঘণ্টার মধ্যে ছবিসহ জানান। আমরা বদলে দেব অথবা ডেলিভারি চার্জসহ পুরো টাকা ফেরত দেব — ভুল আমাদের, খরচও আমাদের।"] },
      { h: "মন বদল হলে", p: ["পেমেন্ট ক্যাশ অন ডেলিভারি বলে দরজায় পণ্য দেখে নিন। ডেলিভারির পর মন বদল হলে অব্যবহৃত ও আগের অবস্থার পণ্য ৭ দিনের মধ্যে ফেরত দেওয়া যাবে; এক্ষেত্রে ফেরত পাঠানোর খরচ ক্রেতার।"] },
      { h: "টাকা ফেরত", p: ["অনুমোদিত রিফান্ড ফেরত পণ্য পাওয়ার ৩–৫ কর্মদিবসের মধ্যে বিকাশ/নগদ বা ব্যাংক ট্রান্সফারে পাঠানো হয়। ডেলিভারি রাইডারের হাতে নগদ রিফান্ড দেওয়া হয় না।"] },
      { h: "যা প্রযোজ্য নয়", p: ["ব্যবহৃত, বাইরে পরে ক্ষয় করা, ধোয়া বা ভুল ব্যবহারে নষ্ট পণ্য বদল বা রিফান্ড করা যাবে না। আসল চামড়ার প্রাকৃতিক গ্রেইন ও রঙের তারতম্য ত্রুটি নয়।"] },
    ],
  },
  delivery: {
    en: [
      { h: "Where we deliver", p: ["We deliver all over Bangladesh through courier partners, and by our own rider inside Dhaka city where possible."] },
      { h: "Delivery charge", p: ["Inside Dhaka: {inside}. Outside Dhaka: {outside}. The exact charge is shown at checkout before you place the order — no surprise fees at the door."] },
      { h: "Delivery time", p: ["Inside Dhaka: usually 1–2 working days after confirmation. Outside Dhaka: usually 2–4 working days. We call to confirm every order before dispatch, so please keep your phone reachable."] },
      { h: "Cash on Delivery", p: ["Pay in cash when the parcel reaches you. Please check the product in front of the rider; if something is wrong, call us at {phone} right away."] },
      { h: "Track your order", p: ["Use the Track Order page with your order number and phone number to see the current status anytime."] },
    ],
    bn: [
      { h: "কোথায় ডেলিভারি দিই", p: ["কুরিয়ার পার্টনারের মাধ্যমে সারা বাংলাদেশে ডেলিভারি দিই, আর সম্ভব হলে ঢাকা শহরের ভেতরে নিজেদের রাইডারে।"] },
      { h: "ডেলিভারি চার্জ", p: ["ঢাকার ভেতরে: {inside}। ঢাকার বাইরে: {outside}। অর্ডারের আগেই চেকআউটে সঠিক চার্জ দেখানো হয় — দরজায় কোনো বাড়তি ফি নেই।"] },
      { h: "ডেলিভারির সময়", p: ["ঢাকার ভেতরে: কনফার্মেশনের পর সাধারণত ১–২ কর্মদিবস। ঢাকার বাইরে: সাধারণত ২–৪ কর্মদিবস। পাঠানোর আগে প্রতিটি অর্ডার কল করে নিশ্চিত করি, তাই ফোনটি সচল রাখুন।"] },
      { h: "ক্যাশ অন ডেলিভারি", p: ["পার্সেল হাতে পেয়ে নগদ টাকা দিন। রাইডারের সামনে পণ্য দেখে নিন; কিছু সমস্যা থাকলে সঙ্গে সঙ্গে {phone} নম্বরে কল করুন।"] },
      { h: "অর্ডার ট্র্যাক করুন", p: ["অর্ডার নম্বর ও ফোন নম্বর দিয়ে Track Order পেজে যেকোনো সময় অবস্থা দেখুন।"] },
    ],
  },
};
