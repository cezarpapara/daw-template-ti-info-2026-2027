# Task Manager – documentația proiectului

Aplicație web pentru organizarea sarcinilor pe proiecte.

---

## 1. Descriere

Fiecare utilizator are cont propriu (email + parolă) și vede doar proiectele și sarcinile lui. Sarcinile sunt grupate pe proiecte. Panoul principal arată numărul de sarcini pe fiecare status, sarcinile întârziate, progresul fiecărui proiect și termenele apropiate. Fiecare proiect are o tablă Kanban cu trei coloane (De făcut / În lucru / Finalizată). Sarcinile pot fi căutate și filtrate, iar filtrele sunt păstrate în adresa paginii. Interfața este responsive, are temă luminoasă și întunecată și poate fi folosită doar cu tastatura sau cu un cititor de ecran.

**Tehnologii:** React (frontend) → API REST JSON → Symfony + Doctrine (backend) → PostgreSQL (bază de date). Totul rulează în Docker.

## 2. Funcționalități

0. **Autentificare** (`/login`): orice pagină cerută fără login duce aici; după autentificare se revine la pagina cerută. Cont demo: `demo@example.com` / `demo1234`. Se poate crea și un cont nou, care pornește gol.
1. **Panou** (`/`): cardurile cu statistici; click pe „Întârziate” duce la lista deja filtrată.
2. **Proiecte**: creez un proiect nou, apoi îl deschid.
3. **Pagina proiectului**: adaug o sarcină, o mut din „De făcut” în „În lucru” (din lista de status), apoi o bifez. Bara de progres crește.
4. **Sarcini**: caut un cuvânt și aplic un filtru. Filtrele apar în adresa din browser: `?q=...&status=...`.
5. **Editare + ștergere**: la ștergere apare fereastra de confirmare, cu focusul pe „Anulează”.
6. **Responsive**: F12 → Toggle device toolbar (modul telefon): apare meniul „hamburger”, iar coloanele Kanban se așază una sub alta.
7. **Temă întunecată**: butonul din meniu. După refresh, tema rămâne cea aleasă.
8. **Accesibilitate**: de la începutul paginii, la prima apăsare pe **Tab** apare „Sari la conținut”. Toată aplicația se folosește doar cu tastatura: Tab, Enter, iar Escape închide ferestrele.
9. **Swagger** (`localhost:8080/api/doc`): rulez `POST /api/login`, copiez token-ul în „Authorize”, apoi rulez `GET /api/tasks?overdue=1` direct din documentație.
10. **Ieșire**: butonul din meniu duce înapoi la login, iar token-ul vechi nu mai este acceptat de server.

## 3. Arhitectura

```
 Browser                Container daw-react      Container daw-nginx    Container daw-php       Container daw-postgres
 localhost:5173  ───►   Vite + React        ──►  nginx :8080       ──►  PHP-FPM + Symfony  ──►  PostgreSQL :5432
                        (HTML/JS/CSS)       fetch                FastCGI                   SQL
                                            JSON
```

- **Frontend-ul** este o aplicație *single page*: browserul încarcă o singură dată HTML-ul, iar apoi React schimbă paginile fără reîncărcare (React Router).
- **Backend-ul** nu generează HTML. Răspunde doar cu **JSON**, deci este un **API REST**.
- **CORS** (`nelmio_cors.yaml`): frontend-ul (portul 5173) și backend-ul (portul 8080) au origini diferite. Backend-ul trebuie să permită explicit cererile venite de pe `localhost`.

### Fluxul unei cereri (exemplu: bifarea unei sarcini)

