import { siteRequest } from "../kipps-client.js";

export async function reproduceLlmsTxtCharset() {
  const response = await siteRequest("/llms.txt");
  const contentType = response.headers.get("content-type") ?? "";

  return {
    id: "#13",
    title: "llms.txt served without a UTF-8 charset, so em dashes decode as mojibake",
    endpoint: "GET /llms.txt",
    status: response.status,
    contentType,
    hasUtf8Charset: contentType.toLowerCase().includes("charset=utf-8"),
  };
}
