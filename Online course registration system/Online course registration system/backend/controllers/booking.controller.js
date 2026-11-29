const Booking = require("../models/booking.model")
const Course = require("../models/course.model")

exports.createBooking = async (req, res, next) => {
    try {
        const { courseId, notes } = req.body
        const userId = req.user?._id || req.user?.id

        if (!userId) {
            return res.status(401).json({ success: false, message: "Unauthorized access" })
        }

        if (!courseId) {
            return res.status(400).json({ success: false, message: "courseId is required" })
        }

        const foundCourse = await Course.findById(courseId)
        if (!foundCourse) {
            return res.status(404).json({ success: false, message: "Course not found" })
        }

        const activeCount = await Booking.countDocuments({ courseId, status: "active" })
        if (activeCount >= foundCourse.capacity) {
            return res.status(409).json({ success: false, message: "This course is full" })
        }

        const existing = await Booking.findOne({ userId, courseId, status: "active" })
        if (existing) {
            return res.status(409).json({ success: false, message: "You already booked this course" })
        }

        const booking = await Booking.create({
            userId,
            courseId,
            status: "active",
            notes: notes || ""
        })

        return res.status(201).json({ success: true, booking })
    } catch (error) {
        next(error)
    }
}

exports.getMyBookings = async (req, res, next) => {
    try {
        const userId = req.user?._id || req.user?.id

        const bookings = await Booking.find({ userId })
            .populate("courseId")
            .sort({ bookedAt: -1 })

        return res.status(200).json({
            success: true,
            count: bookings.length,
            bookings
        })
    } catch (error) {
        next(error)
    }
}

exports.cancelBooking = async (req, res, next) => {
    try {
        const userId = req.user?._id || req.user?.id
        const userRole = req.user?.role

        const booking = await Booking.findById(req.params.id)
        if (!booking) {
            return res.status(404).json({ success: false, message: "Booking not found" })
        }

        const isOwner = booking.userId.toString() === userId.toString()
        const isAdmin = userRole === "admin"

        if (!(isOwner || isAdmin)) {
            return res.status(403).json({
                success: false,
                message: "Not authorized to cancel this booking"
            })
        }

        booking.status = "cancelled"
        await booking.save()

        return res.status(200).json({
            success: true,
            message: "Booking cancelled",
            booking
        })
    } catch (error) {
        next(error)
    }
}
