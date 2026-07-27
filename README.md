# SkillSwap
> **Learn. Teach. Grow Together.**

SkillSwap is a premium MERN stack web application enabling users to trade talents, coordinate 1-on-1 tutoring sessions, chat in real-time, and hold live video sessions via integrated Jitsi Meet links.

---

## 🛠️ Tech Stack

### Frontend
- **Framework**: React 19 (via Vite)
- **State Management**: Redux Toolkit
- **Styling**: Tailwind CSS & Glassmorphism
- **Animations**: Framer Motion
- **Form Management**: React Hook Form
- **Toasts**: React Hot Toast
- **Icons**: React Icons
- **Real-Time Client**: Socket.io Client

### Backend
- **Core Server**: Node.js & Express.js
- **Database**: MongoDB Atlas via Mongoose
- **Security**: Helmet, Express Rate Limiter, Cookie Parser, CORS, XSS Sanitations
- **Authentication**: JWT Cookies & Bcrypt Hashing
- **File Uploads**: Multer memory engines & Cloudinary
- **Real-Time Server**: Socket.io WebSocket namespace

---

## 📁 Folder Structure

```
SkillSwap/
├── backend/
│   ├── config/          # DB, Socket, Cloudinary settings
│   ├── controllers/     # Express route handlers
│   ├── middleware/      # JWT guards, uploaders, error boundaries
│   ├── models/          # Mongoose database schemas
│   ├── routes/          # API route definitions
│   ├── tests/           # Integration tests scripts
│   ├── utils/           # Nodemailer & Cloudinary file handlers
│   ├── validators/      # Express validator schema guards
│   ├── uploads/         # Local static file uploads folder
│   ├── .env             # Server configurations
│   └── server.js        # Core bootstrap entrypoint
│
└── frontend/
    ├── src/
    │   ├── components/  # Navbars, modal calendars, chat windows
    │   ├── layouts/     # Center forms, dashboard sidebar frames
    │   ├── pages/       # Home, Inbox, Bookings, Settings views
    │   ├── redux/       # Redux slice stores (Auth, Chats, etc.)
    │   ├── services/    # Axios instance & Socket handlers
    │   ├── index.css    # Typography & glassmorphism variables
    │   └── main.jsx     # Render entrypoint
    ├── tailwind.config.js
    └── vite.config.js   # Proxy setups
```

---

## 🚀 Quick Start - Local Running

### Prerequisites
- Node.js installed (v18+)
- MongoDB running locally or Atlas Cloud link

### 1. Configure Environment Variables
Inside `/backend/`, create a `.env` file (copied from `.env.example`):
```ini
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/skillswap
JWT_SECRET=super_secure_secret_key_change_me
FRONTEND_URL=http://localhost:5173
```

### 2. Install & Start Backend
```bash
cd backend
npm install
npm run dev     # Starts on http://localhost:5000
```

### 3. Install & Start Frontend
```bash
cd ../frontend
npm install
npm run dev     # Starts on http://localhost:5173
```

---

## 🧪 Testing the APIs
The project features a fully automated integration test script. Ensure the backend server is running in the background, then execute:
```bash
cd backend
npm test
```
The test verifies registration, direct database lookup verification codes, listings approvals, booking calendars, and star reviews.

---

## 🌐 Production Deployment Guide

### Database Setup
1. Create a free account at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
2. Provision a free M0 Cluster.
3. Whitelist access IP addresses (`0.0.0.0/0` for cloud hosts) under Network Access.
4. Copy the connection string and supply it as `MONGODB_URI` environment variable.

### Backend Hosting (e.g. Render / Heroku)
1. Link your Github Repository to Render.
2. Select **Web Service** creation.
3. Configure Build Commands:
   ```bash
   cd backend && npm install
   ```
4. Configure Start Command:
   ```bash
   cd backend && node server.js
   ```
5. Supply Environmental variables:
   - `NODE_ENV` = `production`
   - `MONGODB_URI` = `mongodb+srv://...`
   - `JWT_SECRET` = `<your_jwt_secret>`
   - `FRONTEND_URL` = `<your_deployed_frontend_url>`

### Frontend Hosting (e.g. Vercel / Netlify)
1. Link project repository.
2. Build Settings:
   - Framework Preset: **Vite**
   - Root Directory: `frontend`
   - Build Command: `npm run build`
   - Output Directory: `dist`
3. Configure Vite config proxies or rewrite route controls inside hosting parameters to map client API requests to the deployed backend URL.
