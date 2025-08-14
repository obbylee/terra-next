import prisma from "@/lib/db";
import { verifyPassword } from "@/utils/password";
import { createToken } from "@/utils/token";
import { NextResponse } from "next/server";
import z from "zod";

const LoginRequestSchema = z.object({
  identifier: z.string(),
  password: z.string().min(6),
});

export async function POST(request: Request) {
  try {
    const requestJson = await request.json();

    const payload = LoginRequestSchema.parse(requestJson);

    const user = await prisma.user.findFirst({
      where: {
        OR: [{ email: payload.identifier }, { username: payload.identifier }],
      },
    });

    if (!user) {
      return NextResponse.json(
        { message: "Invalid email or password." },
        { status: 403 }
      );
    }

    const credentials = await verifyPassword(
      payload.password,
      user.passwordHash
    );

    if (!credentials) {
      return NextResponse.json(
        { message: "Invalid email or password." },
        { status: 403 }
      );
    }

    const token = await createToken({ userId: user.id, email: user.email });

    return NextResponse.json(
      {
        token: token,
        message: "Login successful.",
        userId: user.email,
      },
      { status: 200 }
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      const err = error.issues.map((issue) => {
        return `Error on path "${issue.path.join(".")}": ${issue.message}`;
      });

      return NextResponse.json(
        {
          message: "Invalid request payload",
          errors: err,
        },
        { status: 400 }
      );
    }

    console.error("Internal Server Error during login:", error);
    return NextResponse.json(
      { message: "Internal server error." },
      { status: 500 }
    );
  }
}
