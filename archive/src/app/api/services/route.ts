import { NextRequest } from "next/server";
import {
  handleGetServices,
  handleCreateService,
} from "@/controllers/services.controller";

export async function GET() {
  return handleGetServices();
}

export async function POST(request: NextRequest) {
  return handleCreateService(request);
}
