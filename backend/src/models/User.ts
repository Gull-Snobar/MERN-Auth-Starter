import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true }, // Must be passwordHash, not password
  refreshToken: { type: String } // Must exist to save the token
});

export const User = mongoose.model("User", userSchema);