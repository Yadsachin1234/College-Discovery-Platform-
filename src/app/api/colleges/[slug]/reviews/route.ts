import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { rating, title, content } = await req.json();

    if (!rating || !title || !content) {
      return NextResponse.json(
        { error: "Missing review fields (rating, title, content)" },
        { status: 400 }
      );
    }

    const numericRating = parseFloat(rating);
    if (isNaN(numericRating) || numericRating < 1 || numericRating > 5) {
      return NextResponse.json(
        { error: "Rating must be a number between 1 and 5" },
        { status: 400 }
      );
    }

    // Find the college
    const college = await prisma.college.findUnique({
      where: { slug },
      select: { id: true },
    });

    if (!college) {
      return NextResponse.json({ error: "College not found" }, { status: 404 });
    }

    // Create the review
    const review = await prisma.review.create({
      data: {
        rating: numericRating,
        title,
        content,
        collegeId: college.id,
        userId: user.id,
      },
      include: {
        user: {
          select: { name: true },
        },
      },
    });

    // Recalculate college average rating
    const aggregate = await prisma.review.aggregate({
      where: { collegeId: college.id },
      _avg: { rating: true },
    });

    if (aggregate._avg.rating !== null) {
      // Update college rating
      await prisma.college.update({
        where: { id: college.id },
        data: {
          rating: parseFloat(aggregate._avg.rating.toFixed(1)),
        },
      });
    }

    return NextResponse.json({ review }, { status: 201 });
  } catch (error) {
    console.error("Submit review API error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
