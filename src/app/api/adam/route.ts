import { NextRequest } from "next/server";
import { handleAdamChat } from "@/controllers/adam.controller";

export async function POST(request: NextRequest) {
  return handleAdamChat(request);
}
