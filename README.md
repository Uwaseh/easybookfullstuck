# EasyBook — Online Bus Ticket Booking for Rwanda

**Individual full-stack web application project** — ReactJS front end, Spring Boot REST API, Spring Data JPA, PostgreSQL.

**Student:** Aime Serge Tuyishime

![Java](https://img.shields.io/badge/Java-17-orange) ![Spring Boot](https://img.shields.io/badge/Spring%20Boot-4.0-brightgreen) ![React](https://img.shields.io/badge/React-19-blue) ![PostgreSQL](https://img.shields.io/badge/PostgreSQL-18-336791) ![Tests](https://img.shields.io/badge/tests-13%20passing-success)

## Contents

1. [Project definition](#1-project-definition)
2. [Technologies](#2-technologies)
3. [Architecture](#3-architecture)
4. [Folder structure](#4-folder-structure)
5. [Requirements](#5-requirements)
6. [Database setup (PostgreSQL)](#6-database-setup-postgresql)
7. [How to run](#7-how-to-run)
8. [REST API](#8-rest-api)
9. [Features and where to find them](#9-features-and-where-to-find-them)
10. [Testing](#10-testing)
11. [Limitations and future work](#11-limitations-and-future-work)

## Quick start

```
# 1. Create an empty PostgreSQL database called "easybook" (pgAdmin), then:
cd easybook-backend
.\mvnw.cmd spring-boot:run

# 2. In a second terminal:
cd react-version
npm install
npm run dev
```

Open the address Vite prints (normally **http://localhost:5173**) and log in with `admin@easybook.rw` / `admin123`.

---

## 1. Project definition

### Problem
In Rwanda most passengers buy intercity bus tickets at the bus station. They have to arrive early and queue, and they cannot see routes, departure times or prices in advance. Bus company staff keep routes and bookings on paper or in separate files, so they cannot easily see how many seats were sold or how much money was made.

### Purpose
EasyBook lets passengers see bus routes, book seats online and manage their bookings from a phone or computer. It gives bus company staff one dashboard to manage routes and see all bookings, passengers, revenue and customer messages.

### Intended users

| User | What they do |
|---|---|
| **Visitor** | Sees routes and prices, searches by town, sends a message on the Contact page, registers. |
| **Passenger** | Logs in, books a ticket (route, date, departure time, seats), sees and cancels their own bookings. |
| **Admin** (bus company staff) | Adds and removes routes, sees and cancels all bookings, sees passengers, reads and deletes messages, sees totals (routes, passengers, bookings, revenue). |

### Scope
- Included: accounts with two roles, routes, bookings, contact messages, admin dashboard, validation on both the front end and the back end.
- Not included: online payment, seat maps and token-based security (see *Limitations*).

---

## 2. Technologies

| Layer | Technology |
|---|---|
| Front end | ReactJS 19 (functional components, JSX, hooks `useState`, `useEffect`, `useContext`), React Router 7 (`HashRouter`), Vite 6, plain CSS (responsive with CSS grid and media queries) |
| Communication | `fetch` API, JSON request and response bodies, REST endpoints under `/api` |
| Back end | Java 17, Spring Boot 4.0 (Spring Web MVC, Jackson), Jakarta Bean Validation, BCrypt password hashing (`spring-security-crypto`) |
| Persistence | Spring Data JPA (Hibernate): 4 `@Entity` classes, 4 `JpaRepository` interfaces |
| Database | PostgreSQL 18 (driver `org.postgresql:postgresql`) |
| Tests | JUnit 5 + Spring MockMvc on an H2 in-memory database (13 tests) |
| Build tools | Maven (wrapper included: `mvnw` / `mvnw.cmd`), npm |

---

## 3. Architecture

```
 React (Vite, port 5173)               Spring Boot (port 8080)                        PostgreSQL (port 5432)
 ┌──────────────────────┐   fetch +   ┌──────────────────────────────────────────┐  JDBC  ┌───────────────────┐
 │ pages/  components/  │ ──JSON───►  │ controller → service → repository (JPA)  │ ─────► │ database easybook │
 │ api.js (all calls)   │ ◄──JSON───  │ dto/  entity/  exception/ (error JSON)   │ ◄───── │ 4 tables          │
 └──────────────────────┘             └──────────────────────────────────────────┘        └───────────────────┘
```

- **Controller**: receives the HTTP request, validates the JSON body (`@Valid`), returns JSON and the right status code.
- **Service**: business rules, e.g. a booking's time must be one of the route's departures, and the total (price × seats) is worked out by the server.
- **Repository**: Spring Data JPA interfaces; no SQL is written by hand except one `@Query` for total revenue.
- **GlobalExceptionHandler**: every error is returned in the same JSON shape, so React can show the message at the top of the form and each field error under its input.

### Data model

```
users 1 ──── * bookings * ──── 1 routes          contact_messages
```

| Entity → table | Main fields | Mapping and constraints |
|---|---|---|
| `User` → `users` | id, name (`full_name`), phone, email, passwordHash, role, createdAt | `@Id @GeneratedValue(IDENTITY)`, unique email, `@Enumerated(EnumType.STRING)` role, password hash never sent in JSON (`@JsonIgnore`) |
| `Route` → `routes` | id, origin, destination, departures, price | unique (origin, destination); `@Pattern` letters only; times like `06:00, 13:00`; `@Min(500) @Max(50000)` price |
| `Booking` → `bookings` | id, user, route, travelDate, departureTime, seats, total, createdAt | `@ManyToOne` + `@JoinColumn` foreign keys to `users` and `routes`; date not in the past; 1–10 seats |
| `ContactMessage` → `contact_messages` | id, name, email, text, sentAt | `@NotBlank`, `@Email`, `@Size(min = 10, max = 2000)` |

The repositories in `repository/` extend `JpaRepository<Entity, Long>` and use derived queries such as `findByEmailIgnoreCase`, `existsByOriginIgnoreCaseAndDestinationIgnoreCase`, `findByUserIdOrderByTravelDateAscDepartureTimeAsc` and `countByRouteId`.

---

## 4. Folder structure

```
WebTech/
├── README.md                          this file
├── docs/
│   ├── Uwase_Honette_27628.pdf        documentation with screenshots
│   ├── EasyBook-Documentation.html    the same document (source of the PDF)
│   └── screenshots/                   every screenshot used in the documentation
├── easybook-backend/                  Spring Boot REST API
│   ├── pom.xml
│   ├── database/
│   │   ├── easybook-postgresql.sql    creates the PostgreSQL database, tables and demo data
│   │   └── easybook.sql               the same for MySQL / MariaDB (alternative)
│   ├── postman/EasyBook.postman_collection.json
│   └── src/
│       ├── main/java/rw/easybook/
│       │   ├── EasybookBackendApplication.java
│       │   ├── entity/       User, Role, Route, Booking, ContactMessage
│       │   ├── repository/   UserRepository, RouteRepository, BookingRepository, ContactMessageRepository
│       │   ├── dto/          RegisterRequest, LoginRequest, BookingRequest, BookingResponse, UserUpdateRequest, StatsResponse
│       │   ├── service/      UserService, RouteService, BookingService, ContactMessageService
│       │   ├── controller/   Auth, Route, Booking, User, ContactMessage and Stats controllers
│       │   ├── exception/    ApiError, GlobalExceptionHandler, custom exceptions (400/401/404/409)
│       │   └── config/       WebConfig (CORS, BCrypt), DataSeeder (demo data)
│       ├── main/resources/application.properties
│       └── test/java/rw/easybook/EasybookApiTests.java
├── react-version/                     ReactJS front end
│   ├── package.json, vite.config.js, index.html
│   └── src/
│       ├── main.jsx, App.jsx          entry point and page routes
│       ├── api.js                     every call to the Spring Boot API
│       ├── AuthContext.jsx            the logged-in user, shared with all pages
│       ├── data.js                    form validation rules and helpers
│       ├── components/                Header, Footer, Field (input + error), RequireRole (protects pages)
│       ├── pages/                     Home, About, Contact, Login, Register, Book, MyBookings, AdminDashboard
│       └── style.css
└── html-version/                      earlier static HTML/CSS/JS lab version (not part of this project)
```

---

## 5. Requirements

| Software | Version | Check with |
|---|---|---|
| Java JDK | 17 or newer | `java -version` |
| Node.js (includes npm) | 18 or newer (tested on 24) | `node -v` |
| PostgreSQL (+ pgAdmin) | 14 or newer (tested on 18) | pgAdmin, or `psql --version` |

Maven does **not** need to be installed: the project includes the Maven wrapper (`mvnw.cmd`).

---

## 6. Database setup (PostgreSQL)

1. Start PostgreSQL (on Windows it normally runs as a service on port **5432**).
2. Create the database, in **one** of these ways:
   - **pgAdmin:** right-click *Databases* → *Create* → *Database…* → name it `easybook` → *Save*.
     The tables and the demo data are created automatically the first time the back end starts.
   - **SQL script** (creates the database, the tables and the demo data; also resets everything):
     ```
     psql -U postgres -f easybook-backend/database/easybook-postgresql.sql
     ```
3. Put your PostgreSQL user name and password in `easybook-backend/src/main/resources/application.properties`:
   ```properties
   spring.datasource.url=jdbc:postgresql://localhost:5432/easybook
   spring.datasource.username=postgres
   spring.datasource.password=${DB_PASSWORD:1234}
   ```
   `1234` is used when no `DB_PASSWORD` environment variable is set. Either replace `1234` with your own password, or set the variable before starting the back end (PowerShell: `$env:DB_PASSWORD="yourPassword"`).

`spring.jpa.hibernate.ddl-auto=update` makes Hibernate create any missing tables from the `@Entity` classes and keep the existing data.

### Tables

| Table | Columns |
|---|---|
| `users` | id (PK), full_name, phone, email (unique), password_hash, role (`ADMIN` / `PASSENGER`), created_at |
| `routes` | id (PK), origin, destination, departures, price; unique (origin, destination) |
| `bookings` | id (PK), user_id (FK → users), route_id (FK → routes), travel_date, departure_time, seats, total_price, created_at |
| `contact_messages` | id (PK), name, email, text, sent_at |

---

## 7. How to run

Start the **back end first**, then the front end, each in its own terminal.

### 7.1 Back end (Spring Boot)

```
cd easybook-backend
.\mvnw.cmd spring-boot:run        (Windows PowerShell)
mvnw.cmd spring-boot:run          (Windows CMD)
./mvnw spring-boot:run            (Git Bash, macOS, Linux)
```

Wait for `Started EasybookBackendApplication`. The API is at **http://localhost:8080/api**. To check it, open http://localhost:8080/api/routes in a browser: it shows the routes as JSON.

### 7.2 Front end (React)

```
cd react-version
npm install                       (first time only)
npm run dev
```

Open **http://localhost:5173** in the browser. If port 5173 is busy, Vite uses the next one (5174, 5175…). That's fine: the back end accepts requests from any `localhost` port (CORS setting `easybook.cors.allowed-origins` in `application.properties`).

The front end calls `http://localhost:8080/api` by default. To use another address, create `react-version/.env` containing `VITE_API_URL=http://host:port/api`.

### 7.3 Demo accounts

Created automatically on first start (or by the SQL script):

| Role | Email | Password |
|---|---|---|
| Admin | admin@easybook.rw | admin123 |
| Passenger | passenger@easybook.rw | pass123 |

On the Login page, choose **Passenger** or **Admin** first. New passengers can create an account on the Register page.

### 7.4 Automated tests

```
cd easybook-backend
mvnw.cmd test
```

Expected result: `Tests run: 13, Failures: 0, Errors: 0` and `BUILD SUCCESS`. The tests use an H2 in-memory database, so PostgreSQL does not need to be running and the real data is not touched.

### 7.5 Troubleshooting

| Problem | Fix |
|---|---|
| *"Cannot reach the server. Is the backend running on port 8080?"* | Start the back end (7.1) and wait for `Started EasybookBackendApplication`. If it stops at startup, check that PostgreSQL is running and the password in `application.properties` is right. |
| PowerShell: *"running scripts is disabled on this system"* when running `npm` | Use `npm.cmd run dev`, or run once: `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` |
| *"Port 8080 was already in use"* | Another copy of the back end is still running: close it, or change `server.port` and `VITE_API_URL`. |
| `npm run dev` says *"Could not read package.json"* | Run it inside the `react-version` folder. |

---

## 8. REST API

Base URL: `http://localhost:8080/api`. All request and response bodies are JSON.

| Resource | Method | URL | Body | Success |
|---|---|---|---|---|
| Auth | POST | `/auth/register` | `{name, phone, email, password}` | 201 + user |
| | POST | `/auth/login` | `{email, password, role}` | 200 + user |
| Routes | GET | `/routes` (optional `?search=huye`) | | 200 + list |
| | GET | `/routes/{id}` | | 200 |
| | POST | `/routes` | `{from, to, departures, price}` | 201 + route |
| | PUT | `/routes/{id}` | `{from, to, departures, price}` | 200 + route |
| | DELETE | `/routes/{id}` | | 204 |
| Bookings | GET | `/bookings` (optional `?userId=2`) | | 200 + list |
| | GET | `/bookings/{id}` | | 200 |
| | POST | `/bookings` | `{userId, routeId, date, time, seats}` | 201 + booking with `total` |
| | PUT | `/bookings/{id}` | `{routeId, date, time, seats}` | 200 + booking |
| | DELETE | `/bookings/{id}` | | 204 |
| Users | GET | `/users` (optional `?role=passenger`) | | 200 + list (no passwords) |
| | GET / POST / PUT / DELETE | `/users`, `/users/{id}` | | 200 / 201 / 200 / 204 |
| Messages | GET / POST | `/messages` | `{name, email, text}` | 200 / 201 |
| | DELETE | `/messages/{id}` | | 204 |
| Stats | GET | `/stats` | | 200 + `{routes, passengers, bookings, revenue}` |

### Error responses

Every error has the same JSON shape:

```json
{
  "status": 400,
  "error": "Bad Request",
  "message": "Please correct the highlighted fields.",
  "errors": { "seats": "Choose between 1 and 10 seats." },
  "path": "/api/bookings",
  "timestamp": "2026-12-16T10:45:36"
}
```

| Status | When |
|---|---|
| 400 Bad Request | invalid field, broken JSON, wrong type in the URL |
| 401 Unauthorized | wrong email, password or role at login |
| 404 Not Found | no record with that id |
| 409 Conflict | email already used, route already exists, removing a route or user that still has bookings |

A Postman collection with every request is in `easybook-backend/postman/`.

---

## 9. Features and where to find them

| Requirement | Implementation |
|---|---|
| Navigation | Header menu changes with the role (visitor / passenger / admin); ☰ menu on phones; admin sidebar |
| JPA entities | `entity/User.java`, `Route.java`, `Booking.java`, `ContactMessage.java` |
| Repositories | `repository/*Repository.java` (Spring Data JPA) |
| REST endpoints | `controller/*Controller.java` |
| **Create** | Register (POST `/auth/register`), book a ticket (POST `/bookings`), add a route (POST `/routes`), Contact form (POST `/messages`) |
| **Read** | Home routes and search, My Bookings, admin dashboard tables and stats (GET) |
| **Update** | PUT `/routes/{id}`, PUT `/bookings/{id}`, PUT `/users/{id}` in the REST API, covered by the automated tests |
| **Delete** | Cancel a booking (passenger and admin), remove a route, delete a message (DELETE) |
| Form validation | Every form checks its fields in React first (`data.js`), and the server checks them again (Bean Validation) |
| User feedback | Green success messages, red error messages at the top of forms, red text under each wrong field, "Loading…" states, confirmation before deleting, a clear message when the back end is not running |
| Responsive layout | CSS grid + `@media (max-width: 800px)`; tables scroll sideways on phones |

---

## 10. Testing

**Automated: 13 JUnit + MockMvc tests in `EasybookApiTests.java`**

| Test | What it checks |
|---|---|
| `listsTheDemoRoutes` | GET `/routes` returns the seeded routes |
| `routeCrudWorks` | create → read → update → delete a route |
| `bookingCrudWorks` | create → read → update → delete a booking; total = price × seats; a route with bookings cannot be removed (409) |
| `registerThenLogin` | a new passenger can register and then log in; the password hash is never returned |
| `rejectsInvalidRoute` | bad town names, bad times, price out of range → 400 with an error for each field |
| `rejectsDuplicateRoute` | the same route twice → 409 |
| `rejectsInvalidRegistration` | bad name, phone, email, password without numbers → 400 |
| `rejectsUsedEmail` | email already registered → 409 |
| `rejectsWrongPasswordAndWrongRole` | wrong password, or wrong role at login → 401 |
| `rejectsInvalidBooking` | date in the past, wrong number of seats → 400 |
| `rejectsTimeTheRouteDoesNotHave` | departure time the route does not offer → 400 |
| `rejectsBrokenJsonAndUnknownIds` | broken JSON or text id → 400, unknown id → 404 |
| `savesContactMessageAndRejectsShortOne` | message saved; too-short message → 400 |

**Manual end-to-end tests** with screenshots are in [`docs/Uwase_Honette_27628.pdf`](docs/Uwase_Honette_27628.pdf). The screenshots on their own are in [`docs/screenshots/`](docs/screenshots/).

**API tests in Postman:** import `easybook-backend/postman/EasyBook.postman_collection.json` (Postman → *Import*). It has one ready request for each of the 21 endpoints.

---

## 11. Limitations and future work

- Login checks the password on the server (BCrypt), but there is no session token: the React app keeps the logged-in user in `localStorage` and sends ids. A production version would add Spring Security with JWT, so that only admins can change routes and passengers can only see their own bookings.
- No online payment (for example MTN Mobile Money) and no seat-number selection yet.
- The update (PUT) endpoints are not yet used by an "Edit" button in the React interface.
