import jwt from "jsonwebtoken";

// The payload shape for decoding tokens safely
interface TokenPayload {
  id: string;
}

// Create a short-lived Access Token (usually 10–15 minutes)
// Only store what you actually need for authorization → user ID.
export const createAccessToken = (id: string): string => {
  return jwt.sign(
    { id }, // token payload
    process.env.ACCESS_TOKEN_SECRET as string, // secret key
    { expiresIn: "15m" }
  );
};

// Create a long-lived Refresh Token (usually days or weeks)
export const createRefreshToken = (id: string): string => {
  return jwt.sign(
    { id },
    process.env.REFRESH_TOKEN_SECRET as string,
    { expiresIn: "7d" }
  );
};

// Verifies a refresh token and returns the decoded payload
export const verifyRefreshToken = (token: string): TokenPayload => {
  try {
    const decoded = jwt.verify(
      token,
      process.env.REFRESH_TOKEN_SECRET as string
    ) as TokenPayload;

    return decoded;
  } catch (err) {
    throw new Error("Invalid Refresh Token");
  }
};
