# Magazinul nostru – proiect PW/DAW 2026–2027
Aplicație web pentru a demonstra lucrul facut in timpul Laboratorului.
## Tehnologii
Symfony 8 (PHP 8.5), PostgreSQL 18, Doctrine ORM, React 19 + Vite, Docker Compose.
## Rulare
1. git clone https://github.com/cezarpapara/daw-template-ti-info-2026-2027.git
2. git checkout proiect-popescu-ionescu
3. docker compose -f backend/compose.yaml up -d --build
4. docker compose -f frontend/compose.yaml up -d --build
5. docker exec -it daw-php composer install
6. docker exec -it daw-php php bin/console doctrine:migrations:migrate
7. Datele de exemplu: backend/app/sql/date-exemplu.sql (rulat în DBeaver)
8. Interfața: http://localhost:5173 · API: http://localhost:8080/api/doc
## Contribuția fiecărui membru
- Papuc Vladut: tot proiectul.