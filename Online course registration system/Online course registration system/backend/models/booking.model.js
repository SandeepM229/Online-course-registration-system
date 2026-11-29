const mongoose = require("mongoose")

const bookingSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Users",
        required: [true, "userId is required"]
    },

    courseId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Courses",
        required: [true, "courseId is required"]
    },

    bookedAt: {
        type: Date,
        default: Date.now
    },

    status: {
        type: String,
        enum: {
            values: ["active", "cancelled"],
            message: "status must be active or cancelled"
        },
        default: "active"
    },

    notes: {
        type: String,
        default: ""
    }
}, { timestamps: true })

module.exports = mongoose.model("Bookings", bookingSchema)
