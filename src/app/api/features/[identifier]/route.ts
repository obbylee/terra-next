import prisma from "@/lib/db";
import { NextResponse } from "next/server";
import z from "zod";

const IdentifierSchema = z.object({
  identifier: z.string().min(1),
});

const UpdateSpaceCategoryRequestSchema = z.object({
  name: z.string().min(1).optional(),
  description: z.string().nullable().optional(),
});

export async function GET(
  request: Request,
  { params }: { params: Promise<{ identifier: string }> }
) {
  try {
    const requestParams = await params;
    const { identifier } = IdentifierSchema.parse(requestParams);

    const feature = await prisma.spaceFeature.findUnique({
      where: { id: identifier },
    });
    if (!feature) {
      return NextResponse.json(
        { message: "Feature not found." },
        { status: 404 }
      );
    }

    return NextResponse.json(feature);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { message: "Invalid identifier." },
        { status: 400 }
      );
    }

    console.error("Failed to fetch feature", error);
    return NextResponse.json(
      { message: "Internal server error." },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ identifier: string }> }
) {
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

    const requestParams = await params;
    const { identifier } = IdentifierSchema.parse(requestParams);

    const requestJson = await request.json();
    const payload = UpdateSpaceCategoryRequestSchema.parse(requestJson);

    const existingFeature = await prisma.spaceFeature.findUnique({
      where: { id: identifier },
    });

    if (!existingFeature) {
      return NextResponse.json(
        { message: "Feature not found." },
        { status: 404 }
      );
    }

    const updatedFeature = await prisma.spaceFeature.update({
      where: { id: identifier },
      data: payload,
    });

    return NextResponse.json({
      message: "Feature updated successfully.",
      data: updatedFeature,
    });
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

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ identifier: string }> }
) {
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

    const requestParams = await params;
    const { identifier } = IdentifierSchema.parse(requestParams);

    const feature = await prisma.spaceFeature.findUnique({
      where: { id: identifier },
    });

    if (!feature) {
      return NextResponse.json(
        { message: "Feature not found." },
        { status: 404 }
      );
    }

    const result = await prisma.spaceFeature.delete({
      where: { id: identifier },
    });

    return NextResponse.json({
      message: "Feature deleted successfully.",
      data: result,
    });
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
