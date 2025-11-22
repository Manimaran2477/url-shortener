import prisma from "@/lib/db";
import { validateUrl, CODE_REGEX } from "@/lib/validators";

export async function POST(req: Request) {
  try {
    const { url, code } = await req.json();

    if (!url || !code) {
      return new Response(
        JSON.stringify({ error: "URL and code are required" }),
        { status: 400 }
      );
    }

    if (!validateUrl(url)) {
      return new Response(
        JSON.stringify({ error: "Invalid URL" }),
        { status: 400 }
      );
    }

    if (!CODE_REGEX.test(code)) {
      return new Response(
        JSON.stringify({
          error: "Code must be 6–8 characters, letters and numbers only",
        }),
        { status: 400 }
      );
    }

    const exists = await prisma.link.findUnique({ where: { code } });
    if (exists) {
      return new Response(
        JSON.stringify({ error: "Code already exists" }),
        { status: 409 }
      );
    }

    const link = await prisma.link.create({
      data: { url, code },
    });

    return Response.json(link);
  } catch (err) {
    console.error(err);
    return new Response("Server error", { status: 500 });
  }
}

export async function GET() {
  const links = await prisma.link.findMany({
    orderBy: { createdAt: "desc" },
  });

  return Response.json(links);
}
