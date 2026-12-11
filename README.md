# EduManage: Student Management System (MERN)

A full-stack Student Management System for college administrators, built with **MongoDB, Express, React and Node.js**.

Admins can log in, manage students (with search and filters), courses and departments, and view a dashboard with charts.

---

## 1. Features

| Module | What it does |
|---|---|
| **Authentication** | Admin register / login / logout, JWT tokens, bcrypt-hashed passwords, protected routes, auto-logout on expired token |
| **Dashboard** | Total / active students, total courses and departments, admissions chart (last 6 months), gender chart, course distribution chart, recently added students, quick action buttons |
| **Students** | Add, view all, view details, edit, delete (with confirmation), search by name/email/phone/ID, filter by course, gender, department and status, sorting, pagination, optional profile photo upload, auto-generated Student ID (`STU-2026-0001`) |
| **Courses** | Add, view, edit, delete; linked to a department; shows enrolled student count; delete is blocked while students are enrolled |
| **Departments** | Add, view, edit, delete; shows course and student counts; delete is blocked while it has courses or students |
| **Profile** | Update name/email, change password |
| **UI/UX** | Fixed sidebar on desktop, slide-out drawer + bottom tab bar on mobile, card list for students on mobile, toasts, loading skeletons, empty states, confirmation dialogs, 404 page |

---

## 2. Architecture

```
┌──────────────────────┐   HTTP (JSON + JWT)   ┌──────────────────────┐   Mongoose   ┌───────────┐
│  React (Vite)        │ ────────────────────▶ │  Express REST API    │ ───────────▶ │  MongoDB  │
│  Tailwind, Router,   │ ◀──────────────────── │  Node.js             │ ◀─────────── │           │
│  Axios, Recharts     │                       │  JWT, bcrypt, multer │              │           │
└──────────────────────┘                       └──────────────────────┘              └───────────┘
```

**Request flow:** a page calls a function in `services/` → Axios adds `Authorization: Bearer <token>` → Express route → `protect` middleware checks the JWT → controller validates the input and talks to MongoDB through a Mongoose model → JSON response → the page updates and shows a toast.

**Database relationships**

```
Department 1 ──── * Course 1 ──── * Student
     1                                 *
     └─────────────────────────────────┘
```
- `Course.department` → Department
- `Student.course` → Course, `Student.department` → Department (the server checks that the course belongs to that department)

---

## 3. Folder structure

```
student-management-system/
├── package.json              # root scripts: install-all, dev (runs both), seed
├── backend/
│   ├── config/db.js          # MongoDB connection
│   ├── controllers/          # business logic for each module
│   │   ├── authController.js
│   │   ├── studentController.js
│   │   ├── courseController.js
│   │   ├── departmentController.js
│   │   └── dashboardController.js
│   ├── middleware/
│   │   ├── authMiddleware.js     # JWT "protect"
│   │   ├── errorMiddleware.js    # 404 + central error handler
│   │   ├── uploadMiddleware.js   # multer image upload
│   │   └── validateObjectId.js
│   ├── models/               # Admin, Student, Course, Department, Counter
│   ├── routes/               # one router per module
│   ├── utils/                # validators, token, ApiError, asyncHandler, seed, ID generator
│   ├── uploads/              # uploaded profile photos
│   ├── app.js                # Express app setup
│   └── server.js             # entry point
└── frontend/
    └── src/
        ├── components/       # Sidebar, Topbar, Modal, ConfirmDialog, StudentForm, StatCard...
        ├── pages/            # 10 pages
        ├── layouts/          # DashboardLayout
        ├── services/         # Axios API calls
        ├── context/          # AuthContext
        ├── hooks/            # useDebounce, useDocumentTitle
        ├── utils/            # date / name helpers
        ├── assets/
        ├── App.jsx           # routes
        └── main.jsx
```

---

## 4. How to run it

### Requirements
- **Node.js 20 or newer** (`node -v`)
- **MongoDB**, either:
  - local MongoDB Community Server running on `mongodb://127.0.0.1:27017`, **or**
  - a free MongoDB Atlas cluster (copy its connection string)

### Steps

