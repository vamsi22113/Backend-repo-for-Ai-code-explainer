const express = require("express");
const router = express.Router();
const { register,Login,refreshAccessToken} = require("../controllers/authcontroller.js");

// route: POST /api/auth/register
router.post("/register", register);
router.post("/login",Login)
router.post("/refresh",refreshAccessToken)
module.exports = router;