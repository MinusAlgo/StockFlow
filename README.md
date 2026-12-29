# StockFlow

A full-stack inventory and sales management application built with Laravel, React and MySQL.

StockFlow helps businesses manage products, organize inventory, process sales and monitor business performance through a centralized dashboard.

## Features

### Dashboard
- Inventory statistics
- Daily and monthly revenue
- Sales analytics
- Seven-day revenue chart
- Top-selling products
- Recent transactions
- Low-stock alerts

### Product Management
- Create, read, update and delete products
- Product search
- Category filtering
- Stock status filtering
- Pagination
- SKU validation

### Category Management
- Category CRUD operations
- Product count per category
- Category search
- Category deletion protection

### Sales Management
- Point of Sale (POS)
- Shopping cart
- Automatic stock deduction
- Discount calculation
- Payment method recording
- Sales history
- Printable invoices

### Authentication and Authorization
- Session-based authentication
- Login and logout
- Role-based access control
- Admin and staff permissions
- Account activation and deactivation
- Profile management
- Password management

## Technology Stack

| Technology | Purpose |
|---|---|
| Laravel | Backend framework |
| PHP | Backend programming language |
| React | Frontend library |
| JavaScript | Frontend programming language |
| MySQL | Relational database |
| Tailwind CSS | User interface styling |
| Axios | HTTP requests |
| React Router | Client-side routing |
| Recharts | Data visualization |
| Lucide React | Icons |
| Vite | Frontend build tool |
| Git | Version control |

## Project Structure

```text
StockFlow/
├── backend/
│   ├── app/
│   ├── database/
│   ├── routes/
│   └── config/
├── frontend/
│   └── src/
│       ├── components/
│       ├── context/
│       ├── pages/
│       └── services/
└── README.md
```

## Database Tables

| Table | Description |
|---|---|
| users | User accounts and permissions |
| products | Product and inventory information |
| categories | Product categories |
| sales | Sales transactions |
| sale_items | Individual sale items |

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/login | Login |
| POST | /api/logout | Logout |
| GET | /api/user | Current user |
| GET | /api/dashboard | Dashboard statistics |
| GET | /api/analytics | Sales analytics |
| GET | /api/products | Product list |
| POST | /api/products | Create product |
| PATCH | /api/products/{id} | Update product |
| DELETE | /api/products/{id} | Delete product |
| GET | /api/categories | Category list |
| POST | /api/categories | Create category |
| PATCH | /api/categories/{id} | Update category |
| DELETE | /api/categories/{id} | Delete category |
| GET | /api/sales | Sales history |
| POST | /api/sales | Create sale |
| GET | /api/sales/{id} | Sale details |
| GET | /api/users | User accounts |
| POST | /api/users | Create account |
| PATCH | /api/users/{id} | Update account |

## Installation

### Requirements

- PHP compatible with backend/composer.json
- Composer
- Node.js
- npm
- MySQL

### Backend Setup

```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
```

Create a MySQL database named `stockflow`.

Configure your database credentials in the `.env` file.

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=stockflow
DB_USERNAME=your_username
DB_PASSWORD=your_password
```

Run migrations.

```bash
php artisan migrate
```

Create an initial administrator using Laravel Tinker
with a unique email and a securely hashed password.
Set the account role to `admin`.

Start the backend server.

```bash
php artisan serve
```

### Frontend Setup

Open a new terminal from the project root.

```bash
cd frontend
npm ci
npm run dev
```

### Local Development

- Frontend: http://localhost:5173
- Backend: http://127.0.0.1:8000

### Frontend Quality Checks

```bash
npm run lint
npm run build
```

## User Roles

| Feature | Admin | Staff |
|---|---|---|
| View Dashboard | Yes | Yes |
| View Products | Yes | Yes |
| Manage Products | Yes | No |
| Manage Categories | Yes | No |
| Process Sales | Yes | Yes |
| View Sales History | Yes | Yes |
| Manage Users | Yes | No |
| Update Own Profile | Yes | Yes |

## Development Notes

This project was developed as a full-stack portfolio project
to demonstrate practical experience with REST APIs,
relational databases, authentication, authorization,
inventory management and React-based user interfaces.

Payment methods are recorded for demonstration purposes.
External payment gateways are not integrated.

## Author

Naing Lin Aung

Full-Stack Developer | Laravel & React