```bash
# 1. Install everything (root + backend + frontend)
cd student-management-system
npm run install-all

# 2. Configure the backend
#    backend/.env is already included with local defaults.
#    If you use MongoDB Atlas, open backend/.env and replace MONGO_URI.

# 3. (Optional but recommended for the demo) load sample data
npm run seed
#    → creates admin@college.edu / admin123, 4 departments, 6 courses, 28 students

# 4. Start backend + frontend together
npm run dev
```

Open **http://localhost:5173** and log in with `admin@college.edu` / `admin123`
(or click **Register** to create your own admin).

**Run them separately instead** (two terminals):
```bash
cd backend  && npm run dev     # API on http://localhost:5000
cd frontend && npm run dev     # UI  on http://localhost:5173
```

Check the API is alive: http://localhost:5000/api/health

> The seed script **deletes** existing students, courses and departments before inserting the sample data. Don't run it on data you want to keep.

### Environment variables (`backend/.env`)

| Variable | Example | Purpose |
|---|---|---|
| `PORT` | `5000` | API port |
| `MONGO_URI` | `mongodb://127.0.0.1:27017/student_management` | Database connection |
| `JWT_SECRET` | long random string | Signs login tokens |
| `JWT_EXPIRES_IN` | `7d` | Token lifetime |
| `CLIENT_URL` | `http://localhost:5173` | Allowed CORS origin |
| `ALLOW_REGISTRATION` | `true` | Set `false` to disable public admin sign-up |

---

## 5. REST API

All routes except register/login/health need the header `Authorization: Bearer <token>`.

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Create admin → `{ token, admin }` |
| POST | `/api/auth/login` | Login → `{ token, admin }` |
| GET | `/api/auth/me` | Current admin |
| PUT | `/api/auth/profile` | Update name / email |
| PUT | `/api/auth/password` | Change password |
| POST | `/api/students` | Add student (JSON or multipart with `profileImage`) |
| GET | `/api/students` | List. Query: `search, course, department, gender, status, sort, page, limit` |
| GET | `/api/students/:id` | One student (course & department populated) |
| PUT | `/api/students/:id` | Update student (send `removeImage=true` to remove photo) |
| DELETE | `/api/students/:id` | Delete student |
| POST / GET | `/api/courses` | Add / list courses (with `studentCount`) |
| PUT / DELETE | `/api/courses/:id` | Edit / delete course |
| POST / GET | `/api/departments` | Add / list departments (with counts) |
| PUT / DELETE | `/api/departments/:id` | Edit / delete department |
| GET | `/api/dashboard/stats` | All dashboard numbers & chart data |

**Status codes used:** `200` OK, `201` Created, `400` validation error / invalid ID, `401` not logged in, `403` registration disabled, `404` not found, `409` duplicate (email or code), `500` server error.

Error response shape:
```json
{ "success": false, "message": "Phone must be a valid 10-digit mobile number", "errors": { "phone": "..." } }
```

---

## 6. Viva quick notes

- **Why JWT?** The server stays stateless: after login the client stores a signed token and sends it with every request; `authMiddleware.js` verifies it.
- **Password security:** bcrypt hashes passwords in a Mongoose `pre('save')` hook; the password field has `select: false`, so it is never returned.
- **Student ID generation:** an atomic `$inc` on a `Counter` document (`utils/generateStudentId.js`) means two students can never get the same ID, even when added at the same moment.
- **Validation happens twice:** in React (instant feedback) and on the server (`utils/validators.js` + Mongoose schema rules), because the frontend can be bypassed.
- **Central error handling:** controllers just `throw new ApiError(404, '...')`; `errorMiddleware.js` turns every error (including Mongoose and duplicate-key errors) into a clean JSON response.
- **Referential integrity:** a course or department that is still in use cannot be deleted; changing a course's department moves its students too.
- **Search:** case-insensitive regex across name, email, phone and Student ID, debounced in React (400 ms) so it doesn't call the API on every key press.

---

## 7. Production build

```bash
npm run build                # creates frontend/dist
```
Deploy `backend/` to Render/Railway (set the env variables) and `frontend/dist` to Vercel/Netlify, with `VITE_API_URL` set to the backend URL (see `frontend/.env.example`). Set `CLIENT_URL` in the backend to the frontend URL.