1. `TaskCard.jsx`: checkbox-ul are `onChange`, care apelează `onStatusChange(task, 'done')`.
2. `useTaskActions.jsx`: `changeStatus()` apelează `api.changeTaskStatus(id, 'done')`.
3. `api.js`: `fetch('http://localhost:8080/api/tasks/7/status', { method: 'PATCH', body: '{"status":"done"}' })`, cu header-ul `Authorization: Bearer <token>`.
4. **nginx** primește cererea și o trimite la PHP-FPM (`docker/nginx/default.conf`).
5. **`ApiTokenSubscriber`** verifică token-ul și găsește utilizatorul (altfel răspunde 401).
6. **Symfony** caută ruta potrivită: atributul `#[Route('/{id}/status', methods: ['PATCH'])]` din `TaskController::changeStatus`.
7. Controller-ul caută sarcina doar printre cele ale utilizatorului (`findOneForUser`), validează statusul (`todo`, `in_progress` sau `done`) și apelează `$task->setStatus(...)`.
8. `$entityManager->flush()`: Doctrine generează `UPDATE task SET status = 'done' WHERE id = 7`.
9. Răspunsul JSON cu sarcina modificată se întoarce în React, care reîncarcă lista (`onChanged`). `setState` redesenează pagina, iar notificarea „…: Finalizată” este anunțată și de cititorul de ecran.

## 4. Backend (Symfony)

| Fișier | Rol |
|---|---|
| `src/Entity/User.php` | Tabela `app_user`: `email` (unic), `name`, `password` (hash, nu parola), `apiToken`, `createdAt`. `toArray()` nu include parola și token-ul. |
| `src/Entity/Project.php` | Entitate = tabelă. Câmpuri: `name`, `description`, `createdAt`, `owner` (utilizatorul căruia îi aparține, relație N–1 cu User). Are relație **1–N** cu Task (`#[ORM\OneToMany]`). `toArray()` calculează progresul. |
| `src/Entity/Task.php` | Câmpuri: `title`, `description`, `status`, `priority`, `dueDate`, `createdAt`, `project`. Are relație **N–1** cu Project (`#[ORM\ManyToOne]`). `isOverdue()` spune dacă termenul a trecut. Valorile permise sunt constante (`STATUSES`, `PRIORITIES`). |
| `src/Repository/TaskRepository.php` | Interogări proprii cu **QueryBuilder**: `findByFilters()` (WHERE-uri dinamice + ORDER BY cu CASE), `countByStatus()` (GROUP BY), `countOverdue()`, `findUpcoming()`. |
| `src/Repository/ProjectRepository.php` | `findAllWithTasks()`: un LEFT JOIN, ca proiectele și sarcinile lor să vină într-o singură interogare. |
| `src/EventSubscriber/ApiTokenSubscriber.php` | Verifică token-ul la fiecare cerere `/api/...` (detalii în secțiunea Autentificare). |
| `src/Controller/AuthController.php` | `register`, `login`, `me`, `logout`. |
| `src/Controller/ProjectController.php` | CRUD pentru proiecte: GET listă, GET unul, POST, PUT, DELETE. Toate lucrează doar cu proiectele utilizatorului logat. |
| `src/Controller/TaskController.php` | CRUD pentru sarcini + PATCH pentru status + filtrele din URL. Validarea este în `applyData()`. |
| `src/Controller/StatsController.php` | `GET /api/stats` adună statisticile pentru panou. |
| `migrations/Version20261214115034.php` | Generată cu `doctrine:migrations:diff`: creează tabelele, indexul și cheia străină `ON DELETE CASCADE`. |
| `migrations/Version20261214120000.php` | Scrisă de mână: datele de exemplu. Termenele sunt relative la azi (`CURRENT_DATE + 5`), ca să existe mereu sarcini întârziate și sarcini viitoare. |
| `migrations/Version20261214123606.php` | Tabela `app_user`, contul demo și coloana `project.owner_id`. Generată, apoi adaptată: proiectele existente primesc întâi un proprietar, abia apoi coloana devine obligatorie. |

