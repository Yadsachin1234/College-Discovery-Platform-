import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function POST(req: Request) {
  try {
    const { exam, rank, category } = await req.json();

    if (!exam || rank === undefined || !category) {
      return NextResponse.json(
        { error: "Missing required fields (exam, rank, category)" },
        { status: 400 }
      );
    }

    const numericRank = parseFloat(rank);
    if (isNaN(numericRank) || numericRank < 1) {
      return NextResponse.json(
        { error: "Rank/Score must be a positive number" },
        { status: 400 }
      );
    }

    // Fetch all cutoffs for this exam and category
    const cutoffs = await prisma.cutoff.findMany({
      where: {
        exam: { equals: exam, mode: "insensitive" },
        category: { equals: category, mode: "insensitive" },
      },
      include: {
        college: {
          select: {
            id: true,
            name: true,
            slug: true,
            location: true,
            logoUrl: true,
            rating: true,
            fees: true,
            placementMedian: true,
          },
        },
      },
    });

    const matches = cutoffs.map((cutoff) => {
      let status: "Safe" | "Moderate" | "Reach" | "Unlikely" = "Unlikely";
      let chancePercent = 0;

      const { openingRank, closingRank } = cutoff;

      // Note: for JEE Main & NEET, smaller rank is better.
      // For CAT (percentile) & BITSAT (score), higher value is better.
      const isHigherBetter = exam.toUpperCase() === "CAT" || exam.toUpperCase() === "BITSAT";

      if (isHigherBetter) {
        // Higher score/percentile is better
        if (numericRank >= closingRank) {
          status = "Safe";
          chancePercent = Math.min(99, 90 + (numericRank - closingRank) * 2);
        } else if (numericRank >= openingRank) {
          status = "Moderate";
          const range = closingRank - openingRank || 1;
          chancePercent = 50 + ((numericRank - openingRank) / range) * 40;
        } else if (numericRank >= openingRank - 5) {
          // close to opening rank
          status = "Reach";
          chancePercent = Math.max(15, 45 - (openingRank - numericRank) * 8);
        }
      } else {
        // Lower rank is better (JEE, NEET)
        if (numericRank <= openingRank) {
          status = "Safe";
          chancePercent = 95;
        } else if (numericRank <= closingRank) {
          status = "Moderate";
          const range = closingRank - openingRank || 1;
          const pos = (numericRank - openingRank) / range;
          chancePercent = Math.round(90 - pos * 40); // 50% to 90%
        } else if (numericRank <= closingRank * 1.25) {
          // up to 25% buffer
          status = "Reach";
          const excess = numericRank - closingRank;
          const maxExcess = closingRank * 0.25 || 1;
          chancePercent = Math.round(45 - (excess / maxExcess) * 35); // 10% to 45%
        }
      }

      return {
        cutoffId: cutoff.id,
        courseName: cutoff.courseName,
        openingRank,
        closingRank,
        status,
        chancePercent: Math.round(chancePercent),
        college: cutoff.college,
      };
    });

    // Filter out unlikely matches and sort by status and probability
    const filteredMatches = matches
      .filter((m) => m.status !== "Unlikely")
      .sort((a, b) => {
        // Sort order: Safe first, then Moderate, then Reach. Within same status, by chancePercent desc
        const statusWeight = { Safe: 3, Moderate: 2, Reach: 1, Unlikely: 0 };
        if (statusWeight[a.status] !== statusWeight[b.status]) {
          return statusWeight[b.status] - statusWeight[a.status];
        }
        return b.chancePercent - a.chancePercent;
      });

    return NextResponse.json({ matches: filteredMatches });
  } catch (error) {
    console.error("Predictor API error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
