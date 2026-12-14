# Pizzaria

A responsive, full-stack custom pizza ordering and inventory app. The project includes a React/Vite customer experience, an Express API with MongoDB, customer accounts and email verification, password resets, Razorpay test-mode checkout, order status polling, and an administrator inventory and order dashboard.

## Get started

**Requirements:** Node.js 20 or newer and MongoDB. For stock deductions to be atomic, use a MongoDB replica set (MongoDB Atlas works; a local single-node replica set is also suitable).

1. Copy `server/.env.example` to `server/.env` and set a strong `JWT_SECRET` and your MongoDB connection string. The seeded administrator credentials are controlled by `ADMIN_EMAIL` and `ADMIN_PASSWORD`; change both before using the app beyond local development.
2. In the project folder run `npm install`, `npm install --prefix server`, and `npm install --prefix client`.
3. Run `npm run dev`. The web app is at `http://localhost:5173`, and the API is at `http://localhost:5000`.

The first API startup seeds the ingredient catalog and creates an administrator account if none exists. The default local development login is `admin@pizzaria.local` / `ChangeMe123!`.

## Configure email

Set `EMAIL_HOST`, `EMAIL_PORT`, `EMAIL_USER` and `EMAIL_PASSWORD` in `server/.env` to enable verification emails, password-reset emails, and scheduled low-stock notifications. Set `ADMIN_NOTIFICATION_EMAIL` to the notification recipient and `STOCK_ALERT_THRESHOLD` to the minimum acceptable stock. The scheduler checks daily at 09:00 using the server's local timezone. Without SMTP, signup and forgot-password responses expose a local demo link so the flows can be tried locally.

## Configure Razorpay test mode

Create Razorpay test keys and set `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` in `server/.env`. With both values present, the server creates a Razorpay order and verifies the checkout signature before confirming payment. Without keys, checkout shows a clearly labeled local demo confirmation that does not charge a payment method. Never expose the secret key in the client.

## Customer and administrator features

- Registration, email verification, JWT customer and separate administrator sign-in, and password reset.
- Four-step pizza builder: five bases, five sauces, four cheeses, and eight optional vegetable toppings.
- Order summary and payment; real-time order status refreshes every ten seconds.
- Admin order-management panel with status controls, inventory adjustments, low-stock indicators, and sales summary.
- Inventory stock is reserved from the catalog only after verified payment, with each chosen ingredient decremented once.
- Daily scheduled email alert for inventory items under the configurable threshold.

## Production notes

Set a restrictive `CLIENT_URL`, unique secrets, managed MongoDB, SMTP, and Razorpay live credentials only when moving out of test mode. Serve the Vite production build through a static host and the API over HTTPS. Add email-provider rate controls and operational monitoring before a public launch. The included favorite pizzas are presentation examples; placing an order uses the custom builder selections.
