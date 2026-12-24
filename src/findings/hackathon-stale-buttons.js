import { siteRequest } from "../kipps-client.js";

const staleMarkers = ["Coming Soon", "15 Nov"];

function countMarkers(html) {
  const counts = {};
  for (const marker of staleMarkers) {
    counts[marker] = html.split(marker).length - 1;
  }
  return counts;
}

export async function reproduceHackathonStaleButtons() {
  const response = await siteRequest("/hackathon");
  const markerCounts = countMarkers(response.body);

  return {
    id: "#11",
    title: "Hackathon page server HTML still carries the old 'Coming Soon (15 Nov)' buttons",
    endpoint: "GET /hackathon",
    status: response.status,
    markerCounts,
  };
}
