import { prisma } from "@/lib/db";

export async function GET(
  req: Request,
  { params }: { params: { code: string } }
) {
  const link = await prisma.link.findUnique({
    where: { code: params.code },
  });

  if (!link) return new Response("Not found", { status: 404 });

  return Response.json(link);
}

export async function DELETE(
  req: Request,
  { params }: { params: { code: string } }
) {
  const link = await prisma.link.findUnique({
    where: { code: params.code },
  });

  if (!link) return new Response("Not found", { status: 404 });

  await prisma.link.delete({
    where: { code: params.code },
  });

  return Response.json({ deleted: true });
}
