
import express from "express";
import Appointment from "../models/Appointment.js";
import verifyFirebaseToken from "../middleware/verifyFirebaseToken.js";

const router = express.Router();
// Get appointments belonging to the logged-in patient
router.get("/my", verifyFirebaseToken, async (req, res, next) => {
  try {
    const appointments = await Appointment.find({
      patientUid: req.user.uid,
    }).sort({ createdAt: -1 });

    res.status(200).json({
      message: "My appointments retrieved successfully.",
      appointments,
    });
  } catch (error) {
    next(error);
  }
});

// Create a new appointment (authenticated patient only)
router.post("/", verifyFirebaseToken, async (req, res, next) => {
  try {
    const {
      patientName,
      patientPhone,
      doctorId,
      doctorName,
      date,
      time,
      reason,
    } = req.body;

    const patientUid = req.user.uid;
    const patientEmail = req.user.email;

    if (
      !patientUid ||
      !patientEmail ||
      !patientName ||
      !patientPhone ||
      !doctorId ||
      !doctorName ||
      !date ||
      !time
    ) {
      return res.status(400).json({
        message: "Please provide all required appointment information.",
      });
    }

    const appointment = await Appointment.create({
      patientUid,
      patientName,
      patientEmail,
      patientPhone,
      doctorId,
      doctorName,
      date,
      time,
      reason,
    });

    res.status(201).json({
      message: "Appointment booked successfully.",
      appointment,
    });
  } catch (error) {
    next(error);
  }
});

export default router;
