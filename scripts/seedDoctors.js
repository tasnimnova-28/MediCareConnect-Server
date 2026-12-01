
import "dotenv/config";
import mongoose from "mongoose";
import connectDB from "../config/db.js";
import Doctor from "../models/Doctor.js";

const doctors = [
  {
    legacyId: "1",
    name: "Dr. Sarah Ahmed",
    specialty: "Cardiology",
    degree: "MBBS, MD (Cardiology)",
    qualifications: "MBBS, MD (Cardiology)",
    experience: 12,
    fee: 1200,
    rating: 4.9,
    reviews: 128,
    location: "Dhaka",
    image:
      "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=500&q=80",
    available: true,
    about:
      "Dr. Sarah Ahmed is a cardiology specialist focused on heart health and providing personalized care to her patients.",
    slots: ["09:00 AM", "10:30 AM", "12:00 PM", "04:00 PM", "06:00 PM"],
  },
  {
    legacyId: "2",
    name: "Dr. Arif Rahman",
    specialty: "Neurology",
    degree: "MBBS, FCPS (Neurology)",
    qualifications: "MBBS, FCPS (Neurology)",
    experience: 10,
    fee: 1000,
    rating: 4.8,
    reviews: 96,
    location: "Dhaka",
    image:
      "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&w=500&q=80",
    available: true,
    about:
      "Dr. Arif Rahman specializes in neurological healthcare and the diagnosis and management of nervous system conditions.",
    slots: ["10:00 AM", "11:30 AM", "02:00 PM", "05:00 PM"],
  },
  {
    legacyId: "3",
    name: "Dr. Nusrat Jahan",
    specialty: "Pediatrics",
    degree: "MBBS, DCH, FCPS",
    qualifications: "MBBS, DCH, FCPS",
    experience: 8,
    fee: 800,
    rating: 4.9,
    reviews: 154,
    location: "Barishal",
    image:
      "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=500&q=80",
    available: true,
    about:
      "Dr. Nusrat Jahan provides healthcare for infants, children, and adolescents, focusing on their health, growth, and development.",
    slots: ["09:30 AM", "11:00 AM", "01:30 PM", "03:00 PM"],
  },
  {
    legacyId: "4",
    name: "Dr. Mahmud Hasan",
    specialty: "Orthopedics",
    degree: "MBBS, MS (Orthopedics)",
    qualifications: "MBBS, MS (Orthopedics)",
    experience: 15,
    fee: 1500,
    rating: 4.7,
    reviews: 112,
    location: "Dhaka",
    image:
      "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&w=500&q=80",
    available: true,
    about:
      "Dr. Mahmud Hasan specializes in bone, joint, and musculoskeletal care, helping patients improve mobility and manage orthopedic conditions.",
    slots: ["10:00 AM", "12:30 PM", "03:30 PM", "06:30 PM"],
  },
  {
    legacyId: "5",
    name: "Dr. Farzana Islam",
    specialty: "Dermatology",
    degree: "MBBS, FCPS (Dermatology)",
    qualifications: "MBBS, FCPS (Dermatology)",
    experience: 7,
    fee: 900,
    rating: 4.8,
    reviews: 87,
    location: "Chattogram",
    image:
      "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=500&q=80",
    available: true,
    about:
      "Dr. Farzana Islam provides dermatological care for skin, hair, and nail conditions with a focus on patient-centered treatment.",
    slots: ["09:00 AM", "11:00 AM", "02:30 PM", "04:30 PM"],
  },
  {
    legacyId: "6",
    name: "Dr. Tanvir Hossain",
    specialty: "Medicine",
    degree: "MBBS, FCPS (Medicine)",
    qualifications: "MBBS, FCPS (Medicine)",
    experience: 11,
    fee: 1000,
    rating: 4.6,
    reviews: 103,
    location: "Dhaka",
    image:
      "https://images.unsplash.com/photo-1622902046580-2b47f47f5471?auto=format&fit=crop&w=500&q=80",
    available: true,
    about:
      "Dr. Tanvir Hossain provides general medical consultations, preventive healthcare, and support for common and long-term medical conditions.",
    slots: ["08:30 AM", "10:30 AM", "01:00 PM", "05:30 PM"],
  },
];

const seedDoctors = async () => {
  try {
    await connectDB();

    if (mongoose.connection.readyState !== 1) {
      throw new Error("Database connection is not ready.");
    }

    let added = 0;
    let alreadyExists = 0;

    for (const doctor of doctors) {
      const result = await Doctor.findOneAndUpdate(
        { legacyId: doctor.legacyId },
        { $setOnInsert: doctor },
        { upsert: true, new: true }
      );

      if (result) {
        added++;
      }
    }

    const totalDoctors = await Doctor.countDocuments();

    console.log("Doctor seed process completed.");
    console.log(`Seed entries processed: ${doctors.length}`);
    console.log(`Total doctors in database: ${totalDoctors}`);
  } catch (error) {
    console.error("Doctor seeding failed:", error.message);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
};

seedDoctors();
