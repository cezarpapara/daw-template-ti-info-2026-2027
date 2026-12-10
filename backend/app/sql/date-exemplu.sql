-- Categorii
INSERT INTO category (name) VALUES
    ('Electronice'),
    ('Accesorii'),
    ('Carte')
ON CONFLICT DO NOTHING;

-- Produse (ajustează category_id / price / created_at după structura tabelei tale)
INSERT INTO product (category_id, name, description, price) VALUES
    (1, 'Căști wireless', 'Căști over-ear cu anulare a zgomotului', 349.99),
    (1, 'Tastatură mecanică', 'Tastatură compactă cu switch-uri tactile', 279.00),
    (2, 'Rucsac laptop 15.6"', 'Rucsac impermeabil cu compartiment căptușit', 159.50)
ON CONFLICT DO NOTHING;

-- Recenzii (ajustează product_id / author / rating / comment / created_at după entitatea Review)
INSERT INTO review (product_id, author, rating, comment, created_at) VALUES
    (1, 'Ana Popescu', 5, 'Sunet clar și autonomie bună.', NOW()),
    (1, 'Mihai Ionescu', 4, 'Confortabile la purtare îndelungată.', NOW()),
    (2, 'Elena Dumitrescu', 5, 'Taste plăcute, fără erori.', NOW())
ON CONFLICT DO NOTHING;