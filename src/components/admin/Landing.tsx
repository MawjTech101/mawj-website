"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { hasSecondStep } from "@/lib/dashboard/second-step";
import { Waiting } from "./Waiting";

/** Where the dashboard begins: with the numbers when they are open, else with the people. */
export function Landing() {
  const router = useRouter();
  useEffect(() => {
    void hasSecondStep().then((isOpen) => router.replace(isOpen ? "/admin/overview" : "/admin/testers"));
  }, [router]);
  return <Waiting />;
}
