import prisma from "@/lib/db";
import { NextResponse } from "next/server";
import z from "zod";

const CreateSpaceFeatureRequestSchema = z.object({
  name: z.string().min(1),
  description: z.string().nullable().optional(),
});

export async function GET(request: Request) {
  try {
    const features = await prisma.spaceFeature.findMany();
    return NextResponse.json(features, { status: 200 });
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
    const payload = CreateSpaceFeatureRequestSchema.parse(requestJson);

    const featureExist = await prisma.spaceFeature.findFirst({
      where: { name: payload.name },
    });

    if (featureExist) {
      return NextResponse.json(
        { message: "Feature already exists." },
        { status: 409 }
      );
    }

    const result = await prisma.spaceFeature.create({ data: payload });

    return NextResponse.json(
      {
        message: "Feature created successfully.",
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
