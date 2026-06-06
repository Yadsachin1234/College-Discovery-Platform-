import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

// GET saved comparisons
export async function GET() {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const savedComparisons = await prisma.savedComparison.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
    });

    // Populate college details for each saved comparison
    const populatedComparisons = await Promise.all(
      savedComparisons.map(async (comp) => {
        const colleges = await prisma.college.findMany({
          where: { id: { in: comp.collegeIds } },
          select: {
            id: true,
            name: true,
            slug: true,
            logoUrl: true,
            fees: true,
            rating: true,
            city: true,
            state: true,
          },
        });
        return {
          ...comp,
          colleges,
        };
      })
    );

    return NextResponse.json({ savedComparisons: populatedComparisons });
  } catch (error) {
    console.error("Fetch saved comparisons API error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// POST save a comparison
export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { name, collegeIds } = await req.json();

    if (!name || !collegeIds || !Array.isArray(collegeIds) || collegeIds.length === 0) {
      return NextResponse.json(
        { error: "Missing name or collegeIds list" },
        { status: 400 }
      );
    }

    // Save
    const comparison = await prisma.savedComparison.create({
      data: {
        name,
        collegeIds: collegeIds.map((id) => parseInt(id)),
        userId: user.id,
      },
    });

    return NextResponse.json({ comparison }, { status: 201 });
  } catch (error) {
    console.error("Save comparison API error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// DELETE a saved comparison
export async function DELETE(req: Request) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "Missing comparison ID" }, { status: 400 });
    }

    const parsedId = parseInt(id);

    // Verify ownership
    const existing = await prisma.savedComparison.findUnique({
      where: { id: parsedId },
    });

    if (!existing || existing.userId !== user.id) {
      return NextResponse.json({ error: "Comparison not found" }, { status: 404 });
    }

    // Delete
    await prisma.savedComparison.delete({
      where: { id: parsedId },
    });

    return NextResponse.json({ message: "Comparison deleted successfully" });
  } catch (error) {
    console.error("Delete comparison API error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
