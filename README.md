# StockEasy340 – Inventory and Request Management System

**Live Application:** https://stockeasy340.onrender.com  
**GitHub Repository:** https://github.com/san20022/stockeasy340

## Project Overview

StockEasy340 is an inventory and request management application designed to help small businesses manage products, monitor inventory, and process customer requests.

The application provides role-based access for customers, employees, and administrators. Each role has different permissions and access to specific features.

The system follows the Model-View-Controller (MVC) architecture and uses a PostgreSQL database to store users, products, categories, requests, and related information.

## Technologies Used

- Node.js
- Express.js
- PostgreSQL
- EJS
- JavaScript
- HTML5
- CSS3
- Helmet
- express-rate-limit
- express-session
- connect-pg-simple
- Render (deployment)
- GitHub (version control)

## User Roles and Access Permissions

### Customer

Customers can:
- Register and log in.
- Browse available products.
- Search and filter products.
- View product details.
- Create requests containing multiple products.
- View their own requests and request history.
- Edit or cancel eligible requests.
- Delete requests when permitted by their status.
- View request status and related information.

### Employee

Employees can:
- Log in to the application.
- View assigned customer requests.
- Review request details and requested products.
- Update request statuses.
- Add messages to requests.
- View inventory and product information.
- Add, edit, and delete products.
- Manage inventory-related information.

Employees cannot access administrator-only user management or assign requests to other employees.

### Administrator

Administrators have access to all management features, including:
- Manage users and update user roles.
- Add, edit, and delete products.
- Add, edit, and manage categories.
- View and manage customer requests.
- Assign requests to employees.
- Monitor dashboard statistics and inventory activity.
- Access administrative functionality.

## Demo Test Accounts

The following accounts are provided exclusively for testing and demonstrating the application.

| Role | Email | Password |
|---|---|---|
| Customer | sanrojas@gmail.com | 12081208 |
| Customer | san20022@byui.edu | 12081208 |
| Employee | luisrojas@gmail.com | 12081208 |
| Administrator | sanchezwor@gmail.com | P@$$w0rd! |

**Important:** These are demonstration credentials created for the StockEasy340 project. The passwords are for testing purposes only and are not intended to represent or provide access to personal accounts.

## Database Design

The application uses PostgreSQL and includes the following main tables:

- `users`
- `categories`
- `products`
- `requests`
- `request_items`
- `request_status_history`
- `session`

The database relationships support multiple products within a single request, inventory tracking, user roles, and request status history.

### Entity Relationship Diagram (ERD)

![StockEasy340 Entity Relationship Diagram](public/images/stockeasy340-erd.png)

## Project Structure

The project follows an MVC structure to separate routes, controllers, models, views, and middleware.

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
├── package-lock.json
├── pnpm-lock.yaml
├── README.md
└── server.js
```

## Installation and Local Setup

### Requirements

- Node.js
- npm
- PostgreSQL

### 1. Clone the repository

```bash
git clone https://github.com/san20022/stockeasy340.git
cd stockeasy340
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the root directory and configure the required database and application settings.

Example:

```env
NODE_ENV=development
PORT=3000
DATABASE_URL=your_postgresql_connection_string
SESSION_SECRET=your_session_secret
```

Do not commit the `.env` file or expose database credentials.

### 4. Initialize the database

Use the database initialization script configured in the project:

```bash
npm run db:init
```

### 5. Start the application

```bash
npm run dev
```

Open the application in your browser:

```text
http://localhost:3000
```

## Security and Validation

The application includes several security and validation measures:

- Password hashing for user authentication.
- Role-based access control.
- Protected routes for authenticated users.
- Server-side validation of user input.
- Parameterized SQL queries.
- Session management using PostgreSQL.
- Helmet security headers.
- Login rate limiting to reduce repeated login attempts.
- Environment variables for sensitive configuration.
- Centralized error handling.
- Validation of request quantities and available inventory.

## Main Features

### Public Homepage
- Public landing page explaining the application.
- Navigation to login and registration.
- Product and category information.

### Inventory Management
- Product creation, editing, and deletion.
- Product detail pages.
- Search and filtering.
- Category filtering and sorting.
- Inventory quantity tracking.

### Request Management
- Multiple products in one request.
- Product quantities and request notes.
- Request editing and status management.
- Request history.
- Employee assignment.
- Request messages and status tracking.
- Pagination and status filters.

### Dashboard
- Inventory statistics.
- Low-stock product information.
- Recent requests.
- Employee assignment activity.
- Role-specific dashboard information.

## Known Limitations and Future Improvements

The project provides the main inventory and request management workflows. Potential future improvements include:

- Adding automated email notifications when request statuses change.
- Adding more advanced inventory and sales reports.
- Implementing automated integration tests for all role permissions and workflows.
- Improving dashboard reporting and data visualization.
- Adding additional inventory alerts and reporting options.

## Deployment

The application is deployed using Render and connected to the GitHub repository.

**Live URL:** https://stockeasy340.onrender.com

The application uses PostgreSQL for persistent data storage and environment variables for production configuration.

## AI Use Disclosure

ChatGPT was used primarily as a tutoring resource and as a tool to explore, visualize, and understand possible solutions throughout the development of StockEasy340.

It helped me understand programming concepts, discuss different approaches, interpret errors, and explore potential solutions when I encountered development challenges.

The project was primarily my own work. I made the development decisions, worked through the implementation, wrote and modified the application code, and integrated the solutions into the project. AI suggestions were used as guidance and learning support rather than as a replacement for my own development work.

I reviewed the suggestions, evaluated how they applied to my project, and tested the implemented functionality locally and on the deployed application. I am responsible for the final code, implementation, and project results.