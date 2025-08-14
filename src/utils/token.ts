import { JWTPayload, SignJWT, jwtVerify } from "jose";

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "your_super_secret_jwt_key"
);

interface TokenPayload extends JWTPayload {
  userId: string;
  email: string;
}

export const createToken = async (payload: TokenPayload): Promise<string> => {
  const token = await new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" }) // Set the signing algorithm
    .setIssuedAt() // Set the time the token was issued
    .setExpirationTime("2h") // Set the expiration time to 2 hours
    .sign(JWT_SECRET); // Sign the token with your secret key

  return token;
};

export const validateToken = async (
  token: string
): Promise<TokenPayload | null> => {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);
    return payload as TokenPayload;
  } catch (error) {
    console.error("JWT validation failed:", error);
    return null;
  }
};
