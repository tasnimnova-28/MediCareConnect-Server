
import express from 'express'
import Appointment from '../models/Appointment.js'

const router = express.Router()

// Create a new appointment
router.post('/', async (req, res, next) => {
  try {
    const {
      patientName,
      patientEmail,
      patientPhone,
      doctorId,
      doctorName,
      date,
      time,
      reason,
    } = req.body

    if (
      !patientName ||
      !patientEmail ||
      !patientPhone ||
      !doctorId ||
      !doctorName ||
      !date ||
      !time
    ) {
      return res.status(400).json({
        message: 'Please provide all required appointment information.',
      })
    }

    const appointment = await Appointment.create({
      patientName,
      patientEmail,
      patientPhone,
      doctorId,
      doctorName,
      date,
      time,
      reason,
    })

    res.status(201).json({
      message: 'Appointment booked successfully.',
      appointment,
    })
  } catch (error) {
    next(error)
  }
})

export default router
