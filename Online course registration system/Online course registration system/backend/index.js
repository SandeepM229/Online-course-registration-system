const path = require("path")
const express = require("express")
const mongoose = require("mongoose")
const dotenv = require("dotenv")

dotenv.config({ path: path.join(__dirname, "config.env") })

const authRoutes = require("./routes/auth.route")
const userRoutes = require("./routes/user.route")
const courseRoutes = require("./routes/course.route")
const enrollmentRoutes = require("./routes/enrollment.route")
const bookingRoutes = require("./routes/booking.route")
const errorMiddleware = require("./middleware/err.middelware")
const Course = require("./models/course.model")
const User = require("./models/user.model")

const app = express()
const PORT = Number(process.env.PORT || process.env.port || 3000)
const MONGO_URI = process.env.MONGO_URI || process.env.MONGODB_URI || process.env.mongourl
const JWT_SECRET = process.env.JWT_SECRET || process.env.secret_key

if (JWT_SECRET) {
    process.env.JWT_SECRET = JWT_SECRET
}

app.use(express.json())

const allowedOrigins = new Set([
    "http://localhost:4200",
    "http://localhost:4201",
    "http://127.0.0.1:4200",
    "http://127.0.0.1:4201"
])

app.use((req, res, next) => {
    const origin = req.headers.origin

    if (origin && allowedOrigins.has(origin)) {
        res.setHeader("Access-Control-Allow-Origin", origin)
        res.setHeader("Vary", "Origin")
        res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization")
        res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS")
    }

    if (req.method === "OPTIONS") {
        return res.sendStatus(204)
    }

    next()
})

app.get("/", (req, res) => {
    res.json({ success: true, message: "Student Course Management API is running" })
})

app.use("/auth", authRoutes)
app.use("/users", userRoutes)
app.use("/courses", courseRoutes)
app.use("/enrollments", enrollmentRoutes)
app.use("/bookings", bookingRoutes)

app.use((req, res) => {
    res.status(404).json({ success: false, message: "Route not found" })

})


app.use(errorMiddleware)

const seedSampleCourses = async () => {
    const sampleCourses = [
        {
            title: "Introduction to Python Programming",
            category: "Programming",
            description: "Learn Python fundamentals, variables, conditions, loops, functions, and beginner projects.",
            instructor: "CourseConnect Faculty",
            duration: 24,
            price: 0,
            capacity: 120
        },
        {
            title: "Web Development with HTML, CSS and JavaScript",
            category: "Web Development",
            description: "Build responsive websites and learn the core technologies used on the modern web.",
            instructor: "Web Learning Team",
            duration: 30,
            price: 0,
            capacity: 100
        },
        {
            title: "Data Structures and Algorithms",
            category: "Computer Science",
            description: "Understand arrays, linked lists, stacks, queues, trees, sorting, and problem-solving techniques.",
            instructor: "Computer Science Faculty",
            duration: 36,
            price: 0,
            capacity: 80
        },
        {
            title: "Database Management Systems",
            category: "Computer Science",
            description: "Study relational databases, SQL concepts, normalization, transactions, and database design.",
            instructor: "Database Faculty",
            duration: 20,
            price: 0,
            capacity: 90
        },
        {
            title: "Introduction to Machine Learning",
            category: "Artificial Intelligence",
            description: "Explore supervised learning, model evaluation, and practical ML workflows with beginner-friendly labs.",
            instructor: "AI Learning Team",
            duration: 32,
            price: 0,
            capacity: 75
        },
        {
            title: "Full-Stack Web Development",
            category: "Web Development",
            description: "Build and deploy a complete web application with modern frontend and backend tools.",
            instructor: "Web Learning Team",
            duration: 40,
            price: 1499,
            capacity: 60
        },
        {
            title: "Data Analytics with Python",
            category: "Data Science",
            description: "Practice data cleaning, visualization, and analysis with hands-on Python projects.",
            instructor: "Analytics Faculty",
            duration: 28,
            price: 999,
            capacity: 80
        },
        {
            title: "UI/UX Design Foundations",
            category: "Design",
            description: "Learn user research, wireframing, prototyping, and essential interface design principles.",
            instructor: "Design Studio Faculty",
            duration: 16,
            price: 799,
            capacity: 50
        }
    ]

    for (const course of sampleCourses) {
        const exists = await Course.findOne({ title: course.title })
        if (!exists) {
            await Course.create(course)
        }
    }
}

const seedDefaultAdmin = async () => {
    const email = "admin@courseconnect.local"
    const password = "Admin@123"

    const existingAdmin = await User.findOne({ email: email.toLowerCase() })
    if (!existingAdmin) {
        const bcrypt = require("bcrypt")
        const hashedPassword = await bcrypt.hash(password, 12)

        await User.create({
            firstName: "System",
            lastName: "Admin",
            email: email.toLowerCase(),
            password: hashedPassword,
            age: 30,
            role: "admin"
        })
    }

    console.log("Default admin credentials: admin@courseconnect.local / Admin@123")
}

const startServer = async () => {
    try {
        if (!MONGO_URI) {
            throw new Error("MongoDB connection string is not configured in config.env")
        }

        await mongoose.connect(MONGO_URI)
        await seedSampleCourses()
        await seedDefaultAdmin()
        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`)
            console.log("Sample courses loaded into the catalog.")
        })

    } catch (error) {
        console.error("Failed to start server:", error.message)
        process.exit(1)
    }
}

startServer()

module.exports = app
