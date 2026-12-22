import type { Metadata } from "next";

export const metadata: Metadata = { title: "Digest" };

export default function DigestPage() {
  return (
    <section className="flex flex-1 flex-col px-6 max-w-3xl mx-auto w-full">
      <div className="flex flex-col items-center gap-4 mb-6">Digest</div>
    </section>
  );
}
