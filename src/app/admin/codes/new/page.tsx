import type { Metadata } from "next";
import { NewCode } from "@/components/admin/codes/NewCode";

export const metadata: Metadata = { title: "New code" };

export default function NewCodePage() {
  return <NewCode />;
}
