import { siteRequest } from "../kipps-client.js";

const brokenPath = "/industries/appliances";

export async function reproduceBrokenIndustriesLink() {
  const response = await siteRequest(brokenPath);

  return {
    id: "#9",
    title: "llms.txt links to a page that answers 404",
    endpoint: `GET ${brokenPath}`,
    status: response.status,
    isBroken: response.status === 404,
  };
}
