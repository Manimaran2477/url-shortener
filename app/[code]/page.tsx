import { prisma } from "@/lib/db";
import { redirect } from "next/navigation";

export default async function RedirectPage({
  params,
}: {
  params: { code: string };
}) {
  const code = params.code;

  // avoid clashing with real routes:
  if (code === "code" || code === "healthz" || code === "api") {
    return (
      <div className="p-10 text-center text-xl">
        <p>Reserved path</p>
      </div>
    );
  }

  const link = await prisma.link.findUnique({ where: { code } });

  if (!link) {
    return (
      <div className="p-10 text-center text-xl">
        <p>404 — Short link not found</p>
      </div>
    );
  }

  await prisma.link.update({
    where: { code },
    data: {
      clicks: link.clicks + 1,
      lastClicked: new Date(),
    },
  });

  redirect(link.url);
}
