import { NextResponse } from "next/server";

const notFoundResponse = NextResponse.json(
  { message: "The requested path was not found." },
  { status: 404 }
);

export async function GET() {
  return notFoundResponse;
}

export async function POST() {
  return notFoundResponse;
}

export async function PUT() {
  return notFoundResponse;
}

export async function DELETE() {
  return notFoundResponse;
}
