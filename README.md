# EasyBook — Online Bus Tickets in Rwanda

One project, two separate frontends with the same pages, features and design:

| Version | Folder | Open in browser |
|---|---|---|
| HTML5 + CSS + JavaScript | `html-version/` | http://localhost/easybook/html-version/ |
| React | `react-version/` (built into `react-version/dist/`) | http://localhost/easybook/react-version/dist/ |

## Accounts

Choose **Passenger** or **Admin** on the Login page.

| Role | Email | Password | What they can do |
|---|---|---|---|
| Admin | admin@easybook.rw | admin123 | Dashboard: add and remove routes, see and cancel all bookings, see passengers |
| Passenger | passenger@easybook.rw | pass123 | Book tickets, see and cancel their own bookings |

New passengers can create their own account on the Register page.

## Pages

| Page | Who | HTML file | React route |
|---|---|---|---|
| Home (routes from the admin, with search) | everyone | `index.html` | `#/` |
| About | everyone | `about.html` | `#/about` |
| Contact (form with checks) | everyone | `contact.html` | `#/contact` |
| Login (Passenger / Admin) | everyone | `login.html` | `#/login` |
| Register | everyone | `register.html` | `#/register` |
| Book a Ticket | passenger | `book.html` | `#/book` |
| My Bookings | passenger | `my-bookings.html` | `#/my-bookings` |
| Admin Dashboard | admin | `admin.html` | `#/admin` |
| Server time (PHP) | everyone | `datetime.php` | `#/server-time` |

## Lab assessment checklist

| Requirement | Where it is |
|---|---|
| 1. Dynamic web pages | Routes, bookings, stats and the menu are built by JavaScript from saved data. The menu changes after login. Home has a live search. The booking total updates as you choose seats. The admin's new routes appear on Home immediately. |
| 2. Responsive web pages | Layouts adapt to the screen (CSS grid, `@media (max-width: 800px)`). On phones the menu becomes a ☰ button, the dashboard sidebar moves to the top, and tables scroll sideways. |
| 3. Form validations | Every form checks its fields and shows a red message under each wrong one: Register (name, Rwandan phone 07XXXXXXXX, email, unused email, password with letters and numbers, matching confirmation), Login, Book (route, date not in the past, 1-10 seats), Add Route (letters only, different towns, no duplicates, times like 06:00, price 500-50,000 RWF), Contact (message of at least 10 characters). |
| 4. Attractive front end | Bus photo background, colour theme, cards that lift on hover, styled admin dashboard with stat tiles and tables. |

## Where the data is kept

Users, routes and bookings are saved in the browser's **localStorage** (keys start with `easybook_`), so no database is needed. Both versions use the same keys, so on the same browser and address they share data. To start again with only the demo data: F12 → Application → Local Storage → delete the `easybook_` keys.

Because everything is in the browser, this is fine for a class project but is not real security: anyone can read localStorage, and passwords are stored as plain text. A real site would check logins on a server (for example PHP + MySQL).

## Folders

```
WebTech/
├── html-version/
│   ├── index.html, about.html, contact.html, login.html, register.html
│   ├── book.html, my-bookings.html, admin.html
│   ├── datetime.php        PHP page: current server date and time
│   ├── js/app.js           shared code: saved data, login, menu, form checks
│   ├── images/photo1.png
│   └── css/style.css
└── react-version/
    ├── src/
    │   ├── components/     Header, Footer, Field (input + error), RequireRole (protects pages)
    │   ├── pages/          Home, About, Contact, Login, Register, Book, MyBookings, AdminDashboard, ServerTime
    │   ├── data.js         saved data and form checks
    │   ├── AuthContext.jsx the logged-in user
    │   ├── App.jsx         page routes
    │   └── style.css
    ├── public/datetime.php PHP that sends the server time as JSON
    └── dist/               built app that Apache serves
```

## Running through Apache (XAMPP)

1. Start **Apache** in the XAMPP Control Panel.
2. `C:\xampp\htdocs\easybook` is a link to this `WebTech` folder, so Apache serves it directly.
3. Open one of the URLs above.

## Changing the React version

```
cd react-version
npm run dev      # live preview while editing (http://localhost:5173)
npm run build    # updates dist/ so Apache shows the changes
```

## HTTP status codes (F12 → Network → reload)

| Request | Status |
|---|---|
| Every page (`index.html`, `about.html`, …, `datetime.php`) | **200 OK** |
| `css/style.css` on a normal reload | **200 OK** or **304 Not Modified** (cached) |
| A page that does not exist | **404 Not Found** |
| React: changing pages | no new request (React changes the page in the browser) |
