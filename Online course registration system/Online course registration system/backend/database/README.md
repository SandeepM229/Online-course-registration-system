# CourseConnect MongoDB Database

This project uses MongoDB through Mongoose. MySQL/SQL connection code and schema have been removed.

## Setup
1. Install and start MongoDB Community Server, or create a MongoDB Atlas cluster.
2. In `backend/config.env`, set `MONGO_URI` to your local or Atlas connection string.
3. Set `JWT_SECRET` to a long, random secret value.
4. From the `backend` directory run `npm install` and then `npm start`.

Mongoose creates the `users`, `courses`, and `enrollments` collections when records are first saved. The models are in `backend/models/`.
