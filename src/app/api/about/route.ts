import { handleGetAbout } from "@/controllers/about.controller";

export async function GET() {
  return handleGetAbout();
}
