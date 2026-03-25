import { NextRequest } from "next/server";
import * as contactService from "@/services/contact.service";

export async function handleSubmitContact(request: NextRequest) {
  try {
    const body = await request.json();

    if (!body.name || !body.email || !body.message) {
      return Response.json(
        { error: "Name, email, and message are required" },
        { status: 400 }
      );
    }

    await contactService.submitContactForm(body);
    return Response.json({ success: true }, { status: 201 });
  } catch {
    return Response.json(
      { error: "Failed to submit contact form" },
      { status: 500 }
    );
  }
}
