import prisma from "@/lib/db";
import { hashPassword } from "@/utils/password";
import { createToken } from "@/utils/token";
import { NextResponse } from "next/server";
import z from "zod";

const RegisterRequestSchema = z.object({
  username: z
    .string()
    .min(3, "Username must be at least 3 characters long.")
    .max(50, "Username cannot exceed 50 characters."),
  email: z.string().email("Invalid email address format."),
  password: z.string().min(6, "Password must be at least 8 characters long."),
});

export async function POST(request: Request) {
  try {
    const requestJson = await request.json();

    const { username, email, password } =
      RegisterRequestSchema.parse(requestJson);

    const emailIsExist = await prisma.user.findUnique({
      where: { email: email },
    });

    if (emailIsExist) {
      return NextResponse.json(
        { message: "Email already registered." },
        { status: 409 }
      );
    }

    const usernameIsExist = await prisma.user.findUnique({
      where: { username: username },
    });

    if (usernameIsExist) {
      return NextResponse.json(
        { message: "Username already registered." },
        { status: 409 }
      );
    }

    const hashedPassword = await hashPassword(password);
    const avatarUrl = `https://api.dicebear.com/9.x/adventurer-neutral/svg?seed=${username}&size=64`;

    const newuser = await prisma.user.create({
      data: {
        username: username,
        email: email,
        passwordHash: hashedPassword,
        profilePicture: avatarUrl,
        bio: "about me",
      },
    });

    const token = await createToken({
      userId: newuser.id,
      email: newuser.email,
    });

    return NextResponse.json(
      { token: token, message: "Registration successful.", userId: newuser.id },
      { status: 201 }
    );
  } catch (error) {
    console.error("Registration  error:", error);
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

    return NextResponse.json(
      { message: "Failed to process login due to an internal server error." },
      { status: 500 }
    );
  }
}
