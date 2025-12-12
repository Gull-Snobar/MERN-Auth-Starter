// models/User.ts
import mongoose, { Document, Schema } from "mongoose";

// --- Role Types ---
export type Role = "admin" | "superuser" | "simpleuser";

// --- User Interface (NO mongoose stuff here) ---
export interface IUser {
  name: string;
  email: string;
  passwordHash: string;
  refreshToken?: string;
  role: Role;
}

// --- Mongoose Document Interface (IUser + Document) ---
export interface IUserDocument extends IUser, Document {}

// --- Schema ---
const UserSchema = new Schema<IUserDocument>(
  {
    name: { type: String, required: true },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
    },

    passwordHash: { type: String, required: true },

    refreshToken: { type: String, default: "" },

    role: {
      type: String,
      enum: ["admin", "superuser", "simpleuser"],
      default: "simpleuser",
    },
  },
  { timestamps: true }
);

// ⚠ IMPORTANT:
// We REMOVED the pre-save hook.
// Your controller already hashes passwords (bcrypt.hash)
// This avoids double hashing → prevents “invalid password login” bugs.

// --- Model Export (Fixes the TS error!) ---
export const User =
  mongoose.models.User || mongoose.model<IUserDocument>("User", UserSchema);
