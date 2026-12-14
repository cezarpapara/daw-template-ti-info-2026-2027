# Task Manager – proiect Programare Web

Aplicație web full-stack pentru organizarea sarcinilor pe proiecte: conturi de utilizator (fiecare își vede doar datele proprii), panou cu statistici, proiecte cu progres, tablă Kanban (De făcut / În lucru / Finalizată), căutare și filtre, temă luminoasă/întunecată. Interfața este responsive (telefon, tabletă, desktop) și accesibilă (navigare cu tastatura, cititor de ecran, contrast WCAG AA).

Construită pe template-ul de laborator pentru **Programare Web** (Tehnologia Informației, anul IV), Universitatea „Vasile Alecsandri” din Bacău, 2026–2027.
Titular: Ș.l. dr. ing. Eusebiu Pruteanu · Laborator: Asist. univ. drd. asoc. Cezar-Marian Papară

| Parte | Tehnologie | Adresă |
|---|---|---|
| Frontend | React 19 + React Router (Vite) | http://localhost:5173 |
| Backend (API REST) | PHP 8.5, Symfony 8, Doctrine ORM | http://localhost:8080 |
| Documentația API | Swagger / OpenAPI | http://localhost:8080/api/doc |
| Baza de date | PostgreSQL 18 | localhost:5432 (utilizator/parolă/bază: `daw`) |

Totul rulează în containere Docker; nu este nevoie să instalați PHP, Node.js sau PostgreSQL pe calculator.

## Pornire

Din folderul principal al proiectului:

```bash
# 1. Backend (nginx + PHP + PostgreSQL)
docker compose -f backend/compose.yaml up -d --build

# 2. Doar la prima pornire: pachetele PHP și tabelele + datele de exemplu
docker exec daw-php composer install
docker exec daw-php php bin/console doctrine:migrations:migrate --no-interaction

# 3. Frontend (React)
docker compose -f frontend/compose.yaml up -d --build
```

Apoi deschideți http://localhost:5173 și intrați cu contul demo **demo@example.com** / **demo1234** (sau creați un cont nou).

Oprire: `docker compose -f backend/compose.yaml stop` și `docker compose -f frontend/compose.yaml stop`.

## API

| Metodă | Adresă | Ce face |
|---|---|---|
| GET | `/api/health` | starea backend-ului și a bazei de date (public) |
| POST | `/api/register` | cont nou; întoarce token-ul (public) |
| POST | `/api/login` | email + parolă → token (public) |
| GET | `/api/me` | utilizatorul logat |
| POST | `/api/logout` | invalidează token-ul |
| GET | `/api/stats` | statistici pentru panou |
| GET | `/api/projects` | lista proiectelor (cu progres) |
| GET | `/api/projects/{id}` | un proiect, cu sarcinile lui |
| POST | `/api/projects` | adaugă un proiect |
| PUT | `/api/projects/{id}` | modifică un proiect |
| DELETE | `/api/projects/{id}` | șterge proiectul și sarcinile lui |
| GET | `/api/tasks?q=&status=&priority=&projectId=&overdue=1` | sarcini, cu căutare și filtre |
| GET | `/api/tasks/{id}` | o sarcină |
| POST | `/api/tasks` | adaugă o sarcină |
| PUT | `/api/tasks/{id}` | modifică o sarcină |
| PATCH | `/api/tasks/{id}/status` | schimbă doar statusul |
| DELETE | `/api/tasks/{id}` | șterge o sarcină |

Toate celelalte adrese cer header-ul `Authorization: Bearer <token>`; fără el răspund cu **401**. Fiecare utilizator are acces doar la proiectele și sarcinile proprii.

Exemple gata de rulat: colecția Postman din [postman/](postman/DAW-API.postman_collection.json) (rulați întâi „Login”: token-ul se salvează automat).

## Structura

```
backend/app/src/
  Entity/          User, Project, Task       -> tabelele din baza de date
  Repository/      User, Project, Task       -> interogări (filtre, GROUP BY)
  Controller/      Auth, Project, Task, Stats, Health -> endpoint-urile API
  EventSubscriber/ ApiTokenSubscriber        -> verifică token-ul la fiecare cerere
backend/app/migrations/                    -> crearea tabelelor + date de exemplu
frontend/app/src/
  App.jsx        rutele aplicației (publice și protejate)
  api.js         toate cererile către backend + token-ul
  pages/         Login, Panou, Proiecte, Proiect (Kanban), Sarcini
  components/    AuthProvider, RequireAuth, Layout, TaskCard, TaskForm, Modal...
  App.css        stilul (paleta, tema întunecată, responsive)
```

Documentația detaliată a proiectului: [DOCUMENTATIE.md](DOCUMENTATIE.md).
