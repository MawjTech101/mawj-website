import { NextRequest } from "next/server";
import * as servicesService from "@/services/services.service";

export async function handleGetServices() {
  try {
    const services = await servicesService.getServices();
    return Response.json(services);
  } catch {
    return Response.json(
      { error: "Failed to fetch services" },
      { status: 500 }
    );
  }
}

export async function handleCreateService(request: NextRequest) {
  try {
    const body = await request.json();
    const service = await servicesService.createService(body);
    return Response.json(service, { status: 201 });
  } catch {
    return Response.json(
      { error: "Failed to create service" },
      { status: 500 }
    );
  }
}
