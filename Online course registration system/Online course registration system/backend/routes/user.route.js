const express = require("express")
const router = express.Router()
const userController = require("../controllers/user.controller")
const authMiddleware = require("../middleware/auth.middleware")
const adminMiddleware = require("../middleware/admin.middleware")

router.use(authMiddleware)

router.post("/admin", adminMiddleware, userController.createAdmin)
router.get("/:id", userController.getProfile)
router.put("/:id", userController.updateProfile)

module.exports = router
