-- ShoeZam: give the first 5 products a new random id, like every product added later.
--
-- The 5 original products have the ids '1' to '5'. Bags, wishlists and orders store a
-- product's id as plain text (there is no foreign key), so the same new id is written
-- there too. Everything happens in one transaction: either every table is changed, or
-- none of them is.
--
-- Only rows whose id is '1' to '5' are changed, so running this a second time does nothing.

begin;

-- one new random id for each old id.
create temporary table product_id_map on commit drop as
select id as old_id, gen_random_uuid()::text as new_id
from public.products
where id in ('1', '2', '3', '4', '5');

update public.bag_items as item
set product_id = map.new_id
from product_id_map as map
where item.product_id = map.old_id;

update public.wishlist as item
set product_id = map.new_id
from product_id_map as map
where item.product_id = map.old_id;

update public.order_items as item
set product_id = map.new_id
from product_id_map as map
where item.product_id = map.old_id;

update public.products as product
set id = map.new_id
from product_id_map as map
where product.id = map.old_id;

commit;
