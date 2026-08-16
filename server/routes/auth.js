import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { isAdminRole } from "../middleware/roles.js";
import crypto from "crypto";

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || "smartmart-secret";

const createToken = (user) =>
  jwt.sign({ id: user._id, email: user.email }, JWT_SECRET, {
    expiresIn: "7d",
  });

const authMiddleware = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Missing or invalid auth token" });
  }

  const token = authHeader.split(" ")[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await User.findById(decoded.id).select("-password");
    if (!user) {
      return res.status(401).json({ message: "Invalid token user" });
    }
    req.user = user;
    next();
  } catch {
    return res.status(401).json({ message: "Authentication failed" });
  }
};

const adminMiddleware = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Missing or invalid auth token" });
  }

  const token = authHeader.split(" ")[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await User.findById(decoded.id).select("-password");
    if (!user) {
      return res.status(401).json({ message: "Invalid token user" });
    }
    if (!isAdminRole(user.role)) {
      return res.status(403).json({ message: "Admin access required" });
    }
    req.user = user;
    next();
  } catch {
    return res.status(401).json({ message: "Authentication failed" });
  }
};

router.post("/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: "Name, email and password are required" });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(409).json({ message: "Email already registered" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password: hashedPassword,
    });

    const token = createToken(user);
    res.status(201).json({
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
      token,
    });
  } catch (error) {
    res.status(500).json({ message: "Unable to register user", error: error.message });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(401).json({ message: "Invalid email or password" });
    }
    if (user.status === "blocked") {
      return res.status(403).json({
        message: "This account has been blocked. Contact support for help.",
      });
    }

    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const token = createToken(user);
    res.json({ user: { id: user._id, name: user.name, email: user.email, role: user.role }, token });
  } catch (error) {
    res.status(500).json({ message: "Unable to log in", error: error.message });
  }
});

router.get("/me", authMiddleware, async (req, res) => {
  res.json({
    user: {
      id: req.user._id,
      _id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role,
      status: req.user.status,
      fraudFlag: req.user.fraudFlag,
      fraudReason: req.user.fraudReason,
      phone: req.user.phone,
      createdAt: req.user.createdAt,
    },
  });
});

router.post("/forgot-password", async (req, res) => {
  try {
    const email = String(req.body?.email || "").toLowerCase().trim();
    const user = await User.findOne({ email });
    if (!user) {
      return res.json({ message: "If that email exists, a reset token was generated." });
    }
    const resetToken = crypto.randomBytes(20).toString("hex");
    user.resetToken = resetToken;
    user.resetTokenExpiry = new Date(Date.now() + 60 * 60 * 1000);
    await user.save();
    res.json({
      message: "Password reset token generated (dev mode — use token below).",
      resetToken,
      expiresIn: "1 hour",
    });
  } catch {
    res.status(500).json({ message: "Unable to process reset request" });
  }
});

router.post("/reset-password", async (req, res) => {
  try {
    const { email, resetToken, newPassword } = req.body || {};
    if (!email || !resetToken || !newPassword) {
      return res.status(400).json({ message: "email, resetToken, and newPassword required" });
    }
    const user = await User.findOne({
      email: String(email).toLowerCase(),
      resetToken,
      resetTokenExpiry: { $gt: new Date() },
    });
    if (!user) return res.status(400).json({ message: "Invalid or expired reset token" });
    user.password = await bcrypt.hash(newPassword, 10);
    user.resetToken = undefined;
    user.resetTokenExpiry = undefined;
    await user.save();
    res.json({ message: "Password reset successful. You can log in now." });
  } catch {
    res.status(500).json({ message: "Unable to reset password" });
  }
});

router.put("/profile", authMiddleware, async (req, res) => {
  try {
    const nextName = String(req.body?.name || "").trim();
    const nextEmail = String(req.body?.email || "")
      .trim()
      .toLowerCase();
    const nextPassword = req.body?.password;

    if (!nextName || !nextEmail) {
      return res.status(400).json({ message: "Name and email are required" });
    }

    const emailOwner = await User.findOne({ email: nextEmail });
    if (emailOwner && String(emailOwner._id) !== String(req.user._id)) {
      return res.status(409).json({ message: "Email already registered" });
    }

    const update = { name: nextName, email: nextEmail };
    if (nextPassword && String(nextPassword).length >= 6) {
      update.password = await bcrypt.hash(String(nextPassword), 10);
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      update,
      { new: true },
    ).select("-password");

    res.json({
      user: {
        id: user._id,
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    res.status(500).json({ message: "Unable to update profile", error: error.message });
  }
});

// Admin routes
router.get("/admin/users", adminMiddleware, async (req, res) => {
  try {
    const users = await User.find().select("-password").sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: "Unable to fetch users", error: error.message });
  }
});

router.put("/admin/users/:id", adminMiddleware, async (req, res) => {
  try {
    const { role } = req.body;
    const validRoles = ["user", "admin", "super_admin", "store_admin", "manager"];
    if (!validRoles.includes(role)) {
      return res.status(400).json({ message: "Invalid role" });
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      { new: true }
    ).select("-password");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json(user);
  } catch (error) {
    res.status(500).json({ message: "Unable to update user", error: error.message });
  }
});

router.patch("/admin/users/:id/status", adminMiddleware, async (req, res) => {
  try {
    const { status, fraudFlag, fraudReason, adminNotes } = req.body || {};
    const update = {};

    if (status) {
      if (!["active", "blocked", "review"].includes(status)) {
        return res.status(400).json({ message: "Invalid status" });
      }
      update.status = status;
      update.blockedAt = status === "blocked" ? new Date() : null;
    }

    if (typeof fraudFlag === "boolean") {
      update.fraudFlag = fraudFlag;
      update.fraudReason = fraudFlag ? String(fraudReason || "").trim() : "";
      if (fraudFlag && !update.status) update.status = "review";
    }

    if (adminNotes != null) {
      update.adminNotes = String(adminNotes || "").trim();
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { $set: update },
      { new: true },
    ).select("-password");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json(user);
  } catch (error) {
    res.status(500).json({ message: "Unable to update user status", error: error.message });
  }
});

router.delete("/admin/users/:id", adminMiddleware, async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    res.json({ message: "User deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Unable to delete user", error: error.message });
  }
});

export default router;
