export default function AdminLoginLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Login page gets a clean layout — no sidebar
  return <>{children}</>;
}
