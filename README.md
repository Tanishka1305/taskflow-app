# TaskFlow – Team Task Manager

A full-stack web application for managing projects and tasks with role-based access control.

## 🌐 Live Demo
[https://taskflow-app-ruby-beta.vercel.app](https://taskflow-app-ruby-beta.vercel.app)

## 📦 GitHub Repository
[https://github.com/Tanishka1305/taskflow-app](https://github.com/Tanishka1305/taskflow-app)

## 🚀 Features
- **Authentication** – Signup/Login with JWT
- **Role Based Access Control** – Admin and Member roles
- **Project Management** – Create, delete, manage projects
- **Team Management** – Add/remove members to projects
- **Task Management** – Create, assign, update tasks
- **Dashboard** – Stats, overdue tasks, recent tasks
- **Status Tracking** – Todo, In Progress, Done

## 🛠️ Tech Stack

### Frontend
- React.js + Vite
- Tailwind CSS
- Axios
- React Router DOM
- React Hot Toast

### Backend
- Node.js + Express.js
- MySQL + Sequelize ORM
- JWT Authentication
- bcryptjs
- express-validator

### Deployment
- **Frontend** – Vercel
- **Backend** – Railway
- **Database** – MySQL on Railway

## ⚙️ Local Setup

### Prerequisites
- Node.js
- MySQL

### Backend
```bash
cd backend
cp .env.example .env
# Fill in your DB credentials in .env
npm install
npm run dev
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

## 🔐 Roles

### Admin
- Create/delete projects
- Add/remove members
- Create/assign/delete tasks
- View all projects and tasks
- Full dashboard access

### Member
- View assigned projects only
- View own tasks only
- Update own task status
- Limited dashboard access

## 📡 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/signup | Register user |
| POST | /api/auth/login | Login user |
| GET | /api/auth/me | Get current user |
| GET | /api/projects | Get all projects |
| POST | /api/projects | Create project (Admin) |
| GET | /api/projects/:id | Get project details |
| PUT | /api/projects/:id | Update project (Admin) |
| DELETE | /api/projects/:id | Delete project (Admin) |
| POST | /api/projects/:id/members | Add member (Admin) |
| DELETE | /api/projects/:id/members/:userId | Remove member (Admin) |
| GET | /api/tasks | Get all tasks |
| POST | /api/tasks | Create task (Admin) |
| GET | /api/tasks/:id | Get task details |
| PUT | /api/tasks/:id | Update task |
| DELETE | /api/tasks/:id | Delete task (Admin) |
| GET | /api/tasks/overdue | Get overdue tasks |
| GET | /api/dashboard | Get dashboard stats |