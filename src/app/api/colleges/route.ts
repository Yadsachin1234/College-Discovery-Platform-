import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search") || "";
    const state = searchParams.get("state") || "";
    const stream = searchParams.get("stream") || "";
    const minFees = parseFloat(searchParams.get("minFees") || "0");
    const maxFees = parseFloat(searchParams.get("maxFees") || "999999999");
    const minRating = parseFloat(searchParams.get("minRating") || "0");
    const sortBy = searchParams.get("sortBy") || "rating_desc";
    
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const skip = (page - 1) * limit;

    // Build Prisma query filters
    const where: any = {
      AND: [
        {
          OR: [
            { name: { contains: search, mode: "insensitive" } },
            { city: { contains: search, mode: "insensitive" } },
            { state: { contains: search, mode: "insensitive" } },
          ],
        },
        { fees: { gte: minFees, lte: maxFees } },
        { rating: { gte: minRating } },
      ],
    };

    if (state) {
      where.AND.push({ state: { equals: state, mode: "insensitive" } });
    }

    // Filter by stream (Engineering, Management, Medical) based on course naming
    if (stream) {
      let courseKeywords: string[] = [];
      if (stream.toLowerCase() === "engineering") {
        courseKeywords = ["B.Tech", "B.E.", "M.Tech", "Engineering"];
      } else if (stream.toLowerCase() === "management") {
        courseKeywords = ["MBA", "PGP", "Management"];
      } else if (stream.toLowerCase() === "medical") {
        courseKeywords = ["MBBS", "Nursing", "Medical", "B.Sc Nursing"];
      }

      if (courseKeywords.length > 0) {
        where.AND.push({
          courses: {
            some: {
              OR: courseKeywords.map((kw) => ({
                name: { contains: kw, mode: "insensitive" },
              })),
            },
          },
        });
      }
    }

    // Determine sorting
    let orderBy: any = {};
    if (sortBy === "rating_desc") {
      orderBy = { rating: "desc" };
    } else if (sortBy === "fees_asc") {
      orderBy = { fees: "asc" };
    } else if (sortBy === "fees_desc") {
      orderBy = { fees: "desc" };
    } else if (sortBy === "placement_desc") {
      orderBy = { placementMedian: "desc" };
    } else {
      orderBy = { rating: "desc" };
    }

    // Fetch data and count in parallel
    const [colleges, totalCount] = await Promise.all([
      prisma.college.findMany({
        where,
        orderBy,
        skip,
        take: limit,
        include: {
          _count: {
            select: { courses: true, reviews: true },
          },
        },
      }),
      prisma.college.count({ where }),
    ]);

    // Extract unique states for frontend filters
    const allColleges = await prisma.college.findMany({
      select: { state: true },
    });
    const states = Array.from(new Set(allColleges.map((c) => c.state))).sort();

    return NextResponse.json({
      colleges,
      pagination: {
        page,
        limit,
        totalCount,
        totalPages: Math.ceil(totalCount / limit),
      },
      states,
    });
  } catch (error) {
    console.error("Fetch colleges API error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
