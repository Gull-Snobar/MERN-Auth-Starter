import { Request, Response, Router } from "express";
import jwt from "jsonwebtoken";
import { User } from "../models/User"; // Your Mongoose User model


export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    // 1. Find user by email
    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ message: "Invalid credentials" });

    // 2. Verify password (assuming bcrypt)
    const isMatch = await user.comparePassword(password);
    if (!isMatch) return res.status(401).json({ message: "Invalid credentials" });

    // 3. Create JWT token
    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET || "SECRET_KEY",
      { expiresIn: "1d" } // 1 day
    );

    // 4. Set cookie (HTTP-only, 1 day)
    res.cookie("token", token, {
      httpOnly: true,                       // cannot be accessed by JS
      maxAge: 24 * 60 * 60 * 1000,          // 1 day in milliseconds
      secure: process.env.NODE_ENV === "production", // HTTPS only in prod
      sameSite: "lax",                 // CSRF protection
    });

    // 5. Send response
    res.json({ message: "Login successful", user: { id: user._id, name: user.name, role: user.role } });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

export default Router;