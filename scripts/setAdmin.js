
import { adminAuth } from "../config/firebaseAdmin.js";

const assignAdmin = async () => {
  try {
    // Replace with your registered Firebase account email
const email = process.env.ADMIN_EMAIL;
    const user = await adminAuth.getUserByEmail(email);

    // Preserve any existing custom claims
    await adminAuth.setCustomUserClaims(user.uid, {
      ...user.customClaims,
      role: "admin",
    });

    console.log(`Admin role assigned successfully to ${email}`);
  } catch (error) {
    console.error("Error assigning admin role:", error);
  }
};

assignAdmin();
