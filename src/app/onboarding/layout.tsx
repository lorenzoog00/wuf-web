export default function OnboardingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <main className="mx-auto max-w-lg p-6">{children}</main>;
}
