// EasyBook - shared code for every page:
// saved data (routes, users, bookings), login, the menu and form checks.
// Everything is kept in the browser's localStorage, so no database is needed.

const KEYS = {
    routes: 'easybook_routes',
    users: 'easybook_users',
    bookings: 'easybook_bookings',
    session: 'easybook_session',
};

const DEFAULT_ROUTES = [
    { id: 'r1', from: 'Kigali', to: 'Huye', departures: '06:00, 13:00', price: 3000 },
    { id: 'r2', from: 'Kigali', to: 'Musanze', departures: '07:00, 15:00', price: 3500 },
    { id: 'r3', from: 'Kigali', to: 'Rubavu', departures: '06:30, 16:00', price: 4500 },
];

const DEFAULT_USERS = [
    { id: 'u-admin', name: 'EasyBook Admin', phone: '0788123456', email: 'admin@easybook.rw', password: 'admin123', role: 'admin' },
    { id: 'u-demo', name: 'Demo Passenger', phone: '0788000111', email: 'passenger@easybook.rw', password: 'pass123', role: 'passenger' },
];

/* ---------- Saving and loading ---------- */

function load(key, fallback) {
    try {
        const value = JSON.parse(localStorage.getItem(key));
        return value === null ? fallback : value;
    } catch (error) {
        return fallback;
    }
}

function save(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
}

function newId(prefix) {
    return prefix + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

// First visit: fill in the starting routes and the two demo accounts
if (load(KEYS.routes, null) === null) save(KEYS.routes, DEFAULT_ROUTES);
if (load(KEYS.users, null) === null) save(KEYS.users, DEFAULT_USERS);

function getRoutes() { return load(KEYS.routes, []); }
function getUsers() { return load(KEYS.users, []); }
function getBookings() { return load(KEYS.bookings, []); }

function addRoute(route) {
    const routes = getRoutes();
    routes.push({ id: newId('r'), ...route });
    save(KEYS.routes, routes);
}

function removeRoute(id) {
    save(KEYS.routes, getRoutes().filter((route) => route.id !== id));
}

function addUser(user) {
    const users = getUsers();
    const created = { id: newId('u'), role: 'passenger', ...user };
    users.push(created);
    save(KEYS.users, users);
    return created;
}

function addBooking(booking) {
    const bookings = getBookings();
    bookings.push({ id: newId('b'), createdAt: new Date().toISOString(), ...booking });
    save(KEYS.bookings, bookings);
}

function cancelBooking(id) {
    save(KEYS.bookings, getBookings().filter((booking) => booking.id !== id));
}

/* ---------- Login ---------- */

function currentUser() {
    const session = load(KEYS.session, null);
    if (!session) return null;
    return getUsers().find((user) => user.id === session.userId) || null;
}

// Returns an error message, or '' when the login worked
function login(email, password, role) {
    const user = getUsers().find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (!user || user.password !== password) return 'Wrong email or password.';
    if (user.role !== role) {
        return role === 'admin'
            ? 'This account is not an admin account. Choose "Passenger".'
            : 'This is an admin account. Choose "Admin".';
    }
    save(KEYS.session, { userId: user.id });
    return '';
}

function logout() {
    localStorage.removeItem(KEYS.session);
    window.location.href = 'index.html';
}

// Sends visitors who are not logged in with the right role to the login page
function requireRole(role) {
    const user = currentUser();
    if (!user || user.role !== role) {
        const here = window.location.pathname.split('/').pop() + window.location.search;
        window.location.replace('login.html?role=' + role + '&next=' + encodeURIComponent(here));
        return null;
    }
    return user;
}

/* ---------- Helpers for showing data ---------- */

function formatRWF(amount) {
    return Number(amount).toLocaleString('en-US') + ' RWF';
}

// Makes text safe to put inside innerHTML
function escapeHtml(text) {
    return String(text)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function splitDepartures(departures) {
    return departures.split(',').map((time) => time.trim()).filter(Boolean);
}

function todayString() {
    const now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
    return now.toISOString().slice(0, 10);
}

/* ---------- Menu (changes when someone is logged in) ---------- */

function renderNav() {
    const nav = document.querySelector('header nav');
    if (!nav) return;

    const page = window.location.pathname.split('/').pop() || 'index.html';
    const user = currentUser();

    let links = [['index.html', 'Home']];
    if (user && user.role === 'passenger') {
        links.push(['book.html', 'Book'], ['my-bookings.html', 'My Bookings']);
    }
    if (user && user.role === 'admin') {
        links.push(['admin.html', 'Dashboard']);
    }
    links.push(['about.html', 'About'], ['contact.html', 'Contact']);
    if (!user) {
        links.push(['login.html', 'Login'], ['register.html', 'Register']);
    }

    nav.innerHTML = links
        .map(([href, text]) => `<a href="${href}"${href === page ? ' class="active"' : ''}>${text}</a>`)
        .join('');

    if (user) {
        nav.insertAdjacentHTML('beforeend',
            `<span class="nav-user">Hi, ${escapeHtml(user.name.split(' ')[0])}</span><a href="#" id="logout">Logout</a>`);
        document.getElementById('logout').addEventListener('click', (event) => {
            event.preventDefault();
            logout();
        });
    }

    // Hamburger button for phones
    const header = nav.parentElement;
    if (!header.querySelector('.menu-toggle')) {
        const toggle = document.createElement('button');
        toggle.className = 'menu-toggle';
        toggle.type = 'button';
        toggle.setAttribute('aria-label', 'Open menu');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.innerHTML = '&#9776;';
        toggle.addEventListener('click', () => {
            const open = nav.classList.toggle('open');
            toggle.setAttribute('aria-expanded', String(open));
        });
        header.insertBefore(toggle, nav);
    }
}

document.addEventListener('DOMContentLoaded', renderNav);

/* ---------- Form validation ---------- */

const PATTERNS = {
    email: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,
    phone: /^07[2389]\d{7}$/,          // Rwandan mobile number, e.g. 0788123456
    name: /^[A-Za-z][A-Za-z' -]{2,}$/,
    times: /^([01]\d|2[0-3]):[0-5]\d(\s*,\s*([01]\d|2[0-3]):[0-5]\d)*$/,
};

function showError(input, message) {
    input.classList.add('invalid');
    input.setAttribute('aria-invalid', 'true');
    let error = input.parentElement.querySelector(`.error-msg[data-for="${input.id}"]`);
    if (!error) {
        error = document.createElement('small');
        error.className = 'error-msg';
        error.dataset.for = input.id;
        error.id = input.id + '-error';
        input.setAttribute('aria-describedby', error.id);
        input.insertAdjacentElement('afterend', error);
    }
    error.textContent = message;
}

function clearErrors(form) {
    form.querySelectorAll('.invalid').forEach((input) => {
        input.classList.remove('invalid');
        input.removeAttribute('aria-invalid');
    });
    form.querySelectorAll('.error-msg').forEach((error) => error.remove());
}

// rules: { fieldId: (value) => 'error message' or '' }
// Shows every error and returns true when the whole form is valid
function validateForm(form, rules) {
    clearErrors(form);
    let firstInvalid = null;
    Object.entries(rules).forEach(([id, check]) => {
        const input = form.querySelector('#' + id);
        const message = check(input.value.trim());
        if (message) {
            showError(input, message);
            if (!firstInvalid) firstInvalid = input;
        }
    });
    if (firstInvalid) firstInvalid.focus();
    return !firstInvalid;
}

function showAlert(container, type, message) {
    container.innerHTML = `<p class="alert alert-${type}" role="status">${escapeHtml(message)}</p>`;
}
