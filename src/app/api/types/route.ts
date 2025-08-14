import prisma from "@/lib/db";
import { NextResponse } from "next/server";
import z from "zod";

const CreateSpaceTypeRequestSchema = z.object({
  name: z.string().min(1),
  description: z.string().nullable().optional(),
});

export async function GET(request: Request) {
  try {
    const spaceTypes = await prisma.spaceType.findMany();
    return NextResponse.json(spaceTypes, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      { message: "Internal server error." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const userDataHeader = request.headers.get("x-user-data");

    if (!userDataHeader) {
      return NextResponse.json(
        { message: "Authentication failed." },
        { status: 401 }
      );
    }

    const userData: { userId: string; email: string } =
      JSON.parse(userDataHeader);

    const user = await prisma.user.findUnique({
      where: { id: userData.userId },
    });

    if (!user) {
      return NextResponse.json({ message: "User not found." }, { status: 401 });
    }

    const requestJson = await request.json();
    const payload = CreateSpaceTypeRequestSchema.parse(requestJson);

    const typeExist = await prisma.spaceType.findFirst({
      where: { name: payload.name },
    });

    if (typeExist) {
      return NextResponse.json(
        { message: "Space Type already exists." },
        { status: 409 }
      );
    }

    const result = await prisma.spaceType.create({ data: payload });

    return NextResponse.json(
      {
        message: "Space Type created successfully.",
        data: result,
      },
      { status: 201 }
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
    console.error("Internal Server Error:", error);
    return NextResponse.json(
      { message: "Internal server error." },
      { status: 500 }
    );
  }
}
