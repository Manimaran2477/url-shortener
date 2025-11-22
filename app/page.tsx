"use client";

import { useEffect, useState } from "react";

type LinkItem = {
  id: string;
  code: string;
  url: string;
  clicks: number;
  lastClicked: string | null;
  createdAt: string;
};

export default function Dashboard() {
  const [links, setLinks] = useState<LinkItem[]>([]);
  const [url, setUrl] = useState("");
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function loadLinks() {
    try {
      const res = await fetch("/api/links");

      if (!res.ok) {
        // we just set UI error, no console.error to avoid red overlay
        setError("Failed to load links");
        return;
      }

      const data: LinkItem[] = await res.json();
      setLinks(data);
    } catch {
      setError("Failed to load links");
    }
  }

  useEffect(() => {
    loadLinks();
  }, []);

  const baseUrl =
    typeof window !== "undefined"
      ? window.location.origin
      : process.env.NEXT_PUBLIC_BASE_URL || "";

  async function createLink(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const res = await fetch("/api/links", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url, code }),
      });

      if (!res.ok) {
        const errBody = await res.json().catch(() => ({}));
        setError(errBody.error || "Something went wrong");
        setLoading(false);
        return;
      }

      setUrl("");
      setCode("");
      setSuccess("Short link created successfully!");
      await loadLinks();
    } catch {
      setError("Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  async function deleteLink(code: string) {
    try {
      await fetch(`/api/links/${code}`, { method: "DELETE" });
      await loadLinks();
    } catch {
      setError("Failed to delete link");
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b bg-white">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-2xl font-extrabold tracking-tight">
            Mini Bitly
          </h1>
          <a
            href="/healthz"
            className="text-sm text-gray-600 underline hover:text-gray-900"
          >
            Healthcheck
          </a>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-6 space-y-6">
        <section className="bg-white rounded-xl shadow-sm p-4 sm:p-6">
          <h2 className="text-lg font-bold mb-3">Create a short link</h2>

          <form onSubmit={createLink} className="space-y-3">
            <div>
              <label className="block text-sm font-semibold mb-1">
                Long URL
              </label>
              <input
                className="w-full border rounded-lg px-3 py-2 text-sm outline-none focus:ring focus:ring-blue-200"
                placeholder="https://example.com/very/long/url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-semibold mb-1">
                Custom code (6–8 alphanumeric)
              </label>
              <input
                className="w-full border rounded-lg px-3 py-2 text-sm outline-none focus:ring focus:ring-blue-200"
                placeholder="mycode"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                required
              />
            </div>

            {error && <p className="text-sm text-red-600">{error}</p>}
            {success && <p className="text-sm text-green-600">{success}</p>}

            <button
              disabled={loading}
              className="w-full sm:w-auto inline-flex items-center justify-center px-4 py-2 rounded-lg text-sm font-semibold bg-blue-600 text-white disabled:opacity-60"
            >
              {loading ? "Creating..." : "Create Short Link"}
            </button>
          </form>
        </section>

        <section className="bg-white rounded-xl shadow-sm p-4 sm:p-6">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-bold">All links</h2>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="border-b bg-gray-100">
                  <th className="p-2 text-left">Short code</th>
                  <th className="p-2 text-left">Target URL</th>
                  <th className="p-2 text-left">Clicks</th>
                  <th className="p-2 text-left">Last clicked</th>
                  <th className="p-2 text-left">Actions</th>
                </tr>
              </thead>
              <tbody>
                {(!links || links.length === 0) && (
                  <tr>
                    <td colSpan={5} className="p-3 text-center text-gray-500">
                      No links yet. Create one above!
                    </td>
                  </tr>
                )}

                {links?.map((link) => (
                  <tr key={link.id} className="border-b last:border-0">
                    <td className="p-2 align-top">
                      <a
                        href={`${baseUrl}/${link.code}`}
                        target="_blank"
                        className="font-semibold text-blue-600 underline"
                      >
                        {link.code}
                      </a>
                    </td>
                    <td className="p-2 align-top break-all">{link.url}</td>
                    <td className="p-2 align-top">{link.clicks}</td>
                    <td className="p-2 align-top">
                      {link.lastClicked
                        ? new Date(link.lastClicked).toLocaleString()
                        : "Never"}
                    </td>
                    <td className="p-2 align-top">
                      <button
                        onClick={() => deleteLink(link.code)}
                        className="text-xs text-red-600 underline"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}
