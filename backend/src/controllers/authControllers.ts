import { Request, Response } from "express";
import bcrypt from "bcryptjs"; // Recommendation: Use 'bcryptjs' if 'bcrypt' gives installation errors
import jwt from "jsonwebtoken";
// CHECK THIS PATH: Make sure your file is actually named 'User.ts' inside models.
// If it is named 'user.model.ts', change this to "../models/user.model"
import { User } from "../models/User"; 
import { createAccessToken, createRefreshToken } from "../utils/jwt";

// REGISTER
export const register = async (req: Request, res: Response) => {
  try {
    const { name, email, password } = req.body;

    // VALIDATION: Ensure fields exist before checking DB
    if (!name || !email || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const exists = await User.findOne({ email });
    if (exists)
      return res.status(400).json({ message: "Email already exists" });

    const hash = await bcrypt.hash(password, 10);

    await User.create({
      name,
      email,
      passwordHash: hash,
    });

    res.json({ message: "User registered successfully" });
  } catch (err) {
    console.error("Register Error:", err); // Log the error to see it in terminal
    res.status(500).json({ message: "Server error" });
  }
};

// LOGIN
export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    const user: any = await User.findOne({ email });
    if (!user)
      return res.status(400).json({ message: "Invalid credentials" });

    const match = await bcrypt.compare(password, user.passwordHash);
    if (!match)
      return res.status(400).json({ message: "Invalid credentials" });

    // FIX: Passing user._id.toString() is safer for TypeScript
    const accessToken = createAccessToken(user._id.toString());
    const refreshToken = createRefreshToken(user._id.toString());

    user.refreshToken = refreshToken;
    await user.save();

    res.cookie("jid", refreshToken, {
      httpOnly: true,
      secure: false, // Set to true if you are using HTTPS
      sameSite: "lax",
    });

    res.json({ accessToken });
  } catch (err) {
    console.error("Login Error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// REFRESH TOKEN
export const refreshToken = async (req: Request, res: Response) => {
  const token = req.cookies.jid;

  if (!token)
    return res.status(401).json({ message: "No refresh token provided" });

  // FIX: Added 'as string' to secret to satisfy TypeScript
  jwt.verify(
    token,
    process.env.REFRESH_TOKEN_SECRET as string,
    async (err: any, decoded: any) => {
      if (err)
        return res.status(403).json({ message: "Invalid refresh token" });

      // FIX: Ensure we are using the 'userId' key we set in jwt.ts
      const user: any = await User.findById(decoded.userId);

      if (!user || user.refreshToken !== token)
        return res.status(403).json({ message: "Refresh token expired" });

      const newAccessToken = createAccessToken(user._id.toString());
      const newRefreshToken = createRefreshToken(user._id.toString());

      user.refreshToken = newRefreshToken;
      await user.save();

      res.cookie("jid", newRefreshToken, {
        httpOnly: true,
        secure: false,
        sameSite: "lax",
      });

      res.json({ accessToken: newAccessToken });
    }
  );
};

// LOGOUT
export const logout = async (req: Request, res: Response) => {
  res.clearCookie("jid");
  res.json({ message: "Logged out" });
};