**Detalii de implementare:**
- **ORM (Doctrine)**: în cod lucrez cu obiecte PHP, iar Doctrine scrie SQL-ul. `persist()` pregătește salvarea unui obiect nou, iar `flush()` execută efectiv INSERT, UPDATE sau DELETE.
- **Migrare**: istoricul modificărilor de structură ale bazei de date, păstrat în Git. Oricine rulează `migrate` ajunge la aceeași structură.
- **Validare pe server**: chiar dacă formularul validează în browser, API-ul poate fi apelat direct (Postman). De aceea validăm din nou în controller și răspundem cu **400** și un mesaj.
- **Coduri HTTP**: 200 OK, 201 Created (după POST), 204 No Content (după DELETE), 400 date invalide, 404 nu există.
- **PUT vs PATCH**: PUT trimite tot obiectul (formularul de editare), iar PATCH modifică doar o parte (doar statusul).
- **SQL injection**: parametrii (`:q`, `:status`) sunt trimiși separat de interogare, deci nu pot schimba SQL-ul.
- **Ștergere în cascadă**: dacă ștergi un proiect, se șterg și sarcinile lui (`cascade: ['remove']` în Doctrine + `ON DELETE CASCADE` în baza de date).

## 5. Frontend (React)

| Fișier | Rol |
|---|---|
| `main.jsx` | Punctul de pornire: montează `<App />` în `#root`, în interiorul `BrowserRouter`. |
| `App.jsx` | **Rutele**: `/login` (publică) și, în interiorul lui `RequireAuth` + `Layout`: `/`, `/proiecte`, `/proiecte/:id`, `/sarcini`, plus o pagină 404. |
| `api.js` | Toate cererile `fetch` sunt într-un singur loc. Funcția `request()` adaugă token-ul, tratează erorile, răspunsul 204 și răspunsul 401. |
| `auth.js` + `components/AuthProvider.jsx` | Utilizatorul logat și funcțiile `login`, `register`, `logout`, disponibile peste tot prin `useAuth()`. |
| `components/RequireAuth.jsx` | Protejează paginile: fără utilizator logat, redirecționează la `/login`. |
| `pages/LoginPage.jsx` | Formularul de autentificare / cont nou. |
| `components/Layout.jsx` | Antet + meniu (hamburger pe telefon, numele utilizatorului, „Ieșire”) + `<Outlet />` (pagina curentă) + subsol. |
| `pages/DashboardPage.jsx` | Panoul: carduri cu statistici, progresul, termenele apropiate. |
| `pages/ProjectsPage.jsx` | Grila de proiecte + creare, editare, ștergere. |
| `pages/ProjectDetailsPage.jsx` | Tabla Kanban: sarcinile filtrate pe status, în 3 coloane. |
| `pages/TasksPage.jsx` | Lista cu căutare și filtre. Filtrele sunt citite și scrise în URL (`useSearchParams`). |
| `components/TaskCard.jsx` | Cardul unei sarcini. Nu face cereri singur: primește funcții prin **props**. |
| `components/TaskForm.jsx`, `ProjectForm.jsx` | Formulare **controlate**: valoarea fiecărui câmp stă în `state`. |
| `components/Modal.jsx` | Fereastră modală construită pe elementul nativ `<dialog>`. |
| `components/ConfirmDialog.jsx` | Confirmare înainte de ștergere. |
| `components/ToastProvider.jsx` + `toast.js` | Notificări, disponibile peste tot prin **Context**. |
| `useTaskActions.jsx` | **Hook personalizat**: logica de adăugare, editare, ștergere și schimbare de status, folosită în două pagini. |
| `hooks.js` | `usePageTitle`, `useTheme` (tema salvată în `localStorage`), `useDebounce` (căutarea pornește la 300 ms după ultima tastă). |
| `utils.js` | Etichetele în română, formatarea datelor („peste 3 zile”, „întârziată cu 2 zile”). |

**Noțiuni React folosite:**
- **Componentă**: o funcție care întoarce JSX (HTML în JavaScript).
- **Props**: date trimise de la părinte la copil (`<TaskCard task={task} onEdit={...} />`).
- **State (`useState`)**: date care, când se schimbă, redesenează componenta.
- **`useEffect`**: cod care rulează după afișare, de exemplu încărcarea datelor de la API. Lista de dependențe `[id]` înseamnă că efectul rulează din nou când se schimbă `id`.
- **Context**: o valoare „globală” (aici: utilizatorul logat și funcția de notificare), fără să fie trimisă din componentă în componentă.
- **Debounce**: nu trimitem o cerere la fiecare literă tastată, ci doar după o pauză.

