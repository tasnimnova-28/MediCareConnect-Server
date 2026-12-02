
import express from "express";
import Appointment from "../models/Appointment.js";
import verifyFirebaseToken from "../middleware/verifyFirebaseToken.js";
import requireDoctor from "../middleware/requireDoctor.js";

const router = express.Router();

// Get booked time slots for a doctor on a specific date
router.get("/availability", async (req, res, next) => {
  try {
    const { doctorId, date } = req.query;

    if (!doctorId || !date) {
      return res.status(400).json({
        message: "Doctor ID and appointment date are required.",
      });
    }

    const bookedTimes = await Appointment.distinct("time", {
      doctorId: String(doctorId),
      date,
      status: { $in: ["pending", "confirmed", "completed"] },
    });

    res.status(200).json({
      message: "Appointment availability retrieved successfully.",
      bookedTimes,
    });
  } catch (error) {
    next(error);
  }
});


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

// Get appointments assigned to the logged-in doctor
router.get(
  "/doctor/my",
  verifyFirebaseToken,
  requireDoctor,
  async (req, res, next) => {
    try {
      const appointments = await Appointment.find({
        doctorId: req.user.doctorId,
      }).sort({ createdAt: -1 });

      res.status(200).json({
        message: "Doctor appointments retrieved successfully.",
        appointments,
      });
    } catch (error) {
      next(error);
    }
  }
);

// Confirm an appointment (assigned doctor only)
router.patch(
  "/:id/confirm",
  verifyFirebaseToken,
  requireDoctor,
  async (req, res, next) => {
    try {
      const appointment = await Appointment.findOne({
        _id: req.params.id,
        doctorId: req.user.doctorId,
      });

      if (!appointment) {
        return res.status(404).json({
          message: "Appointment not found.",
        });
      }

      if (appointment.status !== "pending") {
        return res.status(400).json({
          message: "Only pending appointments can be confirmed.",
        });
      }

      appointment.status = "confirmed";
      await appointment.save();

      res.status(200).json({
        message: "Appointment confirmed successfully.",
        appointment,
      });
    } catch (error) {
      next(error);
    }
  }
);

// Reject an appointment (assigned doctor only)
router.patch(
  "/:id/reject",
  verifyFirebaseToken,
  requireDoctor,
  async (req, res, next) => {
    try {
      const appointment = await Appointment.findOne({
        _id: req.params.id,
        doctorId: req.user.doctorId,
      });

      if (!appointment) {
        return res.status(404).json({
          message: "Appointment not found.",
        });
      }

      if (appointment.status !== "pending") {
        return res.status(400).json({
          message: "Only pending appointments can be rejected.",
        });
      }

      appointment.status = "rejected";
      await appointment.save();

      res.status(200).json({
        message: "Appointment rejected successfully.",
        appointment,
      });
    } catch (error) {
      next(error);
    }
  }
);

// Complete an appointment (assigned doctor only)
router.patch(
  "/:id/complete",
  verifyFirebaseToken,
  requireDoctor,
  async (req, res, next) => {
    try {
      const appointment = await Appointment.findOne({
        _id: req.params.id,
        doctorId: req.user.doctorId,
      });

      if (!appointment) {
        return res.status(404).json({
          message: "Appointment not found.",
        });
      }

      if (appointment.status !== "confirmed") {
        return res.status(400).json({
          message: "Only confirmed appointments can be completed.",
        });
      }

      appointment.status = "completed";
      await appointment.save();

      res.status(200).json({
        message: "Appointment completed successfully.",
        appointment,
      });
    } catch (error) {
      next(error);
    }
  }
);

// Cancel an appointment (logged-in patient only)
router.delete("/:id", verifyFirebaseToken, async (req, res, next) => {
  try {
    const appointment = await Appointment.findOne({
      _id: req.params.id,
      patientUid: req.user.uid,
    });

    if (!appointment) {
      return res.status(404).json({
        message: "Appointment not found.",
      });
    }

    if (appointment.status !== "pending") {
      return res.status(400).json({
        message: "Only pending appointments can be cancelled.",
      });
    }

    appointment.status = "cancelled";
    await appointment.save();

    res.status(200).json({
      message: "Appointment cancelled successfully.",
      appointment,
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

    // Check whether this doctor already has an active booking
    const existingAppointment = await Appointment.findOne({
      doctorId: String(doctorId),
      date,
      time,
      status: { $in: ["pending", "confirmed", "completed"] },
    });

    if (existingAppointment) {
      return res.status(409).json({
        message:
          "Sorry, this time slot is already booked. Please choose another time.",
      });
    }

    const appointment = await Appointment.create({
      patientUid,
      patientName,
      patientEmail,
      patientPhone,
      doctorId: String(doctorId),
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
