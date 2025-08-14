import prisma from "@/lib/db";
import { ensureUniqueSlug } from "@/utils/slug";
import { NextResponse } from "next/server";
import z from "zod";

const IdentifierSchema = z.object({
  identifier: z.string().min(1),
});

const JsonValueSchema = z.any().nullable().optional();

const UpdateSpaceRequestSchema = z.object({
  name: z.string().min(1).optional(),
  alternateNames: z.array(z.string()).optional(),
  description: z.string().nullable().optional(),
  activities: z.array(z.string()).optional(),
  historicalContext: z.string().nullable().optional(),
  architecturalStyle: z.string().nullable().optional(),
  operatingHours: JsonValueSchema,
  entranceFee: JsonValueSchema,
  contactInfo: JsonValueSchema,
  accessibility: JsonValueSchema,
  typeId: z.string().optional(),
  categoryIds: z.array(z.string()).optional(),
  featureIds: z.array(z.string()).optional(),
});

export async function GET(
  request: Request,
  { params }: { params: Promise<{ identifier: string }> }
) {
  try {
    const requestParams = await params;
    const { identifier } = IdentifierSchema.parse(requestParams);

    const space = await prisma.space.findFirst({
      where: { OR: [{ id: identifier }, { slug: identifier }] },
      include: {
        categories: { select: { name: true } },
        features: { select: { name: true } },
        submittedBy: { select: { username: true } },
        type: { select: { name: true } },
      },
    });

    if (!space) {
      return NextResponse.json(
        { message: "Space not found." },
        { status: 404 }
      );
    }

    const { categories, features, ...rest } = space;
    const formattedSpaces = {
      ...rest,
      categories: space.categories.map((category) => category.name),
      features: space.features.map((feature) => feature.name),
    };

    return NextResponse.json(formattedSpaces);
  } catch (error) {
    console.error("Error fetching spaces:", error);
    return NextResponse.json(
      {
        message: "Failed to retrieve spaces due to an internal server error.",
      },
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
    const payload = UpdateSpaceRequestSchema.parse(requestJson);

    // Find the space to update by ID or slug
    const existingSpace = await prisma.space.findFirst({
      where: {
        OR: [{ id: identifier }, { slug: identifier }],
      },
      select: { id: true, submittedById: true, name: true, typeId: true },
    });

    if (!existingSpace) {
      return NextResponse.json(
        { message: "Space not found." },
        { status: 404 }
      );
    }

    if (existingSpace.submittedById !== userData.userId) {
      return NextResponse.json(
        {
          message:
            "Forbidden: You do not have permission to update this space.",
        },
        { status: 403 }
      );
    }

    const { name, typeId, categoryIds, featureIds, ...otherSpaceData } =
      payload;

    const fieldsToUpdate: Record<string, any> = { ...otherSpaceData };

    // Check if name is provided and generate new slug
    if (name !== undefined && name !== existingSpace.name) {
      fieldsToUpdate.name = name;
      fieldsToUpdate.slug = await ensureUniqueSlug(name);
    }

    if (typeId !== undefined && typeId !== existingSpace.typeId) {
      const typeExists = await prisma.spaceType.findUnique({
        where: { id: typeId },
      });
      if (!typeExists) {
        return NextResponse.json(
          { message: `Space Type with ID '${typeId}' not found.` },
          { status: 400 }
        );
      }
      fieldsToUpdate.typeId = typeId;
    }

    if (categoryIds !== undefined) {
      if (categoryIds.length > 0) {
        const foundCategories = await prisma.spaceCategory.findMany({
          where: { id: { in: categoryIds } },
          select: { id: true },
        });
        if (foundCategories.length !== categoryIds.length) {
          const missingIds = categoryIds.filter(
            (id) => !foundCategories.some((c) => c.id === id)
          );
          return NextResponse.json(
            {
              message: `One or more Category IDs not found: ${missingIds.join(", ")}.`,
            },
            { status: 404 }
          );
        }
      }
      fieldsToUpdate.categories = { set: categoryIds.map((id) => ({ id })) };
    }

    if (featureIds !== undefined) {
      if (featureIds.length > 0) {
        const foundFeatures = await prisma.spaceFeature.findMany({
          where: { id: { in: featureIds } },
          select: { id: true },
        });
        if (foundFeatures.length !== featureIds.length) {
          const missingIds = featureIds.filter(
            (id) => !foundFeatures.some((f) => f.id === id)
          );
          return NextResponse.json(
            {
              message: `One or more Feature IDs not found: ${missingIds.join(", ")}.`,
            },
            { status: 404 }
          );
        }
      }
      fieldsToUpdate.features = { set: featureIds.map((id) => ({ id })) };
    }

    if (
      "description" in payload &&
      (payload.description === null || payload.description === undefined)
    ) {
      fieldsToUpdate.description = "";
    }

    const updatedSpace = await prisma.space.update({
      where: {
        id: existingSpace.id,
      },
      data: fieldsToUpdate,
      include: {
        categories: { select: { name: true } },
        features: { select: { name: true } },
      },
    });

    const formattedSpace = {
      ...updatedSpace,
      categories: updatedSpace.categories.map((category) => category.name),
      features: updatedSpace.features.map((feature) => feature.name),
    };

    return NextResponse.json(formattedSpace);
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      const err = error.issues.map((issue) => {
        return `Error on path "${issue.path.join(".")}": ${issue.message}`;
      });
      return NextResponse.json(
        {
          message: "Invalid request payload or identifier",
          errors: err,
        },
        { status: 400 }
      );
    } else if (error.message === "Space not found for update.") {
      return NextResponse.json(
        { message: "Space not found." },
        { status: 404 }
      );
    } else if (error.cause?.code === "23505") {
      // Unique constraint violation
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
    } else if (
      error.message.includes("Category IDs not found") ||
      error.message.includes("Feature IDs not found")
    ) {
      // Catch errors thrown during category/feature ID validation inside the transaction
      return NextResponse.json({ message: error.message }, { status: 400 });
    }

    console.error("Internal Server Error during space update:", error);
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

    const spaceToDelete = await prisma.space.findUnique({
      where: { id: identifier },
      select: { id: true, submittedById: true },
    });

    if (!spaceToDelete) {
      return NextResponse.json(
        { message: "Space not found." },
        { status: 404 }
      );
    }

    if (spaceToDelete.submittedById !== userData.userId) {
      return NextResponse.json(
        {
          message:
            "Forbidden: You do not have permission to delete this space.",
        },
        { status: 403 }
      );
    }

    await prisma.space.delete({
      where: { id: identifier },
    });

    return NextResponse.json({ message: "Space deleted successfully." });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      // Handle validation errors from Zod
      const err = error.issues.map((issue) => {
        return `Error on path "${issue.path.join(".")}": ${issue.message}`;
      });
      return NextResponse.json(
        {
          message: "Invalid identifier format",
          errors: err,
        },
        { status: 400 }
      );
    } else if (
      error.message ===
      "Failed to delete space (might have been deleted by another process)."
    ) {
      // This specific error indicates an unexpected state after initial check
      return NextResponse.json(
        { message: "Failed to delete space unexpectedly." },
        { status: 500 }
      );
    }

    console.error("Internal Server Error during space deletion:", error);
    return NextResponse.json(
      { message: "Internal server error." },
      { status: 500 }
    );
  }
}
