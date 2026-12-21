import type { Metadata } from "next";
import { Texts } from "@/components/admin/texts/Texts";

export const metadata: Metadata = { title: "Texts" };

export default function TextsPage() {
  return <Texts />;
}
