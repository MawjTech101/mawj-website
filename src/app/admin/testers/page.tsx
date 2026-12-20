import type { Metadata } from "next";
import { Testers } from "@/components/admin/testers/Testers";

export const metadata: Metadata = { title: "Testers" };

export default function TestersPage() {
  return <Testers />;
}
