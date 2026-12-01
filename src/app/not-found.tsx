import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="grid h-dvh place-items-center p-6 text-center">
      <div>
        <h1 className="font-display mb-3 text-3xl font-bold [font-stretch:125%]">Set not found</h1>
        <p className="mb-6 text-text-2">That studio set doesn’t exist.</p>
        <Link href="/studios" className="cta px-5 py-3">
          See all studios
        </Link>
      </div>
    </main>
  );
}
