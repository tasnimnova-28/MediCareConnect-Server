
import express from "express";
import mongoose from "mongoose";
import Doctor from "../models/Doctor.js";
import verifyFirebaseToken from "../middleware/verifyFirebaseToken.js";
import requireAdmin from "../middleware/requireAdmin.js";

const router = express.Router();

// Find doctor by MongoDB ID or legacy ID
const findDoctor = (id) => {
  if (mongoose.Types.ObjectId.isValid(id) && id.length === 24) {
    return Doctor.findById(id);
  }

  return Doctor.findOne({ legacyId: id });
};

// GET ALL DOCTORS (PUBLIC)
router.get("/", async (req, res, next) => {
  try {
    const doctors = await Doctor.find().sort({ createdAt: -1 });
    res.status(200).json(doctors);
  } catch (error) {
    next(error);
  }
});

// GET SINGLE DOCTOR (PUBLIC)
router.get("/:id", async (req, res, next) => {
  try {
    const doctor = await findDoctor(req.params.id);

    if (!doctor) {
      return res.status(404).json({ message: "Doctor not found." });
    }

    res.status(200).json(doctor);
  } catch (error) {
    next(error);
  }
});

// ADD DOCTOR (ADMIN ONLY)
router.post("/", verifyFirebaseToken, requireAdmin, async (req, res, next) => {
  try {
    const doctor = await Doctor.create(req.body);

    res.status(201).json({
      message: "Doctor added successfully.",
      doctor,
    });
  } catch (error) {
    next(error);
  }
});

// UPDATE DOCTOR (ADMIN ONLY)
router.put("/:id", verifyFirebaseToken, requireAdmin, async (req, res, next) => {
  try {
    let doctor;

    if (mongoose.Types.ObjectId.isValid(req.params.id) && req.params.id.length === 24) {
      doctor = await Doctor.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
        runValidators: true,
      });
    } else {
      doctor = await Doctor.findOneAndUpdate(
        { legacyId: req.params.id },
        req.body,
        { new: true, runValidators: true }
      );
    }

    if (!doctor) {
      return res.status(404).json({ message: "Doctor not found." });
    }

    res.status(200).json({
      message: "Doctor updated successfully.",
      doctor,
    });
  } catch (error) {
    next(error);
  }
});

// DELETE DOCTOR (ADMIN ONLY)
router.delete("/:id", verifyFirebaseToken, requireAdmin, async (req, res, next) => {
  try {
    let doctor;

    if (mongoose.Types.ObjectId.isValid(req.params.id) && req.params.id.length === 24) {
      doctor = await Doctor.findByIdAndDelete(req.params.id);
    } else {
      doctor = await Doctor.findOneAndDelete({ legacyId: req.params.id });
    }

    if (!doctor) {
      return res.status(404).json({ message: "Doctor not found." });
    }

    res.status(200).json({
      message: "Doctor deleted successfully.",
    });
  } catch (error) {
    next(error);
  }
});

export default router;