## 6. Responsive

- **Mobile first**: stilurile de bază din `App.css` sunt pentru telefon, iar `@media (min-width: …)` adaugă ajustări pentru ecrane mai mari.
- **Puncte de schimbare**: 600px (tabletă: 3 carduri pe rând, formulare pe 2 coloane), 800px (meniul apare mereu, iar hamburger-ul dispare), 1000px (Kanban cu 3 coloane alăturate).
- **CSS Grid** cu `repeat(auto-fill, minmax(280px, 1fr))`: câte coloane încap, fără media query.
- **`clamp()`** pentru titlu: mărimea fontului crește lin odată cu ecranul.
- `<meta name="viewport">` în `index.html`: fără el, telefonul ar afișa pagina micșorată.
- Butoanele au minimum 44px înălțime, ca să poată fi atinse ușor cu degetul.
- Interfața a fost verificată la lățimi de 320px și 375px (telefon), fără scroll orizontal.

## 7. Paleta de culori

- Culori calme, nesaturate: albastru-petrol (`#2b6a7c`) pe gri deschis (`#f3f5f7`). Nu folosesc alb pur ca fundal de pagină și nici culori stridente, ca să nu obosească ochii.
- Toate culorile sunt **variabile CSS** (`--primary`, `--text`…). Tema întunecată doar redefinește aceleași variabile (`:root[data-theme='dark']`).
- **Contrast WCAG AA**: orice combinație text/fundal are cel puțin 4.5:1, în ambele teme. De exemplu, textul principal are 15.5:1, textul secundar 7.3:1 și albastrul pe alb 6.1:1. Se poate verifica în Chrome: F12 → se selectează un text → pătrățelul de culoare arată „Contrast ratio”.
- Tema pornește după setarea sistemului de operare (`prefers-color-scheme`), apoi rămâne cea aleasă de utilizator (`localStorage`).

## 8. Accesibilitate

| Ce | Unde în cod |
|---|---|
| `lang="ro"`: cititorul de ecran pronunță textul în română | `index.html` |
| Link „Sari la conținut” (vizibil doar la Tab) | `Layout.jsx` + `.skip-link` în CSS |
| HTML semantic: `header`, `nav`, `main`, `footer`, `section`, `article`, liste `ul/li` | peste tot |
| Fiecare câmp are `<label htmlFor>` legat de `id` | `TaskForm.jsx`, `TasksPage.jsx` |
| Butoanele care au doar iconiță au `aria-label` cu numele sarcinii („Șterge «Scrie capitolul 1»”) | `TaskCard.jsx` |
| Iconițele sunt decorative: `aria-hidden="true"` | `Icon.jsx` |
| Focus vizibil (`:focus-visible`) pentru navigarea cu tastatura | `App.css` |
| Fereastra modală nativă `<dialog>`: focusul rămâne în ea, Escape o închide, focusul revine pe buton | `Modal.jsx` |
| La confirmarea ștergerii, focusul e pe „Anulează” (un Enter apăsat din greșeală nu șterge nimic) | `ConfirmDialog.jsx` |
| Notificările și numărul de rezultate sunt anunțate de cititorul de ecran (`aria-live`) | `ToastProvider.jsx`, `TasksPage.jsx` |
| Erorile din formulare au `role="alert"` | `TaskForm.jsx` |
| La schimbarea paginii, focusul se mută pe conținut; titlul din tab (`document.title`) se schimbă | `Layout.jsx`, `hooks.js` |
| Meniul hamburger are `aria-expanded` și `aria-controls`; link-ul activ are `aria-current="page"` | `Layout.jsx` (NavLink) |
| Bara de progres are `role="progressbar"` + `aria-valuenow` | `ProgressBar.jsx` |
| Informația nu e transmisă doar prin culoare: prioritatea și statusul au și text | `TaskCard.jsx` |
| `prefers-reduced-motion`: animațiile se opresc pentru cine a cerut asta din sistem | `App.css` |
| `forced-colors`: compatibil cu modul „contrast ridicat” din Windows | `App.css` |

