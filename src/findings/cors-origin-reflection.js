import { kippsRequest } from "../kipps-client.js";

const untrustedOrigin = "https://evil.example.com";

export async function reproduceCorsOriginReflection() {
  const response = await kippsRequest("/tenant/user-profile/", { origin: untrustedOrigin });
  const allowedOrigin = response.headers.get("access-control-allow-origin");
  const allowCredentials = response.headers.get("access-control-allow-credentials");

  return {
    id: "S4",
    title: "CORS reflects any origin with credentials",
    endpoint: "GET /tenant/user-profile/",
    status: response.status,
    sentOrigin: untrustedOrigin,
    reflectedOrigin: allowedOrigin,
    allowCredentials,
    originIsReflected: allowedOrigin === untrustedOrigin,
  };
}
