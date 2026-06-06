import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import * as bcrypt from "bcryptjs";

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("Seeding database...");

  // Clean old data
  await prisma.savedComparison.deleteMany();
  await prisma.savedCollege.deleteMany();
  await prisma.review.deleteMany();
  await prisma.cutoff.deleteMany();
  await prisma.course.deleteMany();
  await prisma.college.deleteMany();
  await prisma.user.deleteMany();

  // Create default admin / test user
  const hashedPassword = await bcrypt.hash("password123", 10);
  const user = await prisma.user.create({
    data: {
      email: "test@example.com",
      name: "Sachin Yadav",
      password: hashedPassword,
    },
  });
  console.log(`Created test user: ${user.email}`);

  // 1. IIT Bombay
  const iitb = await prisma.college.create({
    data: {
      name: "Indian Institute of Technology, Bombay",
      slug: "iit-bombay",
      location: "Powai, Mumbai, Maharashtra",
      city: "Mumbai",
      state: "Maharashtra",
      fees: 220000,
      rating: 4.8,
      logoUrl: "https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&q=80&w=200",
      bannerUrl: "https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&q=80&w=1200",
      overview: "Established in 1958, IIT Bombay is one of the premier engineering and technology institutes in India. Located in Powai, Mumbai, it boasts a scenic campus and a world-renowned faculty. IIT Bombay is highly respected for its cutting-edge research, startup incubator (SINE), and stellar campus placement statistics. It is the dream destination for top JEE rankers.",
      placementMedian: 21.8,
      placementHighest: 168.0,
      placementRate: 95.5,
      courses: {
        create: [
          { name: "B.Tech Computer Science & Engineering", duration: "4 Years", fees: 220000, intake: 120 },
          { name: "B.Tech Electrical Engineering", duration: "4 Years", fees: 220000, intake: 80 },
          { name: "B.Tech Mechanical Engineering", duration: "4 Years", fees: 220000, intake: 90 },
          { name: "M.Tech Computer Science", duration: "2 Years", fees: 90000, intake: 60 },
        ],
      },
      cutoffs: {
        create: [
          { exam: "JEE Main", courseName: "B.Tech Computer Science & Engineering", category: "General", openingRank: 1, closingRank: 60, year: 2025 },
          { exam: "JEE Main", courseName: "B.Tech Computer Science & Engineering", category: "OBC", openingRank: 5, closingRank: 35, year: 2025 },
          { exam: "JEE Main", courseName: "B.Tech Computer Science & Engineering", category: "SC", openingRank: 1, closingRank: 15, year: 2025 },
          { exam: "JEE Main", courseName: "B.Tech Electrical Engineering", category: "General", openingRank: 61, closingRank: 350, year: 2025 },
          { exam: "JEE Main", courseName: "B.Tech Mechanical Engineering", category: "General", openingRank: 351, closingRank: 1200, year: 2025 },
        ],
      },
      reviews: {
        create: [
          {
            userId: user.id,
            rating: 5,
            title: "Outstanding coding culture and placement",
            content: "IIT Bombay provides an unmatched environment. The coding culture is top-notch, and the placements are simply the best in the country. SINE helps incubate stellar startups.",
          },
          {
            userId: user.id,
            rating: 4.5,
            title: "Beautiful campus but heavy workload",
            content: "The Powai campus is beautiful, especially the lakes and hills. However, the academics are extremely rigorous, and you will face continuous assignments and quizzes.",
          },
        ],
      },
    },
  });

  // 2. BITS Pilani
  const bits = await prisma.college.create({
    data: {
      name: "Birla Institute of Technology and Science, Pilani",
      slug: "bits-pilani",
      location: "Vidya Vihar, Pilani, Rajasthan",
      city: "Pilani",
      state: "Rajasthan",
      fees: 540000,
      rating: 4.6,
      logoUrl: "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&q=80&w=200",
      bannerUrl: "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&q=80&w=1200",
      overview: "BITS Pilani is a leading private deemed university known for its flexible academic system, including its zero-attendance policy, dual-degree systems, and the Practice School (internship) program. It has produced many successful founders and has a very strong alumni network globally.",
      placementMedian: 18.2,
      placementHighest: 60.0,
      placementRate: 94.0,
      courses: {
        create: [
          { name: "B.E. Computer Science", duration: "4 Years", fees: 540000, intake: 150 },
          { name: "B.E. Electronics & Communication", duration: "4 Years", fees: 540000, intake: 120 },
          { name: "B.E. Mechanical Engineering", duration: "4 Years", fees: 540000, intake: 100 },
        ],
      },
      cutoffs: {
        create: [
          // BITSAT score converted to equivalent rank logic or represented as rank for simplicity in predictor
          { exam: "BITSAT", courseName: "B.E. Computer Science", category: "General", openingRank: 320, closingRank: 390, year: 2025 },
          { exam: "BITSAT", courseName: "B.E. Electronics & Communication", category: "General", openingRank: 290, closingRank: 320, year: 2025 },
          { exam: "BITSAT", courseName: "B.E. Mechanical Engineering", category: "General", openingRank: 240, closingRank: 280, year: 2025 },
        ],
      },
      reviews: {
        create: [
          {
            userId: user.id,
            rating: 5,
            title: "Zero attendance policy is amazing!",
            content: "The freedom at BITS is unparalleled. No attendance requirements mean you can focus on building startups, competitive programming, or hobbies. Placements are extremely good.",
          },
        ],
      },
    },
  });

  // 3. Delhi Technological University
  const dtu = await prisma.college.create({
    data: {
      name: "Delhi Technological University",
      slug: "dtu-delhi",
      location: "Rohini, New Delhi",
      city: "Delhi",
      state: "Delhi",
      fees: 219000,
      rating: 4.3,
      logoUrl: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&q=80&w=200",
      bannerUrl: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&q=80&w=1200",
      overview: "Formerly known as Delhi College of Engineering (DCE), DTU is a state public university in Delhi. It is widely acclaimed for its technical programs and strong industrial ties. DTU has a large, green campus in Rohini and offers great ROI due to excellent placements and relatively low fees.",
      placementMedian: 15.0,
      placementHighest: 82.5,
      placementRate: 88.0,
      courses: {
        create: [
          { name: "B.Tech Computer Engineering", duration: "4 Years", fees: 219000, intake: 240 },
          { name: "B.Tech Software Engineering", duration: "4 Years", fees: 219000, intake: 120 },
          { name: "B.Tech Electronics & Communication", duration: "4 Years", fees: 219000, intake: 180 },
        ],
      },
      cutoffs: {
        create: [
          { exam: "JEE Main", courseName: "B.Tech Computer Engineering", category: "General", openingRank: 2000, closingRank: 12000, year: 2025 },
          { exam: "JEE Main", courseName: "B.Tech Computer Engineering", category: "OBC", openingRank: 8000, closingRank: 35000, year: 2025 },
          { exam: "JEE Main", courseName: "B.Tech Software Engineering", category: "General", openingRank: 12001, closingRank: 16000, year: 2025 },
          { exam: "JEE Main", courseName: "B.Tech Electronics & Communication", category: "General", openingRank: 16001, closingRank: 22000, year: 2025 },
        ],
      },
      reviews: {
        create: [
          {
            userId: user.id,
            rating: 4,
            title: "Excellent placements and chill college life",
            content: "DTU is famous for its chill atmosphere. Tech companies visit in huge numbers, and DTU students get awesome software engineering packages. Faculty is decent but you mostly self-study.",
          },
        ],
      },
    },
  });

  // 4. IIM Ahmedabad
  const iima = await prisma.college.create({
    data: {
      name: "Indian Institute of Management, Ahmedabad",
      slug: "iim-ahmedabad",
      location: "Vastrapur, Ahmedabad, Gujarat",
      city: "Ahmedabad",
      state: "Gujarat",
      fees: 1250000, // Per Year
      rating: 4.9,
      logoUrl: "https://images.unsplash.com/photo-1592280771190-3e2e4d571952?auto=format&fit=crop&q=80&w=200",
      bannerUrl: "https://images.unsplash.com/photo-1592280771190-3e2e4d571952?auto=format&fit=crop&q=80&w=1200",
      overview: "Established in 1961, IIM Ahmedabad is consistently ranked as the top business school in India. It is famous for its Case Method of learning, the iconic red-brick campus designed by Louis Kahn, and high academic rigour. Its graduates are highly sought after by top global consultancies and investment banks.",
      placementMedian: 33.0,
      placementHighest: 115.0,
      placementRate: 100.0,
      courses: {
        create: [
          { name: "Post Graduate Programme in Management (PGP/MBA)", duration: "2 Years", fees: 1250000, intake: 380 },
          { name: "PGP in Food & Agri-Business Management (PGP-FABM)", duration: "2 Years", fees: 1100000, intake: 50 },
        ],
      },
      cutoffs: {
        create: [
          { exam: "CAT", courseName: "Post Graduate Programme in Management (PGP/MBA)", category: "General", openingRank: 99, closingRank: 100, year: 2025 }, // CAT is represented by percentile score (e.g. 99 to 100 percentile or corresponding rank)
          { exam: "CAT", courseName: "Post Graduate Programme in Management (PGP/MBA)", category: "OBC", openingRank: 95, closingRank: 99, year: 2025 },
        ],
      },
      reviews: {
        create: [
          {
            userId: user.id,
            rating: 5,
            title: "The Mecca of Management in India",
            content: "The level of discussion in classes is exceptional. The case study method teaches you to think like a CEO. Academic stress is high, but the learning and network are priceless.",
          },
        ],
      },
    },
  });

  // 5. FMS Delhi
  const fms = await prisma.college.create({
    data: {
      name: "Faculty of Management Studies, Delhi",
      slug: "fms-delhi",
      location: "Malka Ganj, Delhi",
      city: "Delhi",
      state: "Delhi",
      fees: 100000, // annual fee is extremely low
      rating: 4.7,
      logoUrl: "https://images.unsplash.com/photo-1498243691581-b145c3f54a5c?auto=format&fit=crop&q=80&w=200",
      bannerUrl: "https://images.unsplash.com/photo-1498243691581-b145c3f54a5c?auto=format&fit=crop&q=80&w=1200",
      overview: "Faculty of Management Studies (FMS), Delhi University is a top MBA institute widely recognized for its unbeatable return on investment (ROI). With an annual fee of just about ₹1 Lakh and average placements exceeding ₹30 LPA, it is a highly competitive school, rivaling the top IIMs.",
      placementMedian: 31.0,
      placementHighest: 58.0,
      placementRate: 100.0,
      courses: {
        create: [
          { name: "MBA (Full Time)", duration: "2 Years", fees: 100000, intake: 220 },
        ],
      },
      cutoffs: {
        create: [
          { exam: "CAT", courseName: "MBA (Full Time)", category: "General", openingRank: 98, closingRank: 100, year: 2025 },
          { exam: "CAT", courseName: "MBA (Full Time)", category: "OBC", openingRank: 90, closingRank: 97, year: 2025 },
        ],
      },
      reviews: {
        create: [
          {
            userId: user.id,
            rating: 5,
            title: "Unbelievable ROI, best in the country",
            content: "You get the exact same consulting, marketing, and finance roles as IIM ABC, but you graduate with zero debt. The campus is small, but the corporate exposure in Delhi is superb.",
          },
        ],
      },
    },
  });

  // 6. AIIMS Delhi
  const aiims = await prisma.college.create({
    data: {
      name: "All India Institute of Medical Sciences, Delhi",
      slug: "aiims-delhi",
      location: "Ansari Nagar, New Delhi",
      city: "Delhi",
      state: "Delhi",
      fees: 1628,
      rating: 4.9,
      logoUrl: "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&q=80&w=200",
      bannerUrl: "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&q=80&w=1200",
      overview: "AIIMS New Delhi is the leading medical school and public hospital in India. Established in 1956, it provides hands-on clinical exposure that is second to none, treating millions of patients annually. Entrance is via NEET, requiring a top-tier rank. Fees are negligible, subsidized by the Indian government.",
      placementMedian: 24.0,
      placementHighest: 50.0,
      placementRate: 99.0,
      courses: {
        create: [
          { name: "MBBS", duration: "5.5 Years", fees: 1628, intake: 125 },
          { name: "B.Sc Nursing", duration: "4 Years", fees: 1200, intake: 50 },
        ],
      },
      cutoffs: {
        create: [
          { exam: "NEET", courseName: "MBBS", category: "General", openingRank: 1, closingRank: 50, year: 2025 },
          { exam: "NEET", courseName: "MBBS", category: "OBC", openingRank: 15, closingRank: 250, year: 2025 },
          { exam: "NEET", courseName: "MBBS", category: "SC", openingRank: 50, closingRank: 1000, year: 2025 },
        ],
      },
      reviews: {
        create: [
          {
            userId: user.id,
            rating: 5,
            title: "The pinnacle of medical education",
            content: "The clinical exposure you get at AIIMS is simply unmatched. You see the rarest of cases. The hostels are cheap and the professors are legendary in their fields.",
          },
        ],
      },
    },
  });

  // 7. Maulana Azad Medical College
  const mamc = await prisma.college.create({
    data: {
      name: "Maulana Azad Medical College",
      slug: "mamc-delhi",
      location: "Bahadur Shah Zafar Marg, New Delhi",
      city: "Delhi",
      state: "Delhi",
      fees: 4445,
      rating: 4.5,
      logoUrl: "https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&q=80&w=200",
      bannerUrl: "https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&q=80&w=1200",
      overview: "Maulana Azad Medical College (MAMC) is a premier government medical college in New Delhi affiliated with Delhi University. Located in the heart of Delhi next to LNJP hospital, MAMC is widely recognized for its clinical practice, top research work, and producing outstanding medical practitioners.",
      placementMedian: 16.0,
      placementHighest: 35.0,
      placementRate: 97.0,
      courses: {
        create: [
          { name: "MBBS", duration: "5.5 Years", fees: 4445, intake: 250 },
        ],
      },
      cutoffs: {
        create: [
          { exam: "NEET", courseName: "MBBS", category: "General", openingRank: 51, closingRank: 350, year: 2025 },
          { exam: "NEET", courseName: "MBBS", category: "OBC", openingRank: 251, closingRank: 1200, year: 2025 },
        ],
      },
      reviews: {
        create: [
          {
            userId: user.id,
            rating: 4.5,
            title: "Superb clinical exposure in central Delhi",
            content: "Affiliated with LNJP Hospital, MAMC has massive patient footfall, giving students immense practical training. Infrastructure is historic and old, but the clinical teaching is top tier.",
          },
        ],
      },
    },
  });

  console.log("Database seeded successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