## 9. Docker

- **4 containere**: `daw-react` (Vite), `daw-nginx` (server web), `daw-php` (Symfony), `daw-postgres` (baza de date).
- **Volumele**: codul din `app/` este montat în container, deci modificările se văd imediat, fără rebuild.
- **Optimizare**: am mutat `vendor/` și `var/` (cache-ul Symfony) în **volume Docker**, nu în folderul partajat cu Windows. Cererile au coborât de la ~5 s la ~0,2 s, pentru că pe Windows citirea a mii de fișiere din folderul partajat este foarte lentă (vezi comentariul din `backend/compose.yaml`). Același principiu îl folosea deja template-ul pentru `node_modules`.

## 10. Autentificare

Varianta aleasă este cea mai simplă care este totuși sigură: **fără pachete suplimentare**, doar cu funcțiile PHP `password_hash` / `password_verify` și un **token aleator** salvat în baza de date.

### Ideea de bază

HTTP nu are memorie: fiecare cerere este independentă, iar serverul nu știe singur că cererea a doua vine de la aceeași persoană ca prima. De aceea, la login serverul îi dă browserului un **token** (un șir lung, aleator, imposibil de ghicit), iar browserul îl trimite înapoi la **fiecare** cerere, în header-ul:

```
Authorization: Bearer 3f9ac1...  (64 de caractere)
```

Serverul caută în baza de date utilizatorul care are acel token și astfel știe cine face cererea. Token-ul funcționează ca un ecuson primit la intrarea într-o clădire: parola se arată o singură dată, la poartă, iar apoi se arată doar ecusonul.

### Parolele: hash, nu text

În baza de date **nu se salvează parola**, ci **hash-ul** ei:

```php
password_hash('demo1234', PASSWORD_DEFAULT)   // -> "$2y$12$G1j1JFJep6/Y6..." (bcrypt)
password_verify('demo1234', $hashSalvat)      // -> true / false
```

- Hash-ul este o transformare **într-un singur sens**: din `$2y$12$...` nu se poate obține parola înapoi.
- `password_hash` adaugă automat o **„sare”** (salt) aleatoare, deci două conturi cu aceeași parolă au hash-uri diferite.
- Algoritmul (bcrypt, cost 12) este lent intenționat, ca ghicirea parolelor prin încercări repetate să dureze foarte mult.
- La login, `password_verify` calculează din nou hash-ul parolei primite și îl compară cu cel salvat.

Se poate verifica în baza de date (DBeaver, tabela `app_user`): coloana `password` conține doar hash-uri.

### Fluxul complet

**1. Cont nou** (`POST /api/register` cu `{ name, email, password }`)
1. `AuthController::register` validează datele: nume obligatoriu, email valid (`filter_var(..., FILTER_VALIDATE_EMAIL)`), parolă de minim 8 caractere, email nefolosit (altfel **409 Conflict**).
2. Salvează utilizatorul cu `password_hash(parola)` și un token nou: `bin2hex(random_bytes(32))`, adică 32 de octeți aleatori scriși ca 64 de caractere hexazecimale.
3. Răspunde cu `{ token, user }`; utilizatorul este logat direct.

**2. Login** (`POST /api/login` cu `{ email, password }`)
1. Caută utilizatorul după email. Emailul este transformat în litere mici, deci `Demo@Example.com` funcționează la fel.
2. `password_verify` compară parola. Dacă emailul nu există **sau** parola e greșită, răspunsul este același: **401** „Email sau parola gresita.”. Așa nu se poate afla dacă un anumit email are cont.
3. Generează un token nou, îl salvează în `app_user.api_token` și îl întoarce.

**3. Frontend-ul păstrează token-ul**
1. `AuthProvider.login()` salvează token-ul în `localStorage` (rămâne și după refresh sau după închiderea browserului) și pune utilizatorul în state.
2. `api.js` citește token-ul la fiecare cerere și adaugă header-ul `Authorization: Bearer ...`.

