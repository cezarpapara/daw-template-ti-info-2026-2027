-- Date de exemplu pentru proiectul PW/DAW (rulare in DBeaver dupa migrari)
-- Categoriile si produsele introduse deja de migrari sunt reutilizate.

INSERT INTO category (name)
SELECT sample.name
FROM (VALUES ('Electronice'), ('Carti'), ('Sport')) AS sample(name)
WHERE NOT EXISTS (
    SELECT 1 FROM category WHERE category.name = sample.name
);

INSERT INTO product (name, price, description, category_id)
SELECT sample.name, sample.price, sample.description, category.id
FROM (VALUES
    ('Laptop', 3499.99, 'Laptop performant pentru programare si facultate', 'Electronice'),
    ('Casti wireless', 299.50, 'Casti Bluetooth cu anularea zgomotului', 'Electronice'),
    ('Invata PHP', 79.90, 'Ghid practic pentru dezvoltarea aplicatiilor web', 'Carti'),
    ('Minge de fotbal', 120.00, 'Minge oficiala de antrenament', 'Sport')
) AS sample(name, price, description, category_name)
JOIN category ON category.name = sample.category_name
WHERE NOT EXISTS (
    SELECT 1 FROM product WHERE product.name = sample.name
);

INSERT INTO review (author, rating, comment, created_at, product_id)
SELECT sample.author, sample.rating, sample.comment, NOW(), product.id
FROM (VALUES
    ('Ana Popescu', 5, 'Foarte multumita, recomand cu incredere!', 'Laptop'),
    ('Mihai Ionescu', 3, 'Raport calitate-pret decent.', 'Laptop'),
    ('Elena Radu', 4, 'Sunet clar si baterie buna.', 'Casti wireless'),
    ('Andrei Stan', 5, 'Excelente!', 'Casti wireless'),
    ('Ioana Marin', 4, 'Explicatii foarte clare pentru incepatori.', 'Invata PHP')
) AS sample(author, rating, comment, product_name)
JOIN product ON product.name = sample.product_name
WHERE NOT EXISTS (
    SELECT 1
    FROM review
    WHERE review.author = sample.author
      AND review.product_id = product.id
      AND review.comment = sample.comment
);
