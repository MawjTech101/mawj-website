import { NextRequest } from "next/server";
import { handleSubmitContact } from "@/controllers/contact.controller";

export async function POST(request: NextRequest) {
  return handleSubmitContact(request);
}