**4. Fiecare cerere protejată** (de exemplu `GET /api/tasks`)
1. Înaintea oricărui controller rulează `ApiTokenSubscriber`, un *event subscriber* abonat la evenimentul `kernel.request`, pe care Symfony îl declanșează la fiecare cerere.
2. Adresele publice trec fără verificare: `/api/login`, `/api/register`, `/api/health`, documentația `/api/doc` și cererile `OPTIONS` (verificarea CORS pe care o face browserul înaintea cererilor `PUT`/`PATCH`/`DELETE`).
3. Pentru restul, subscriber-ul extrage token-ul din header și caută utilizatorul: `findOneBy(['apiToken' => $token])`.
4. Nu există → răspunde direct cu **401** „Trebuie sa fiti autentificat.”, iar controller-ul nici nu mai rulează.
5. Există → îl pune în `$request->attributes['user']`. Controller-ele îl iau de acolo cu `$request->attributes->get('user')`.

**5. Izolarea datelor între utilizatori**
- Tabela `project` are coloana `owner_id`, adică proprietarul proiectului. O sarcină aparține utilizatorului prin proiectul ei.
- Toate interogările filtrează după utilizatorul logat: `findOneBy(['id' => $id, 'owner' => $user])` pentru proiecte, `findOneForUser($id, $user)` pentru sarcini și `WHERE p.owner = :owner` în liste și statistici.
- Un proiect sau o sarcină a altui utilizator este tratat ca **inexistent (404)**, nu „interzis (403)”, ca să nu se afle nici măcar că există.
- La crearea unei sarcini, proiectul ales trebuie să fie al utilizatorului; altfel răspunsul este 400 „Proiectul ales nu exista.”.

**6. Paginile protejate (frontend)**
- În `App.jsx`, toate paginile în afară de `/login` stau în interiorul rutei `RequireAuth`.
- `RequireAuth` verifică `useAuth().user`. Dacă lipsește, face `<Navigate to="/login">` și reține pagina cerută (`state.from`).
- După login, `LoginPage` vede că `user` există și redirecționează înapoi la pagina reținută.
- La pornirea aplicației, dacă există un token salvat, `AuthProvider` cere `GET /api/me`: dacă token-ul mai este valid, utilizatorul rămâne logat; dacă nu, token-ul se șterge. Cât durează verificarea, se afișează „Se încarcă…”.
- Dacă serverul răspunde cu 401 la o cerere trimisă cu token (de exemplu după logout din alt tab), `api.js` șterge token-ul și deschide pagina de login.

**7. Logout** (`POST /api/logout`)
- Serverul pune `api_token = NULL`, deci token-ul vechi nu mai este acceptat nicăieri, chiar dacă cineva l-ar fi copiat.
- Frontend-ul șterge token-ul din `localStorage` și utilizatorul din state, iar `RequireAuth` duce la `/login`.

### Fișierele implicate

| Fișier | Rol |
|---|---|
| `backend/app/src/Entity/User.php` | tabela `app_user` |
| `backend/app/src/Repository/UserRepository.php` | căutare după email / token |
| `backend/app/src/Controller/AuthController.php` | register, login, me, logout |
| `backend/app/src/EventSubscriber/ApiTokenSubscriber.php` | verificarea token-ului la fiecare cerere |
| `backend/app/src/Entity/Project.php` | câmpul `owner` |
| `backend/app/migrations/Version20261214123606.php` | tabela + contul demo + `owner_id` |
| `frontend/app/src/api.js` | `getToken` / `saveToken` / `removeToken`, header-ul `Authorization`, tratarea 401 |
| `frontend/app/src/auth.js`, `components/AuthProvider.jsx` | starea de autentificare (context) |
| `frontend/app/src/components/RequireAuth.jsx` | protejarea rutelor |
| `frontend/app/src/pages/LoginPage.jsx` | formularul |

### Accesibilitate pe pagina de login

