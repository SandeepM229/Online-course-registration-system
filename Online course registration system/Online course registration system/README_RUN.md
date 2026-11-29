# CourseConnect — local run guide

The existing project name, UI styles, and fonts are preserved. The course workflow supports student registration/login, course catalog/search, enrollment, student dashboard, and admin course create/edit/delete. Course enrollment totals are read from MongoDB; full courses reject new enrollments.

## Requirements
- Node.js 20.19+ (or a compatible current LTS)
- MongoDB Community Server running locally, or a MongoDB Atlas URI

## Start backend
```bash
cd backend
npm install
# Edit config.env: set MONGO_URI and a private JWT_SECRET
npm start
```
Backend: http://localhost:3000

## Start frontend (new terminal)
```bash
cd frontend
npm install
npm start
```
Frontend: http://localhost:4200

Register a user through the app. To use admin course management, set that account's `role` to `admin` in the MongoDB `users` collection. Never deploy with the sample JWT secret.
