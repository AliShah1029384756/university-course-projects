# Furni — ECommerce Website

![Course](https://img.shields.io/badge/Course-Web%20Development-0ea5e9)
![Stack](https://img.shields.io/badge/Stack-Node.js%20%7C%20Express%20%7C%20MongoDB-16a34a)

A multi-page furniture storefront coursework project. The frontend contains Home, Shop, About, Services, Blog, Contact, Cart, Checkout and account-recovery pages. The Node.js/Express backend provides MongoDB-backed account registration, sign-in, profile and password-recovery endpoints.

## Technology
- Frontend: HTML, CSS, Bootstrap, vanilla JavaScript
- Backend: Node.js, Express 5
- Database: MongoDB with Mongoose
- Authentication: bcrypt password hashes and signed JWTs
- Email: Nodemailer
- Security middleware: Helmet, CORS allow-list and rate limiting

## Setup

1. Install a current Node.js LTS release and MongoDB.
2. In this folder, run `npm install`.
3. Copy `.env.example` to `.env`.
4. Set `MONGODB_URI` to your MongoDB connection string.
5. Generate a unique random `JWT_SECRET` with at least 32 characters. Do not use the example placeholder.
6. Set `FRONTEND_ORIGIN` to the exact origin serving the frontend (for example `http://localhost:3000`).
7. For password-reset emails, configure `EMAIL_USER`, `EMAIL_PASS`, `EMAIL_FROM` and `FRONTEND_URL`. Use an email-provider app password where required.

Start the API:

```bash
npm start
```

The API listens on port 3001 by default. Verify it at `GET /api/health`.

Run the source syntax check:

```bash
npm test
```

## Implemented backend routes
- `POST /api/signup` — validates required fields and matching passwords, hashes passwords, handles duplicate email and returns a success response.
- `POST /api/signin` — checks the password hash and returns a short-lived JWT.
- `POST /api/forgot-password` — creates a random, hashed, one-hour reset token and emails a configured frontend reset link.
- `POST /api/reset-password` — validates and consumes the one-time token, then updates the stored password hash.
- `GET /api/profile` — protected by Bearer JWT authentication.
- `GET /api/health` — API health response.

## Storefront and cart behaviour
- The Shop page uses the browser's localStorage for its cart.
- The Cart page now reads the same cart structure, supports quantity changes and item removal.
- Checkout validates delivery details, stores a local order preview and clears the cart.
- The Thank You page displays the latest local order confirmation.
- Cart and order previews are browser-local only. They are not stored in MongoDB and do not create real shipments or payments.

## Source repairs made during review
- Corrected the Linux case-sensitive npm entry point: `Server.js` is now the configured start file.
- Repaired signup's missing success response and required-field validation.
- Added duplicate-account handling and password length checks.
- Removed the insecure fallback JWT secret; the server now refuses to start without a configured secret and MongoDB URI.
- Stored password-reset token hashes and expiry in MongoDB, and made reset actually update the user's password.
- Restricted CORS to configured frontend origins and tightened auth rate limits.
- Fixed the homepage storage listener's reassignment of a constant.
- Replaced the Cart page's placeholder `USER_ID` and nonexistent API calls with the cart data already written by the Shop page.
- Connected checkout totals and local order confirmation to the same cart.

## Remaining limitations
- The catalogue is static HTML; there is no product/inventory database or server-side cart/order API.
- Checkout is a local demonstration workflow. Payment provider integration, order persistence, shipping and order tracking are not implemented.
- Password recovery requires working SMTP/email credentials and a correct `FRONTEND_URL`.
- The API has not been tested against a live MongoDB instance or real SMTP account in this environment. Run integration tests before relying on it.
- JWTs are stored by the existing frontend in localStorage; production deployment should consider secure, HttpOnly cookie-based sessions and a full CSRF/XSS review.
- This is academic coursework, not a production-ready commerce platform.

## Interactive portfolio preview
- [Open Furni browser demo](https://alishah1029384756.github.io/AliShah1029384756/demos/university-ecommerce-website/)
- [Portfolio case study](https://alishah1029384756.github.io/AliShah1029384756/projects/university-ecommerce-website.html)

The portfolio preview is an independent client-side adaptation using fictional sample data. It does not connect to the MongoDB backend, send emails, authenticate real accounts, or process payments.
