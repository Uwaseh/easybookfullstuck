# EasyBook API — Spring Boot back end

REST API for **EasyBook**, an online bus ticket booking app for Rwanda.

**Problem:** passengers in Rwanda usually queue at the bus station to buy tickets and cannot see routes, times and prices in advance. EasyBook lets them see routes, book seats online and manage their bookings. Bus company staff can manage routes and see all bookings in one place.

**Users**
- **Passengers** register, book tickets, change or cancel their bookings.
- **Admins** (bus company staff) add, edit and remove routes, see all bookings, passengers and messages.

## Technologies

| Part | Used |
|---|---|
| Language | Java 17 |
| Framework | Spring Boot 4.0 (Spring Web MVC, JSON with Jackson) |
| Persistence | Spring Data JPA (Hibernate) |
| Database | PostgreSQL (driver `org.postgresql:postgresql`) |
| Validation | Jakarta Bean Validation (`@NotBlank`, `@Pattern`, `@Min`, `@FutureOrPresent`, …) |
| Passwords | BCrypt hashes (`spring-security-crypto`) |
| Tests | JUnit 5 + MockMvc on an H2 in-memory database |
| Build | Maven (wrapper included: `mvnw` / `mvnw.cmd`, no install needed) |

## Data model (JPA entities)

```
users 1 ──── * bookings * ──── 1 routes          contact_messages
```

| Entity → table | Fields | Mapping and rules |
|---|---|---|
| `User` → `users` | id, name (`full_name`), phone, email, passwordHash, role, createdAt | `@Id @GeneratedValue`, unique email, `role` stored as `@Enumerated(STRING)`, password never sent in JSON (`@JsonIgnore`) |
| `Route` → `routes` | id, origin (`from` in JSON), destination (`to`), departures, price | unique (origin, destination); letters only; times like `06:00, 13:00`; price 500–50,000 RWF |
| `Booking` → `bookings` | id, user, route, travelDate, departureTime, seats, total, createdAt | `@ManyToOne` to `User` and `Route` (foreign keys); date not in the past; 1–10 seats; time must be one of the route's departures; total = price × seats (worked out by the server) |
| `ContactMessage` → `contact_messages` | id, name, email, text, sentAt | message of 10–2000 characters |

Repositories: `UserRepository`, `RouteRepository`, `BookingRepository`, `ContactMessageRepository` — all extend `JpaRepository` and use derived queries such as `findByEmailIgnoreCase`, `existsByOriginIgnoreCaseAndDestinationIgnoreCase` and `findByUserIdOrderByTravelDateAscDepartureTimeAsc`.

## Project structure

```
easybook-backend/
├── pom.xml
├── database/easybook-postgresql.sql  creates the PostgreSQL database, tables and demo data
├── database/easybook.sql             the same for MySQL / MariaDB (alternative)
├── src/main/java/rw/easybook/
│   ├── EasybookBackendApplication.java   starts the app
│   ├── entity/       User, Role, Route, Booking, ContactMessage   (@Entity classes)
│   ├── repository/   Spring Data JPA repositories
│   ├── dto/          request/response objects (RegisterRequest, LoginRequest, BookingRequest, BookingResponse, …)
│   ├── service/      business rules (UserService, RouteService, BookingService, ContactMessageService)
│   ├── controller/   REST controllers (/api/…)
│   ├── exception/    error classes + GlobalExceptionHandler (same JSON for every error)
│   └── config/       WebConfig (CORS, BCrypt), DataSeeder (demo data on first start)
├── src/main/resources/application.properties   database settings
└── src/test/java/rw/easybook/EasybookApiTests.java   13 API tests
```

## Database setup

1. Start **PostgreSQL** (port 5432, user `postgres`).
2. Either:
   - **Create an empty database** named `easybook` (pgAdmin → Databases → Create → Database…). On start the app creates the tables (`ddl-auto=update`) and the demo data; or
   - **Run the SQL script** (creates the database, the tables and the demo data; also resets all data):
     ```
     psql -U postgres -f database/easybook-postgresql.sql
     ```
3. Set your password: `spring.datasource.password=${DB_PASSWORD:1234}` in `src/main/resources/application.properties` uses the `DB_PASSWORD` environment variable, or `1234` when it is not set.

Another user name? Change `spring.datasource.username` in the same file.

## Run the back end

