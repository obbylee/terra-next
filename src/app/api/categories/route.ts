import prisma from "@/lib/db";
import { NextResponse } from "next/server";
import z from "zod";

const CreateSpaceCategoryRequestSchema = z.object({
  name: z.string().min(1),
  description: z.string().nullable().optional(),
});

export async function GET(request: Request) {
  try {
    const categories = await prisma.spaceCategory.findMany();
    return NextResponse.json(categories, { status: 200 });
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
    const payload = CreateSpaceCategoryRequestSchema.parse(requestJson);

    const categoryExist = await prisma.spaceCategory.findFirst({
      where: { name: payload.name },
    });

    if (categoryExist) {
      return NextResponse.json(
        { message: "Category already exists." },
        { status: 409 }
      );
    }

    const result = await prisma.spaceCategory.create({ data: payload });

    return NextResponse.json(
      {
        message: "Category created successfully.",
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
