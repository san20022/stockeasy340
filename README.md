# StockEasy – Inventory Management System

StockEasy is a web-based inventory management application designed to help small businesses organize products, monitor inventory levels, and manage product requests. The application provides separate access levels for customers, employees, and administrators.

## Live Application

- **Live Website:** https://stockeasy340.onrender.com
- **GitHub Repository:** https://github.com/san20022/stockeasy340

## Project Overview

StockEasy allows users to manage inventory and coordinate product requests through a centralized web application.

The system includes:

- User registration and authentication.
- Role-based access control.
- Product and category management.
- Inventory tracking.
- Product request creation and management.
- Request status updates and history.
- Dashboard statistics and recent activity.
- Search, filtering, and pagination.
- Server-side validation and error handling.

## Technologies Used

- **Backend:** Node.js and Express
- **Frontend:** EJS, HTML, CSS, and JavaScript
- **Database:** PostgreSQL
- **Authentication:** Express Session
- **Session Storage:** PostgreSQL using connect-pg-simple
- **Security:** Helmet and express-rate-limit
- **Deployment:** Render
- **Package Manager:** pnpm

## User Roles and Access Permissions

StockEasy uses three different user roles. Each role has specific permissions enforced by the application.

### Customer

Customers can:

- Register and log in to the application.
- View available products and inventory information.
- Create product requests.
- View their own requests and request details.
- Edit requests while they are still submitted.
- Cancel or delete eligible requests.
- Review request status and history.

### Employee

Employees can:

- Access the inventory.
- Add new products.
- Edit existing products.
- Delete products when they are not restricted by existing requests.
- View and manage product requests.
- Update request statuses.
- Add messages and review request history.

Employees do not have access to administrative user management or request assignment functions reserved for administrators.

### Administrator

Administrators have access to all administrative functions, including:

- Manage products and inventory.
- Create, edit, and delete categories.
- View and manage all product requests.
- Assign requests to employees.
- Manage user accounts.
- Change user roles.
- Access dashboard statistics and activity information.

## Database Design

StockEasy uses PostgreSQL to store application data.

The database is organized into related tables to manage users, products, categories, requests, request items, and request history.

### Entity Relationship Diagram (ERD)

The following diagram represents the database structure and relationships.

![StockEasy Entity Relationship Diagram](public/images/stockeasy340-erd.png)

The database schema is available in:

`database/schema.sql`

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
│   ├── homeController.js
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
│   │   └── styles.css
│   └── images/
│       └── stockeasy340-erd.png
├── routes/
│   ├── adminRoutes.js
│   ├── authRoutes.js
│   ├── dashboardRoutes.js
│   ├── homeRoutes.js
│   ├── productRoutes.js
│   └── requestRoutes.js
├── scripts/
│   ├── createEmployee.js
│   ├── initDatabase.js
│   └── promoteAdmin.js
├── views/
│   ├── admin/
│   │   ├── categories.ejs
│   │   └── users.ejs
│   ├── auth/
│   │   ├── login.ejs
│   │   └── register.ejs
│   ├── errors/
│   │   ├── 404.ejs
│   │   └── 500.ejs
│   ├── partials/
│   │   └── header.ejs
│   ├── products/
│   │   ├── detail.ejs
│   │   ├── form.ejs
│   │   └── index.ejs
│   ├── requests/
│   │   ├── admin.ejs
│   │   ├── edit.ejs
│   │   ├── history.ejs
│   │   ├── index.ejs
│   │   └── new.ejs
│   ├── dashboard.ejs
│   └── home.ejs
├── .gitignore
├── package.json
├── pnpm-lock.yaml
├── package-lock.json
├── README.md
└── server.js
```

## Installation and Setup

### Requirements

- Node.js
- pnpm
- PostgreSQL database

### 1. Clone the repository

```bash
git clone https://github.com/san20022/stockeasy340.git
cd stockeasy340
```

### 2. Install dependencies

```bash
pnpm install
```

### 3. Configure environment variables

Create a `.env` file in the project root.

```env
PORT=3000
NODE_ENV=development
DATABASE_URL=your_postgresql_connection_string
SESSION_SECRET=your_secure_session_secret
```

Use your own PostgreSQL connection string and a secure session secret. Do not commit the `.env` file.

### 4. Initialize the database

Run the database initialization script:

```bash
pnpm run init-db
```

### 5. Start the development server

```bash
pnpm dev
```

The application should be available at:

`http://localhost:3000`

## Test Accounts

The following accounts are designated for testing the different user roles in the application.

| Role | Email |
|---|---|
| Customer | [Insert customer test email] |
| Employee | [Insert employee test email] |
| Administrator | [Insert administrator test email] |

These are demonstration accounts created for application testing. Their credentials are not intended to represent real personal accounts. Passwords are intentionally not published in this repository.

## Security and Validation

StockEasy includes several security and validation measures:

- Password-based authentication.
- Role-based authorization enforced on the server.
- Session management using PostgreSQL.
- Secure session cookie configuration.
- Helmet security headers.
- Rate limiting for login attempts.
- Parameterized SQL queries.
- Server-side validation of submitted information.
- Centralized error handling.
- Protection against unauthorized access to user requests and administrative functions.

## Known Limitations and Future Improvements

StockEasy includes the main inventory and request management workflows. However, there are opportunities to improve the application in future versions:

- Add automated unit and integration tests.
- Improve reporting with downloadable inventory and request reports.
- Add email notifications for request status changes.
- Improve dashboard analytics with additional business metrics.
- Expand automated accessibility testing across all pages and user roles.
- Improve the user experience for handling validation and inventory-related errors.

## AI Use Disclosure

ChatGPT was used primarily as a tutoring resource and as a tool to explore, visualize, and understand possible solutions throughout the development of StockEasy.

It helped me understand programming concepts, discuss different approaches, interpret errors, and explore potential solutions when I encountered development challenges.

The project was primarily my own work. I made the development decisions, worked through the implementation, wrote and modified the application code, and integrated the solutions into the project. AI suggestions were used as guidance and learning support rather than as a replacement for my own development work.

I reviewed the suggestions, evaluated how they applied to my project, and tested the implemented functionality locally and on the deployed application. I am responsible for the final code, implementation, and project results.