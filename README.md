
# StockEasy340 – Inventory Management System

## Project Overview

StockEasy340 is a web-based inventory and product request management application designed to help small businesses organize inventory, manage products, and process customer requests.

The application provides a centralized platform where administrators, employees, and customers can access features according to their assigned roles.

The system uses Node.js, Express, PostgreSQL, and EJS, following the Model-View-Controller (MVC) architectural pattern.

## Live Application

- **Live Application:** https://stockeasy340.onrender.com
- **GitHub Repository:** https://github.com/san20022/stockeasy340

## Technologies

- Node.js
- Express.js
- PostgreSQL
- EJS
- JavaScript ES Modules
- HTML5
- CSS3
- express-session
- connect-pg-simple
- bcryptjs
- Render

## Features

### Authentication and Security

- User registration and login.
- Secure password hashing with bcrypt.
- PostgreSQL-backed session storage.
- Role-based access control.
- Protected application routes.
- Environment-based configuration.

### Administrator

- View and manage registered users.
- Change user roles.
- Create and delete product categories.
- Create, edit, and delete products.
- View and manage customer requests.
- Assign requests to employees.
- Update request statuses.
- Review request history.

### Employee

- Access inventory information.
- View and manage customer requests.
- Update request statuses.
- Review request history.

### Customer

- Register and log in.
- Browse available products.
- Submit product requests.
- View personal requests.
- Track request status.
- Review request history.

## Database Design

StockEasy uses PostgreSQL as its relational database.

The database includes six primary tables:

| Table | Purpose |
|---|---|
| users | Stores user accounts and roles. |
| categories | Stores inventory categories. |
| products | Stores product and inventory information. |
| requests | Stores customer requests and their statuses. |
| request_items | Connects requests with requested products. |
| request_history | Records request status changes. |

### Entity Relationships

- A category can contain multiple products.
- A user can create multiple products.
- A customer can submit multiple requests.
- An employee can be assigned multiple requests.
- A request can contain multiple request items.
- Each request item references a product.
- A request can have multiple history records.

### Entity Relationship Diagram

The database structure and relationships are defined in:

`database/schema.sql`

This SQL schema documents the tables, foreign keys, constraints, and indexes.

## Application Architecture

The application follows the Model-View-Controller (MVC) architecture.

- **Models:** Handle PostgreSQL queries and database operations.
- **Views:** Render application pages using EJS.
- **Controllers:** Process requests and coordinate application logic.
- **Routes:** Define application endpoints.
- **Middleware:** Protect routes and enforce role permissions.

## Project Structure

```text
stockeasy340/
├── config/
│   └── database.js
├── controllers/
│   ├── adminController.js
│   ├── authController.js
│   ├── categoryController.js
│   ├── dashboardController.js
│   ├── productController.js
│   └── requestController.js
├── database/
│   └── schema.sql
├── middleware/
│   ├── auth.js
│   └── errorHandler.js
├── models/
│   ├── categoryModel.js
│   ├── productModel.js
│   ├── requestModel.js
│   └── userModel.js
├── public/
│   └── css/
│       └── styles.css
├── routes/
│   ├── adminRoutes.js
│   ├── authRoutes.js
│   ├── dashboardRoutes.js
│   ├── productRoutes.js
│   └── requestRoutes.js
├── views/
│   ├── admin/
│   ├── auth/
│   ├── products/
│   ├── requests/
│   └── dashboard.ejs
├── scripts/
├── .env
├── .gitignore
├── package.json
├── package-lock.json
├── README.md
└── server.js
```

## Installation and Setup

### Requirements

- Node.js
- npm
- PostgreSQL database
- Git

### 1. Clone the repository

```bash
git clone https://github.com/san20022/stockeasy340.git
```

### 2. Enter the project directory

```bash
cd stockeasy340
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Create a `.env` file in the project root.

Configure the following variables using your own database credentials:

```env
PORT=3000
NODE_ENV=development
DATABASE_URL=your_postgresql_connection_string
SESSION_SECRET=your_secure_session_secret
DB_SSL=false
```

Use the appropriate SSL configuration for your PostgreSQL provider.

Never commit your `.env` file or expose database credentials.

### 5. Initialize the database

```bash
npm run db:init
```

### 6. Start the development server

```bash
npm run dev
```

### 7. Open the application

Visit:

http://localhost:3000

## Available Scripts

| Command | Description |
|---|---|
| `npm install` | Installs project dependencies. |
| `npm run dev` | Starts the development server with Nodemon. |
| `npm start` | Starts the production server. |
| `npm run db:init` | Initializes the database schema. |

## Deployment

The application is deployed using Render.

Production deployment requires:

- A Render web service.
- A PostgreSQL database.
- A valid `DATABASE_URL`.
- A secure `SESSION_SECRET`.
- The appropriate database SSL configuration.
- `NODE_ENV=production`.

## Security Considerations

- Passwords are hashed using bcrypt.
- Sessions are stored in PostgreSQL.
- Restricted routes use authentication and role middleware.
- Database operations use parameterized SQL queries.
- EJS escapes displayed user-provided values.
- Environment variables protect sensitive configuration.

## Repository

GitHub: https://github.com/san20022/stockeasy340
