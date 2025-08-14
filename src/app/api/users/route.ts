import prisma from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        username: true,
        email: true,
        profilePicture: true,
        bio: true,
      },
    });

    return NextResponse.json(users);
  } catch (error) {
    console.error("Error retrieving users:", error);
    return NextResponse.json(
      {
        message: "Failed to retrieve users due to an internal server error.",
      },
      { status: 500 }
    );
  }
}
