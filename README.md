# Magazin Online – Proiect PW/DAW 2026–2027

Aplicație web full-stack pentru gestionarea categoriilor, produselor și recenziilor, cu validare pe server și interfață React.

## Tehnologii
Symfony 8 (PHP 8.5), PostgreSQL 18, Doctrine ORM, React 19 + Vite, Docker Compose.

## Rulare
1. `git clone https://github.com/cezarpapara/daw-template-ti-info-2026-2027.git`
2. `git checkout oancea.cosmin`
3. `docker compose -f backend/compose.yaml up -d --build`
4. `docker compose -f frontend/compose.yaml up -d --build`
5. `docker exec -it daw-php composer install`
6. `docker exec -it daw-php php bin/console doctrine:migrations:migrate`
7. Datele de exemplu: `backend/app/sql/date-exemplu.sql` (rulat în DBeaver cu `Alt + X`)
8. Interfața: `http://localhost:5173` | API Swagger: `http://localhost:8080/api/doc`

## Audit Lighthouse (Desktop)
| Categorie | Înainte | După îmbunătățiri |
| :--- | :---: | :---: |
| Performance | 59 | 62 |
| Accessibility | 92 | 100 |
| Best Practices | 100 | 100 |
| SEO | 79 | 91 |

## Capturi de ecran
![Pagina unui produs, cu recenzii](docs/capturi/produs.png)

## Autor
**Oancea Cosmin** (proiect individual): entități și migrări Doctrine, API REST cu validare Symfony Validator, interfață React (pagini, formulare, recenzii), depanare și audit Lighthouse.