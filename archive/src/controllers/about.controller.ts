import * as aboutService from "@/services/about.service";

export async function handleGetAbout() {
  try {
    const [founders, milestones] = await Promise.all([
      aboutService.getFounders(),
      aboutService.getJourneyMilestones(),
    ]);
    return Response.json({ founders, milestones });
  } catch {
    return Response.json(
      { error: "Failed to fetch about data" },
      { status: 500 }
    );
  }
}
