# MedX - Medical Catalog System

A complete, production-ready **Medical Catalog System** designed for high-fidelity clinical data lookup, compound ingredient mapping, and database management. This application is structured with a separate React.js frontend, an Express.js backend, and a MySQL database driven by the Prisma ORM.

---

## 🚀 Key Features

1. **Secure JWT-Based Authentication**:
   - Centralized authentication gateway utilizing signed JSON Web Tokens (JWT) with 24-hour expiration.
   - Dedicated interactive login interface with live validation state indicators.

2. **Role-Based Access Control (RBAC)**:
   - **`USER` role**: Can explore the catalog in a responsive grid, execute multi-parameter search/filters, and inspect detailed medicine profiles.
   - **`ADMIN` role**: Has full data visibility plus complete CRUD privileges (creating new medicines, editing existing entries, deleting records, and managing dynamic ingredients mapping).

3. **Complex Many-to-Many Relationships**:
   - Establish structured connections between `Medicine` and `Ingredient` entities via an explicit `MedicineIngredient` join table.
   - The admin panel features an elegant chip-tag insert and delete system, letting you link multiple ingredients on submission seamlessly.

4. **Real-time Query Filtering**:
   - Intelligent debounced search filtering by medicine name, therapeutic usages, or compound ingredients.

---

## 🛠️ Tech Stack & Structure

- **Frontend**: React.js (Hooks, Context API), React Router v6, Axios, Vanilla HTML5 & CSS3.
- **Backend**: Node.js, Express.js, JSON Web Tokens (JWT), Bcrypt.js (secure hashing).
- **Database & ORM**: MySQL, Prisma ORM (Client v5).

---

## 📂 Project Architecture

```text
medx/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma      # Prisma schema (User, Medicine, Ingredient, Jointable)
│   │   └── seed.js            # Database seeding script (Admin, User, Base medicines)
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js          # PrismaClient instance exports
│   │   ├── controllers/
│   │   │   ├── authController.js
│   │   │   └── medicineController.js
│   │   ├── middleware/
│   │   │   └── auth.js        # JWT verify & Administrator authorization guards
│   │   ├── routes/
│   │   │   ├── authRoutes.js
│   │   │   └── medicineRoutes.js
│   │   └── server.js          # Express app configurations & mountings
│   ├── .env                   # Database URL and secret keys
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx     # Navigation and role status badges
│   │   │   └── ProtectedRoute.jsx # Route guarding checks
│   │   ├── context/
│   │   │   └── AuthContext.jsx # Auth state & localStorage sync hook
│   │   ├── pages/
│   │   │   ├── Login.jsx
│   │   │   ├── Catalog.jsx
│   │   │   └── AdminDashboard.jsx
│   │   ├── services/
│   │   │   └── api.js         # Axios client and interceptors
│   │   ├── styles/
│   │   │   ├── global.css     # Premium design system token properties
│   │   │   ├── login.css
│   │   │   ├── catalog.css
│   │   │   └── admin.css
│   │   ├── App.jsx            # Routing mappings
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
└── package.json               # Root scripts configuration
```

---

## ⚙️ Initial Startup & Configuration

Follow these steps to deploy and run the system locally.

### Step 1: Install Dependencies
Open a terminal in the root directory `medx/` and run:
```bash
npm run install:all
```
This will automatically install all node packages in both the `/backend` and `/frontend` subdirectories.

### Step 2: Set Up MySQL Database
1. Start your local MySQL server (using XAMPP, WAMP, Docker, or native installer).
2. Create a blank database named `medx`:
   ```sql
   CREATE DATABASE medx;
   ```
3. Open `backend/.env` and update the `DATABASE_URL` connection parameters with your local credentials:
   ```env
   DATABASE_URL="mysql://YOUR_USER:YOUR_PASSWORD@localhost:3306/medx"
   ```

### Step 3: Run Database Migrations & Seeding
Inside the `backend/` directory, execute:
```bash
# 1. Apply database migrations to build tables
npx prisma migrate dev --name init

# 2. Populate baseline users and medicines
npm run db:seed
```

### Step 4: Launch Development Servers
You can run both environments in separate terminal windows from the root directory:

- **Start API Backend Server** (Running on port 5000):
  ```bash
  npm run dev:backend
  ```
- **Start React Frontend Server** (Running on port 5173):
  ```bash
  npm run dev:frontend
  ```

---

## 🔑 Accounts for Placements Evaluation

Use these credentials on the `/login` screen to evaluate page states and role guards:

### 1. Administrative Account (Full CRUD Dashboard access)
- **Email**: `admin@medx.com`
- **Password**: `admin123`
- **Privileges**: Can view the Catalog, search/filter, inspect details, add/create medicines, edit profiles, and delete entries.

### 2. Standard User Account (Catalog access only)
- **Email**: `user@medx.com`
- **Password**: `user123`
- **Privileges**: Read-only access. Can search, filter, and inspect detailed profiles in the Catalog. Trying to visit `/admin` directly triggers an automatic security redirect.
