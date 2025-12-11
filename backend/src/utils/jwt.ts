import jwt from "jsonwebtoken";

// Define the payload interface for better type safety
interface TokenPayload {
  id: string;
}

// Function to create a short-lived Access Token (e.g., 15 minutes)
export const createAccessToken = (id: string) => {
  // Changed { userId } to { id } so it matches your controller's "decoded.id"
  return jwt.sign({ id }, process.env.ACCESS_TOKEN_SECRET as string, {
    expiresIn: "15m",
  });
};

// Function to create a long-lived Refresh Token (e.g., 7 days)
export const createRefreshToken = (id: string) => {
  return jwt.sign({ id }, process.env.REFRESH_TOKEN_SECRET as string, {
    expiresIn: "7d",
  });
};

// Function to verify the Refresh Token (This was missing!)
export const verifyRefreshToken = (token: string) => {
  try {
    const decoded = jwt.verify(token, process.env.REFRESH_TOKEN_SECRET as string) as TokenPayload;
    return decoded;
  } catch (error) {
    throw new Error("Invalid Refresh Token");
  }
};