- Câmpurile au `<label>`, iar `type="email"` afișează tastatura potrivită pe telefon.
- `autoComplete="email"`, `"current-password"` și `"new-password"` permit completarea automată și managerele de parole.
- Indicația „Cel puțin 8 caractere” este legată de câmp prin `aria-describedby`, deci cititorul de ecran o citește odată cu câmpul.
- Erorile au `role="alert"`, deci sunt anunțate imediat.
- „Creați unul” / „Autentificați-vă” sunt butoane (schimbă formularul, nu adresa), chiar dacă arată ca niște link-uri.

### Limitări cunoscute (alegeri pentru simplitate)

- **Un singur token pe utilizator**: un login nou (de exemplu pe alt dispozitiv) îl invalidează pe cel vechi.
- **Token-ul nu expiră** singur; este invalidat doar la logout sau la un login nou. Într-o aplicație reală s-ar adăuga o dată de expirare.
- **`localStorage`** poate fi citit de JavaScript-ul paginii. O alternativă mai sigură este un cookie `HttpOnly`, dar aceasta complică CORS și cere protecție CSRF.
- Într-o aplicație mare s-ar folosi componenta oficială **Symfony Security** (de exemplu cu token-uri JWT). Aici, mecanismul scris de mână arată explicit fiecare pas.

## 11. Decizii de implementare

**Validarea autentificării pe server.** Ascunderea paginilor în React nu protejează nimic: cine are adresa API-ului poate trimite cereri direct, de exemplu din Postman. Protecția reală este în backend (`ApiTokenSubscriber` + filtrarea după `owner`); `RequireAuth` doar îmbunătățește experiența în interfață.

**Frontend și backend separate.** Fiecare parte are un singur rol. Același API poate fi folosit și de o aplicație de mobil sau din Postman, iar cele două părți pot fi dezvoltate și publicate separat.

**Validare și pe server.** Un status greșit trimis direct la API (de exemplu din Postman) este respins: controller-ul verifică valoarea cu `in_array($status, Task::STATUSES)` și răspunde cu 400 și „Status invalid.”.

**Sarcini întârziate.** Sunt cele care au termenul înainte de ziua curentă și nu sunt finalizate. Pe server: `Task::isOverdue()` și condiția din `TaskRepository` (`dueDate < :today AND status != 'done'`).

**Căutarea.** Frontend-ul trimite `?q=text`, iar repository-ul face `LOWER(title) LIKE '%text%'` pe titlu și descriere, deci căutarea nu ține cont de literele mari sau mici.

**Filtrele în URL.** Pagina filtrată poate fi salvată ca bookmark sau trimisă altcuiva, iar butonul „Înapoi” al browserului funcționează. Tot așa, cardurile de pe panou duc direct la o listă filtrată.

**Încărcarea datelor.** `useEffect(() => {...}, [])` rulează o singură dată, după prima afișare a paginii; acolo se fac cererile către API.

**`key` în liste.** Fiecare element generat cu `.map()` primește ca `key` `id`-ul din baza de date, ca React să știe exact ce element s-a schimbat.

**`<dialog>` în loc de `div`.** Elementul nativ oferă captarea focusului, închiderea cu Escape și blocarea restului paginii, adică exact ce cer regulile de accesibilitate pentru ferestrele modale.

**Verificarea contrastului.** Raportul de contrast WCAG a fost calculat pentru fiecare pereche text/fundal; toate sunt peste 4.5:1. Se poate verifica și cu Chrome DevTools sau Lighthouse (F12 → Lighthouse → Accessibility).

## 12. Comenzi utile

```bash
# pornire / oprire
docker compose -f backend/compose.yaml up -d
docker compose -f frontend/compose.yaml up -d
docker compose -f backend/compose.yaml stop

# după modificarea unei entități: generarea și rularea unei migrări
docker exec daw-php php bin/console doctrine:migrations:diff
docker exec daw-php php bin/console doctrine:migrations:migrate

# toate rutele API
docker exec daw-php php bin/console debug:router

# verificarea codului React (lint)
docker exec daw-react npm run lint

# o bază de date curată (șterge tot și reface datele de exemplu)
docker exec daw-php php bin/console doctrine:schema:drop --force --full-database
docker exec daw-php php bin/console doctrine:migrations:migrate --no-interaction
```
