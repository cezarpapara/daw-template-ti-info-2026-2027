# Magazin Online – Proiect PW/DAW 2026–2027

Aplicație web full-stack pentru gestionarea unui catalog de produse pe categorii și a recenziilor acordate de clienți. Utilizatorii pot vizualiza produsele, pot filtra catalogul, pot consulta nota medie și pot adăuga sau șterge recenzii validate atât pe client, cât și pe server.

## Tehnologii
Symfony 8.1 (PHP 8.4+), PostgreSQL 18, Doctrine ORM, React 19 + Vite, Docker Compose.

## Rulare de la zero
1. `git clone https://github.com/cezarpapara/daw-template-ti-info-2026-2027.git`
2. `git checkout budeanu.mihai`
3. `docker compose -f backend/compose.yaml up -d --build`
4. `docker compose -f frontend/compose.yaml up -d --build`
5. `docker exec -it daw-php composer install`
6. `docker exec -it daw-php php bin/console doctrine:migrations:migrate`
7. Datele de exemplu: `backend/app/sql/date-exemplu.sql` (rulat în DBeaver)
8. Interfața React: `http://localhost:5173` · Documentația API (Swagger): `http://localhost:8080/api/doc`

## Capturi de ecran
De adăugat în `docs/capturi/` după capturarea aplicației.

## Audit Lighthouse (Desktop)
- **Înainte de îmbunătățiri:** Performance: de completat | Accessibility: de completat | Best Practices: de completat | SEO: de completat
- **După îmbunătățiri:** Performance: de completat | Accessibility: de completat | Best Practices: de completat | SEO: de completat
- **Îmbunătățiri aplicate:** adăugare `lang="ro"` și meta-descriere în `index.html`, titluri dinamice `<title>` în paginile React, atribut `aria-label` pentru căutare și verificarea contrastului în `App.css`.

## Contribuție
- **Budeanu Mihai:** modelarea bazei de date (`Review`), API REST complet cu validare Symfony (`ReviewController`), interfața React (`ReviewSection`, formulare cu afișarea erorilor pe câmpuri), auditul Lighthouse și documentația proiectului.
