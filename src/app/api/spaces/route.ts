import prisma from "@/lib/db";
import { ensureUniqueSlug } from "@/utils/slug";
import { NextResponse } from "next/server";
import z from "zod";

const JsonValueSchema = z.any().nullable().optional();

const CreateSpaceRequestSchema = z.object({
  name: z.string().min(1),
  alternateNames: z.array(z.string()).optional(),
  description: z.string().nullable().optional(),
  activities: z.array(z.string()).optional(),
  historicalContext: z.string().nullable().optional(),
  architecturalStyle: z.string().nullable().optional(),
  operatingHours: JsonValueSchema,
  entranceFee: JsonValueSchema,
  contactInfo: JsonValueSchema,
  accessibility: JsonValueSchema,
  typeId: z.string(),
  categoryIds: z.array(z.string()).optional(),
  featureIds: z.array(z.string()).optional(),
});

export async function GET(request: Request) {
  try {
    const spaces = await prisma.space.findMany({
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

    return NextResponse.json(formattedSpaces);
  } catch (error) {
    console.error("Error fetching spaces:", error);
    return NextResponse.json(
      { message: "Failed to retrieve spaces due to an internal server error." },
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
    const payload = CreateSpaceRequestSchema.parse(requestJson);

    const { name, typeId, categoryIds, featureIds, ...spaceData } = payload;

    const typeExist = await prisma.spaceType.findUnique({
      where: { id: typeId },
    });

    if (!typeExist) {
      return NextResponse.json(
        { message: `Space Type with ID '${typeId}' not found.` },
        { status: 404 }
      );
    }

    if (categoryIds && categoryIds.length > 0) {
      const foundCategories = await prisma.spaceCategory.findMany({
        where: { id: { in: categoryIds } },
        select: { id: true },
      });
      if (foundCategories.length !== categoryIds.length) {
        const foundIds = new Set(foundCategories.map((c) => c.id));
        const missingIds = categoryIds.filter((id) => !foundIds.has(id));
        return NextResponse.json(
          {
            message: `One or more Category IDs not found: ${missingIds.join(", ")}.`,
          },
          { status: 404 }
        );
      }
    }

    if (featureIds && featureIds.length > 0) {
      const foundFeatures = await prisma.spaceFeature.findMany({
        where: { id: { in: featureIds } },
        select: { id: true },
      });
      if (foundFeatures.length !== featureIds.length) {
        const foundIds = new Set(foundFeatures.map((f) => f.id));
        const missingIds = featureIds.filter((id) => !foundIds.has(id));
        return NextResponse.json(
          {
            message: `One or more Feature IDs not found: ${missingIds.join(", ")}.`,
          },
          { status: 404 }
        );
      }
    }

    const slug = await ensureUniqueSlug(name);

    const space = await prisma.space.create({
      data: {
        name,
        slug,
        ...spaceData,
        description: spaceData.description || "",
        submittedBy: {
          connect: { id: userData.userId },
        },
        type: {
          connect: { id: typeId },
        },
        categories: {
          connect: categoryIds?.map((id) => ({ id })) || [],
        },
        features: {
          connect: featureIds?.map((id) => ({ id })) || [],
        },
      },
      include: {
        categories: { select: { name: true } },
        features: { select: { name: true } },
      },
    });

    const formattedSpace = {
      ...space,
      categories: space.categories.map((category) => category.name),
      features: space.features.map((feature) => feature.name),
    };

    return NextResponse.json(formattedSpace, { status: 201 });
  } catch (error: any) {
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
    } else if (error.cause?.code === "23505") {
      const constraintName = error.cause.constraint;
      if (constraintName === "space_slug_unique") {
        return NextResponse.json(
          {
            message: "Space with this name already exists (slug conflict).",
          },
          { status: 409 }
        );
      }
      return NextResponse.json(
        { message: "A unique constraint was violated." },
        { status: 409 }
      );
    }

    console.error("Internal Server Error during space creation:", error);
    return NextResponse.json(
      { message: "Internal server error." },
      { status: 500 }
    );
  }
}
