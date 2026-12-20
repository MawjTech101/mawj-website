import type { Metadata } from "next";
import { Codes } from "@/components/admin/codes/Codes";

export const metadata: Metadata = { title: "Codes" };

export default function CodesPage() {
  return <Codes />;
}
