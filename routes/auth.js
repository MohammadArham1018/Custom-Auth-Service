const express = require("express");
const router = express.Router();
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const passport = require("passport");
const verifyToken = require("../middleware/verifyToken");
const checkRole = require("../middleware/checkRole");



// Register
router.post("/register", async (req, res) => {
  const { name, email, password } = req.body;

  try {
    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Save user
    const user = new User({
      name,
      email,
      password: hashedPassword
    });

    await user.save();

    res.status(201).json({ message: "User registered successfully" });

  } catch (error) {
    res.status(500).json({ message: "Something went wrong" });
  }
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: "Invalid credentials" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: "Invalid credentials" });

    // Step: Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpiry = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes from now

    user.otp = otp;
    user.otpExpiry = otpExpiry;
    await user.save();

    console.log("OTP for", user.email, "is:", otp); 

    res.status(200).json({ message: "OTP sent to your email (check console)", email: user.email });

  } catch (error) {
    res.status(500).json({ message: "Something went wrong" });
  }
});



// Verify OTP
router.post("/verify-otp", async (req, res) => {
  const { email, otp } = req.body;

  try {
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: "User not found" });

    if (user.otp !== otp) return res.status(400).json({ message: "Invalid OTP" });

    if (user.otpExpiry < new Date()) return res.status(400).json({ message: "OTP expired" });

    // Clear OTP after success
    user.otp = null;
    user.otpExpiry = null;
    await user.save();

    // Generate final JWT token
    const token = jwt.sign({ userId: user._id, role: user.role }, process.env.JWT_SECRET, {
      expiresIn: "1h"
    });

    res.status(200).json({ message: "OTP verified successfully", token });

  } catch (error) {
    res.status(500).json({ message: "Something went wrong" });
  }
});

// Protected route for all authenticated users
router.get("/dashboard", verifyToken, (req, res) => {
  res.json({ message: "Welcome to your dashboard", user: req.user });
});

// Admin-only route
router.get("/admin", verifyToken, checkRole("admin"), (req, res) => {
  res.json({ message: "Welcome Admin", user: req.user });
});



// Start Google login
router.get("/google", passport.authenticate("google", { scope: ["profile", "email"] }));

// Google callback
router.get("/google/callback",
  passport.authenticate("google", {
    failureRedirect: "/login"
  }),
  (req, res) => {
    res.json({ message: "Google login successful", user: req.user });
  }
);
// Sample chart/report route
router.get("/report", verifyToken, (req, res) => {
  const sampleData = {
    labels: ["Jan", "Feb", "Mar", "Apr", "May"],
    values: [10, 20, 15, 30, 25],
    role: req.user.role
  };

  res.json({
    message: "Chart data fetched successfully",
    data: sampleData
  });
});


module.exports = router;
