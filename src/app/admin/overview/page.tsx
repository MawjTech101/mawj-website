import type { Metadata } from "next";
import { Overview } from "@/components/admin/overview/Overview";

export const metadata: Metadata = { title: "Overview" };

export default function OverviewPage() {
  return <Overview />;
}
