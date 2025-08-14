import prisma from "@/lib/db";
import { NextResponse } from "next/server";
import z from "zod";

const paramSchema = z.object({
  id: z.string().min(1, "ID is required"),
});

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const requestParams = await params;
    const parsedParams = paramSchema.safeParse(requestParams);

    if (!parsedParams.success) {
      const err = parsedParams.error.issues.map((issue) => {
        return `Error on path "${issue.path.join(".")}": ${issue.message}`;
      });
      return NextResponse.json(
        {
          message: "Invalid request parameters.",
          errors: err,
        },
        { status: 400 }
      );
    }

    const { id: userId } = parsedParams.data;

    const user = await prisma.user.findFirst({
      where: { OR: [{ email: userId }, { username: userId }] },
      select: { id: true },
    });

    if (!user) {
      return NextResponse.json({ message: "User not found." }, { status: 404 });
    }

    const spaces = await prisma.space.findMany({
      where: { submittedById: user.id },
      include: {
        categories: { select: { name: true } },
        features: { select: { name: true } },
        submittedBy: { select: { username: true } },
        type: { select: { name: true } },
      },
    });

    const formattedSpaces = spaces.map((space) => {
      return {
        ...space,
        categories: space.categories.map((category) => category.name),
        features: space.features.map((feature) => feature.name),
      };
    });

    return NextResponse.json({ data: formattedSpaces });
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
