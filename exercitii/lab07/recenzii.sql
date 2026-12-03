-- Laboratorul 07: date de test si interogari (rulate in DBeaver pe baza daw)

-- Cele doua recenzii din indrumar
INSERT INTO review (author, rating, comment, created_at, product_id)
VALUES ('Ana Popescu', 5, 'Foarte mulțumit, recomand.', NOW(), 1),
       ('Mihai Ionescu', 3, NULL, NOW(), 1);

-- Exercitiul 1: inca patru recenzii, pentru produse diferite, cu note diferite
INSERT INTO review (author, rating, comment, created_at, product_id)
VALUES ('Ion Popescu', 4, 'Sunet bun, bateria ține mult.', NOW(), 2),
       ('Maria Georgescu', 2, 'Se deconectează des.', NOW(), 2),
       ('Andrei Vasile', 5, 'Explicații clare, exemple bune.', NOW(), 3),
       ('Elena Dumitru', 4, NULL, NOW(), 1);

-- Recenziile, cu numele produsului (JOIN)
SELECT r.id, r.author, r.rating, r.comment, p.name AS produs
FROM review r
JOIN product p ON p.id = r.product_id
ORDER BY r.id;

-- Exercitiul 2: numarul de recenzii si nota medie pentru fiecare produs.
-- LEFT JOIN (nu JOIN) ca sa apara si produsele fara nicio recenzie, cu 0 recenzii.
SELECT p.id, p.name, COUNT(r.id) AS nr_recenzii, ROUND(AVG(r.rating), 2) AS nota_medie
FROM product p
LEFT JOIN review r ON r.product_id = p.id
GROUP BY p.id, p.name
ORDER BY p.id;

-- Exercitiul 3: un produs inexistent.
-- PostgreSQL respinge randul: "insert or update on table "review" violates foreign key
-- constraint ..." - mesajul vine de la constrangerea FOREIGN KEY creata de migrare.
-- INSERT INTO review (author, rating, comment, created_at, product_id)
-- VALUES ('Test', 3, NULL, NOW(), 9999);
