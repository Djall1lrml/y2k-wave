-- Optional sample data. Run after the four migrations.
insert into categories (slug, name_en) values
  ('watches', 'Y2K Watches'),
  ('accessories', 'Metallic Accessories'),
  ('retro', 'Retro Collection')
on conflict (slug) do nothing;

insert into products (category_id, slug, name_en, brand, description_en, price, old_price, stock_quantity, is_featured)
select id, 'chrome-07-watch', 'Chrome 07 Wristwatch', 'Y2K Wave',
       'Brushed chrome case, mineral glass, 50 m water resistance.', 12500, 15000, 8, true
from categories where slug = 'watches'
on conflict (slug) do nothing;

insert into products (category_id, slug, name_en, brand, description_en, price, stock_quantity, is_featured)
select id, 'lcd-pixel-watch', 'LCD Pixel Watch', 'Y2K Wave',
       'Retro LCD face with backlight and a stainless steel strap.', 8900, 3, false
from categories where slug = 'watches'
on conflict (slug) do nothing;

insert into products (category_id, slug, name_en, brand, description_en, price, stock_quantity, is_featured)
select id, 'chrome-chain-necklace', 'Chrome Chain Necklace', 'Y2K Wave',
       'Thick link chain in polished silver tone.', 3400, 20, true
from categories where slug = 'accessories'
on conflict (slug) do nothing;
