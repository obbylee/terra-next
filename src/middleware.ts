import { NextResponse, type NextRequest } from "next/server";
import { validateToken } from "./utils/token";

export async function middleware(request: NextRequest) {
  if (request.method === "GET") {
    return NextResponse.next();
  }

  const authHeader = request.headers.get("Authorization");

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return NextResponse.json(
      {
        message:
          "Authentication required: Invalid or missing Authorization header.",
      },
      { status: 401 }
    );
  }

  const token = authHeader.split(" ")[1];

  try {
    const payload: { userId: string; email: string } | null =
      await validateToken(token);

    if (!payload) {
      return NextResponse.json({ message: "Invalid token." }, { status: 401 });
    }

    const modifiedRequestHeaders = new Headers(request.headers);

    modifiedRequestHeaders.set(
      "x-user-data",
      JSON.stringify({
        userId: payload.userId,
        email: payload.email,
      })
    );

    return NextResponse.next({
      request: {
        headers: modifiedRequestHeaders,
      },
    });
  } catch (error) {
    console.error("Token validation failed", error);
    return NextResponse.json({ message: "Invalid token." }, { status: 401 });
  }
}

export const config = {
  matcher: [
    "/api/categories/:path*",
    "/api/features/:path*",
    "/api/types/:path*",
    "/api/spaces/:path*",
  ],
};