```
cd easybook-backend
mvnw.cmd spring-boot:run        (Windows)
./mvnw spring-boot:run          (Git Bash, macOS, Linux)
```

The API runs at **http://localhost:8080/api**. Check it: open http://localhost:8080/api/routes in a browser.

Demo accounts (created on first start):

| Role | Email | Password |
|---|---|---|
| Admin | admin@easybook.rw | admin123 |
| Passenger | passenger@easybook.rw | pass123 |

## Run the tests

```
mvnw.cmd test
```

The tests use an H2 in-memory database, so PostgreSQL does not need to be running and real data is not touched. They cover all CRUD operations and invalid input: bad fields, duplicate route, used email, wrong password, wrong role, date in the past, too many seats, a time the route does not have, broken JSON, unknown ids, removing a route that has bookings.

## REST API

All bodies are JSON. Field names match the React app.

### Auth
| Method | URL | Body | Answer |
|---|---|---|---|
| POST | `/api/auth/register` | `{name, phone, email, password}` | 201 + user |
| POST | `/api/auth/login` | `{email, password, role: "passenger" \| "admin"}` | 200 + user, or 401 |

### Routes
| Method | URL | Body | Answer |
|---|---|---|---|
| GET | `/api/routes` (optional `?search=huye`) | | 200 + list |
| GET | `/api/routes/{id}` | | 200 or 404 |
| POST | `/api/routes` | `{from, to, departures: "06:00, 13:00", price}` | 201 + route |
| PUT | `/api/routes/{id}` | same as POST | 200 + route |
| DELETE | `/api/routes/{id}` | | 204, or 409 if it has bookings |

### Bookings
| Method | URL | Body | Answer |
|---|---|---|---|
| GET | `/api/bookings` (optional `?userId=2`) | | 200 + list |
| GET | `/api/bookings/{id}` | | 200 or 404 |
| POST | `/api/bookings` | `{userId, routeId, date: "2026-12-20", time: "06:00", seats}` | 201 + booking with `total` |
| PUT | `/api/bookings/{id}` | `{routeId, date, time, seats}` | 200 + booking |
| DELETE | `/api/bookings/{id}` | | 204 |

Booking answer: `{id, userId, passengerName, routeId, from, to, date, time, seats, total, createdAt}`

### Users
| Method | URL | Body | Answer |
|---|---|---|---|
| GET | `/api/users` (optional `?role=passenger`) | | 200 + list (no passwords) |
| GET | `/api/users/{id}` | | 200 or 404 |
| POST | `/api/users` | same as register | 201 |
| PUT | `/api/users/{id}` | `{name, phone, email, password}` (empty password = keep it) | 200 |
| DELETE | `/api/users/{id}` | | 204, or 409 if they have bookings |

### Others
| Method | URL | What |
|---|---|---|
| GET | `/api/stats` | `{routes, passengers, bookings, revenue}` for the admin dashboard |
| GET / POST | `/api/messages` | list / send a Contact page message `{name, email, text}` |
| DELETE | `/api/messages/{id}` | delete a message |

### Errors

Every error has the same shape, so React can show `message` at the top of a form and each `errors` entry under its field:

```json
{
  "status": 400,
  "error": "Bad Request",
  "message": "Please correct the highlighted fields.",
  "errors": { "date": "The date cannot be in the past.", "seats": "Choose between 1 and 10 seats." },
  "path": "/api/bookings",
  "timestamp": "2026-12-15T13:05:43"
}
```

| Status | When |
|---|---|
| 400 Bad Request | invalid field, broken JSON, wrong type (e.g. `/api/routes/abc`) |
| 401 Unauthorized | wrong email, password or role at login |
| 404 Not Found | no record with that id |
| 409 Conflict | email already used, route already exists, removing a route or user that still has bookings |
| 500 | unexpected server error (logged) |

## Calling the API from React

CORS allows any port on `http://localhost` and `http://127.0.0.1` (Vite `npm run dev` uses 5173). Example with `fetch`:

```js
const res = await fetch('http://localhost:8080/api/bookings', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ userId: user.id, routeId, date, time, seats }),
})
const data = await res.json()
if (!res.ok) setErrors(data.errors)   // show messages under the fields
```

## Limits (class project)

Login checks the password on the server, but there is no session token: the React app keeps the logged-in user and sends ids. A production version would add Spring Security with JWT so that only admins can change routes and passengers can see only their own bookings.
