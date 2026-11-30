
import express from "express";
import Appointment from "../models/Appointment.js";
import verifyFirebaseToken from "../middleware/verifyFirebaseToken.js";
import requireAdmin from "../middleware/requireAdmin.js";
import { adminAuth } from "../config/firebaseAdmin.js";

const router = express.Router();

// GET ALL APPOINTMENTS
router.get("/appointments", verifyFirebaseToken, requireAdmin, async (req, res, next) => {
  try {
    const appointments = await Appointment.find().sort({ createdAt: -1 });
    res.status(200).json({
      message: "All appointments retrieved successfully.",
      appointments,
    });
  } catch (error) {
    next(error);
  }
});

// GET APPOINTMENT STATISTICS
router.get("/stats", verifyFirebaseToken, requireAdmin, async (req, res, next) => {
  try {
    const totalAppointments = await Appointment.countDocuments();
    const pending = await Appointment.countDocuments({ status: "pending" });
    const confirmed = await Appointment.countDocuments({ status: "confirmed" });
    const completed = await Appointment.countDocuments({ status: "completed" });
    const cancelled = await Appointment.countDocuments({ status: "cancelled" });
    const rejected = await Appointment.countDocuments({ status: "rejected" });

    res.status(200).json({
      totalAppointments,
      pending,
      confirmed,
      completed,
      cancelled,
      rejected,
    });
  } catch (error) {
    next(error);
  }
});

// GET ALL REGISTERED USERS
router.get("/users", verifyFirebaseToken, requireAdmin, async (req, res, next) => {
  try {
    const result = await adminAuth.listUsers(1000);

    const users = result.users.map((user) => ({
      uid: user.uid,
      name: user.displayName || "No name",
      email: user.email || "No email",
      photoURL: user.photoURL || "",
      disabled: user.disabled,
      emailVerified: user.emailVerified,
      createdAt: user.metadata.creationTime,
    }));

    res.status(200).json({
      message: "Users retrieved successfully.",
      totalUsers: users.length,
      users,
    });
  } catch (error) {
    next(error);
  }
});

// SUSPEND OR REACTIVATE USER
router.patch("/users/:uid/status", verifyFirebaseToken, requireAdmin, async (req, res, next) => {
  try {
    const { disabled } = req.body;

    if (typeof disabled !== "boolean") {
      return res.status(400).json({
        message: "A valid disabled status is required.",
      });
    }

    if (req.params.uid === req.user.uid && disabled === true) {
      return res.status(400).json({
        message: "You cannot suspend your own admin account.",
      });
    }

    const updatedUser = await adminAuth.updateUser(req.params.uid, { disabled });

    res.status(200).json({
      message: disabled
        ? "User suspended successfully."
        : "User reactivated successfully.",
      disabled: updatedUser.disabled,
    });
  } catch (error) {
    next(error);
  }
});

// DELETE USER
router.delete("/users/:uid", verifyFirebaseToken, requireAdmin, async (req, res, next) => {
  try {
    const { uid } = req.params;

    if (uid === req.user.uid) {
      return res.status(400).json({
        message: "You cannot delete your own admin account.",
      });
    }

    await adminAuth.deleteUser(uid);

    res.status(200).json({
      message: "User deleted successfully.",
    });
  } catch (error) {
    next(error);
  }
});

export default router;
