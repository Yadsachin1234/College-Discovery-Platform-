import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

// GET saved colleges list
export async function GET() {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const savedColleges = await prisma.savedCollege.findMany({
      where: { userId: user.id },
      include: {
        college: {
          select: {
            id: true,
            name: true,
            slug: true,
            logoUrl: true,
            fees: true,
            rating: true,
            city: true,
            state: true,
            placementMedian: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ savedColleges });
  } catch (error) {
    console.error("Fetch saved colleges API error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// POST toggle saved college
export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { collegeId } = await req.json();
    if (!collegeId) {
      return NextResponse.json({ error: "Missing collegeId" }, { status: 400 });
    }

    const parsedCollegeId = parseInt(collegeId);

    // Check if already saved
    const existing = await prisma.savedCollege.findUnique({
      where: {
        userId_collegeId: {
          userId: user.id,
          collegeId: parsedCollegeId,
        },
      },
    });

    if (existing) {
      // Remove it
      await prisma.savedCollege.delete({
        where: {
          userId_collegeId: {
            userId: user.id,
            collegeId: parsedCollegeId,
          },
        },
      });
      return NextResponse.json({ message: "Shortlist removed", saved: false });
    } else {
      // Save it
      await prisma.savedCollege.create({
        data: {
          userId: user.id,
          collegeId: parsedCollegeId,
        },
      });
      return NextResponse.json({ message: "Shortlist added", saved: true });
    }
  } catch (error) {
    console.error("Toggle saved college API error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
