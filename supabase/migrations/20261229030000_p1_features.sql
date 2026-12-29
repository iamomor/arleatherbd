-- Salma Signature Priority-1: announcement bar + landing promo popup settings.
-- Idempotent — safe to run more than once. Wishlist/quick-view are client-side.
insert into public.site_settings (key, value) values
  ('announcementActive', 'true'::jsonb),
  ('announcementMessages', to_jsonb(E'Cash on Delivery across Bangladesh\nUse code WELCOME10 for 10% off (up to ৳500)\nDelivery ৳70 inside Dhaka · ৳130 outside Dhaka')),
  ('announcementMessagesBn', to_jsonb(E'সারা বাংলাদেশে ক্যাশ অন ডেলিভারি\nWELCOME10 কোডে ১০% ছাড় (সর্বোচ্চ ৳৫০০)\nঢাকার ভিতরে ডেলিভারি ৳৭০ · ঢাকার বাইরে ৳১৩০')),
  ('popupActive', 'true'::jsonb),
  ('popupTitle', '"Eid Collection Sale"'::jsonb),
  ('popupTitleBn', '"ঈদ কালেকশন সেল"'::jsonb),
  ('popupSubtitle', '"Handcrafted genuine leather — now at special prices. Cash on Delivery across Bangladesh."'::jsonb),
  ('popupSubtitleBn', '"হাতে তৈরি আসল চামড়ার পণ্য — এখন বিশেষ দামে। সারা বাংলাদেশে ক্যাশ অন ডেলিভারি।"'::jsonb),
  ('popupImageUrl', '""'::jsonb),
  ('popupButtonLabel', '"Shop the Sale"'::jsonb),
  ('popupButtonLink', '"/shop?sale=1"'::jsonb),
  ('popupDiscountText', '"Up to 30% Off"'::jsonb)
on conflict (key) do nothing;
