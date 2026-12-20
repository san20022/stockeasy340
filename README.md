# StockEasy340 – Inventory Management System

## Project Overview

StockEasy340 is a web-based inventory and product request management application designed to help small businesses organize inventory, manage products, and process customer requests.

The application provides a centralized platform where administrators, employees, and customers can access features according to their assigned roles.

The system is built using Node.js, Express.js, PostgreSQL, and EJS, following the Model-View-Controller (MVC) architectural pattern.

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

## Application Features

### Authentication and Security

- User registration and login.
- Secure password hashing using bcrypt.
- PostgreSQL-backed session storage.
- Role-based access control.
- Protected application routes.
- Environment-based configuration.
- HTTP-only session cookies.
- Secure session cookie configuration in production.
- User role verification on protected requests.

### Administrator

- View and manage registered users.
- Change user roles.
- Create, edit, and delete product categories.
- Create, edit, and delete products.
- View and manage customer requests.
- Review requested products, quantities, and unit prices.
- Assign requests to employees.
- Update request statuses.
- Review request activity history.

### Employee

- Access inventory information.
- View and manage customer requests.
- Update request statuses.
- Review request activity history.

### Customer

- Register and log in.
- Browse available products.
- Submit product requests.
- View personal requests.
- Edit submitted requests.
- Cancel submitted requests.
- Delete eligible requests.
- Track request status.
- Review request activity history.

Customers can edit or cancel requests while they remain in the submitted status. Customers can delete eligible requests that are submitted or cancelled. Requests that are in progress or completed cannot be edited or cancelled through the customer interface.

## Demo Accounts

The following accounts are provided for testing the application's role-based functionality.

**These are demonstration credentials created exclusively for this project. They are not personal account credentials.**

| User | Email | Role | Password |
|---|---|---|---|
| Luis | sanrojas@gmail.com | Customer | 12081208 |
| Luis Rojas | luisrojas@gmail.com | Employee | 12081208 |
| Luis Sanchez | san20022@byui.edu | Customer | 12081208 |
| Luis | sanchezwor@gmail.com | Administrator | P@$$w0rd! |

Use these accounts to test the different permissions and features available to each role.

## Database Design

StockEasy340 uses PostgreSQL as its relational database management system.

The application database includes six primary tables:

| Table | Purpose |
|---|---|
| users | Stores user accounts and application roles. |
| categories | Stores inventory categories. |
| products | Stores product and inventory information. |
| requests | Stores customer requests and their statuses. |
| request_items | Connects requests with requested products, quantities, and unit prices. |
| request_history | Records request activity and status changes. |

The PostgreSQL session store also uses a `session` table managed automatically by `connect-pg-simple`.

### Entity Relationships

- A category can contain multiple products.
- A user can create multiple products.
- A customer can submit multiple requests.
- An employee can be assigned multiple requests.
- A request can contain multiple request items.
- Each request item references a product.
- A request can have multiple history records.
- A user can be associated with multiple request history records as the person who made a change.

### Entity Relationship Diagram

The following diagram illustrates the six primary database tables, their primary keys, foreign keys, and relationships.

![StockEasy340 Entity Relationship Diagram](public/images/stockeasy340-erd.png)

The database structure, constraints, foreign keys, and indexes are defined in:

`database/schema.sql`

## Application Architecture

The application follows the Model-View-Controller (MVC) architectural pattern.

- **Models:** Handle PostgreSQL queries and database operations.
- **Views:** Render application pages using EJS templates.
- **Controllers:** Process requests and coordinate application logic.
- **Routes:** Define application endpoints.
- **Middleware:** Handle authentication, access control, and request processing.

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
│   ├── css/
│   └── images/
│       └── stockeasy340-erd.png
├── routes/
│   ├── adminRoutes.js
│   ├── authRoutes.js
│   ├── dashboardRoutes.js
│   ├── productRoutes.js
│   └── requestRoutes.js
├── scripts/
│   ├── createEmployee.js
│   ├── initDatabase.js
│   └── promoteAdmin.js
├── views/
│   ├── admin/
│   ├── auth/
│   ├── errors/
│   ├── partials/
│   ├── products/
│   ├── requests/
│   └── dashboard.ejs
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

### 1. Clone the Repository

```bash
git clone https://github.com/san20022/stockeasy340.git
```

### 2. Enter the Project Directory

```bash
cd stockeasy340
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env` file in the project root directory.

Configure the following variables using your own PostgreSQL connection details:

```env
PORT=3000
NODE_ENV=development
DATABASE_URL=your_postgresql_connection_string
SESSION_SECRET=your_secure_session_secret
DB_SSL=false
```

Use the appropriate SSL configuration for your PostgreSQL provider.

Never commit the `.env` file or expose database credentials.

### 5. Initialize the Database

Run:

```bash
npm run db:init
```

This command executes `database/schema.sql` and creates the primary application tables.

The PostgreSQL session table is created automatically by `connect-pg-simple` when the application starts if it does not already exist.

### 6. Start the Development Server

```bash
npm run dev
```

### 7. Open the Application

Visit:

http://localhost:3000

## Available Scripts

| Command | Description |
|---|---|
| `npm install` | Installs project dependencies. |
| `npm run dev` | Starts the development server with Nodemon. |
| `npm start` | Starts the production server. |
| `npm run db:init` | Initializes the primary database schema. |

## Deployment

The application is deployed using Render.

Production deployment requires:

- A Render web service.
- A PostgreSQL database.
- A valid `DATABASE_URL`.
- A secure `SESSION_SECRET`.
- The appropriate database SSL configuration.
- `NODE_ENV=production`.

The application uses PostgreSQL for application data and session storage.

## Security Considerations

- Passwords are hashed using bcrypt.
- Sessions are stored in PostgreSQL.
- Session cookies use HTTP-only protection and secure settings in production.
- Authentication and role-based middleware protect restricted routes.
- Database operations use parameterized SQL queries.
- EJS escapes displayed user-provided values.
- Environment variables protect sensitive configuration.
- Application logs avoid displaying user email addresses and session identifiers.
- User roles are refreshed from the database when accessing protected routes.

## Known Limitations

- Demo account credentials are intended exclusively for project evaluation and testing.
- Customer requests that are already in progress or completed cannot be edited, cancelled, or deleted through the customer interface.
- Deleting an eligible request permanently removes its associated request items and history records. Cancelling a request instead preserves its activity history.

## Repository

**GitHub:** https://github.com/san20022/stockeasy340

**Live Application:** https://stockeasy340.onrender.com