import { kippsRequest } from "../kipps-client.js";

const routesUnderTest = [
  "/test/",
  "/integrations/get-whatsapp-templates/",
  "/integrations/whatsapp/",
  "/integrations/whatsapp-agent/",
  "/knowledge-base/",
];

export async function reproduceApiKeyInconsistentAuth() {
  const results = [];
  for (const path of routesUnderTest) {
    const response = await kippsRequest(path);
    results.push({ path, status: response.status });
  }

  return {
    id: "#12",
    title: "Valid Api-Key accepted on some routes, rejected on others with a misleading 401",
    endpoint: "multiple /integrations and /knowledge-base routes",
    results,
  };
}
