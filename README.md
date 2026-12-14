# La Boca – Plant Nursery Online Store

A full-stack web store for a plant nursery: customers browse plants by category, fill a cart and place orders; the nursery staff manage products, categories, customers and orders from an admin panel.

Final web project, Software Engineering studies (2025). The interface is in Hebrew (RTL).

> **Two versions of the same system.** I first built La Boca as a Windows desktop app in C# and WPF (high-school Bagrut project, 2024): [la-boca-nursery-desktop](https://github.com/dvorazvieli/la-boca-nursery-desktop). Later, in my software engineering studies, I rebuilt it from scratch as this full-stack web store, with a REST API, MongoDB and JWT authentication.

![Store](screenshots/store.png)

## Features

**Customers**
- Sign in or register (passwords hashed with bcrypt, session via JWT)
- Browse the catalog and filter by category
- Cart with quantities, order form, and order confirmation

**Admin panel**
- Products: add, edit and delete, including image upload (multer), price and stock
- Categories: add, edit and delete
- Orders: list, view details, mark pending orders as shipped
- Customers list

**Server**
- REST API with Express: `/products`, `/categories`, `/orders`, `/users`, `/wishCards`, `/login`
- Input validation with Joi (users, categories, orders, wish cards)
- Auto-incrementing numeric codes for entities (custom middleware)
- Central error handling and 404 middleware

## Screens

| Login | Order form |
|---|---|
| ![Login](screenshots/login.png) | ![Order form](screenshots/order-form.png) |

| Admin – products | Admin – orders |
|---|---|
| ![Admin products](screenshots/admin-products.png) | ![Admin orders](screenshots/admin-orders.png) |

## Tech stack

| Layer | Technologies |
|---|---|
| Client | HTML, CSS, vanilla JavaScript (fetch API) |
| Server | Node.js, Express 5 (ES modules) |
| Database | MongoDB with Mongoose |
| Security | bcryptjs, JSON Web Tokens, Joi validation, CORS |
| Files | multer (product images) |

## Project structure

```
client/la boca/   store, login, orderForm, admin, product, category, orders, client pages
server/
  app.js          Express app and routes
  config/         database connection
  routers/        REST routes per entity
  controllers/    request handlers
  models/         Mongoose schemas
  middlewares/    auth, JWT, validation, auto-increment, errors, upload
  uploads/        product images
```

## Running locally

1. Install [Node.js](https://nodejs.org) and have a MongoDB database (local or MongoDB Atlas).
2. Server:
   ```bash
   cd server
   cp .env.example .env      # then set MONGO_URI and JWT_SECRET
   npm install
   npm run dev               # http://localhost:5000
   ```
3. Client: open `client/la boca/login/login.html` in the browser (or serve the folder with any static server, e.g. VS Code Live Server).

## Possible next steps

- Protect the admin API routes with role-based authorization on the server
- Move the API base URL to a single config file
- Deploy the server and the client

Developed with partial help from AI tools.
