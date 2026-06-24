export default function OnboardingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <main className="min-h-screen px-4 py-8">
      <div className="mx-auto max-w-lg">
        <div className="mb-5 flex items-center gap-2">
          <span className="text-2xl">🐾</span>
          <span className="font-display text-xl font-bold text-stone-900">WUF</span>
        </div>
        <div className="wuf-card p-6 sm:p-8">{children}</div>
      </div>
    </main>
  );
}
