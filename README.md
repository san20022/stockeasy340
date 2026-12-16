# StockEasy340 – Inventory Management System

## Project Description

StockEasy340 is a web-based inventory and product request management system designed to help small businesses manage inventory, organize products, and process customer requests.

The application provides role-based access for administrators, employees, and customers. It uses a PostgreSQL database and server-side rendering with EJS templates.

## Technologies Used

- Node.js
- Express.js
- PostgreSQL
- EJS
- JavaScript (ES Modules)
- HTML and CSS
- express-session
- bcryptjs
- Render

## User Roles and Capabilities

### Administrator
- Manage users and user roles.
- Create and delete product categories.
- Create, edit, and delete products.
- View and manage customer requests.
- Assign requests to employees.
- Update request statuses.
- Review request history.

### Employee
- View assigned and available requests.
- Update request statuses.
- Review request history.
- Access inventory information.

### Customer
- Register and log in.
- Browse available inventory.
- Submit product requests.
- View personal requests.
- View request history.
- Edit or delete requests while their status is submitted.

## Database Design

The application uses PostgreSQL with the following relational tables:

- users
- categories
- products
- requests
- request_items
- request_history

Relationships include:
- Products can belong to categories.
- Products can reference the user who created them.
- Requests belong to customers.
- Requests can be assigned to employees.
- Request items connect requests with products.
- Request history records status changes and actions.

### Entity Relationship Diagram (ERD)

Add the ERD exported from pgAdmin to the `docs` folder using the filename `erd.png`.

Once added, it will appear here:

![StockEasy Database ERD](docs/erd.png)

## Application Architecture

The application follows the Model-View-Controller (MVC) pattern.

- Models handle database queries and data operations.
- Views use EJS templates to render HTML pages.
- Controllers process requests and coordinate application logic.
- Routes define application endpoints.
- Middleware handles authentication and role authorization.

## Security

- Passwords are hashed using bcryptjs.
- User sessions are managed with express-session.
- Role-based authorization protects restricted routes.
- SQL queries use parameterized statements.
- EJS escaped output is used when displaying user-provided values.
- Environment variables are used for database and session configuration.

## Installation and Setup

1. Clone the repository:

   `git clone https://github.com/san20022/stockeasy340.git`

2. Navigate to the project directory:

   `cd stockeasy340`

3. Install dependencies:

   `npm install`

4. Create a `.env` file in the project root with the required configuration:

   - `DATABASE_URL`
   - `SESSION_SECRET`
   - `DB_SSL`

5. Initialize the database:

   `npm run db:init`

6. Start the development server:

   `npm run dev`

7. Open:

   `http://localhost:3000`

Never commit your `.env` file or expose database credentials.

## Test Accounts

Use the following account information for project evaluation. Replace the email placeholders with the actual test account emails.

| Role | Email |
|---|---|
| Administrator | ADD_ADMIN_EMAIL |
| Employee | ADD_EMPLOYEE_EMAIL |
| Customer | ADD_CUSTOMER_EMAIL |

The test password configured for all evaluation accounts is `P@$$w0rd!`.

## Deployment

The application is configured for deployment on Render.

Production configuration requires:
- A PostgreSQL database.
- The `DATABASE_URL` environment variable.
- The `SESSION_SECRET` environment variable.
- The appropriate database SSL configuration.

## Known Limitations

- Customers can edit request notes only while a request is in the submitted status.
- Requests that are in progress or completed cannot be edited or deleted by customers.
- The customer request editing functionality does not currently support changing requested products or quantities.
- The ERD image and actual test account emails must be added before final submission.

## Repository

GitHub: https://github.com/san20022/stockeasy340
