const backendBaseUrl = "https://backend.kipps.ai";
const siteBaseUrl = "https://www.kipps.ai";

function readApiKey() {
  const apiKey = process.env.KIPPS_API_KEY;
  if (!apiKey) {
    throw new Error("Set KIPPS_API_KEY to your own Kipps Developer API key (Settings -> Developer API).");
  }
  return apiKey;
}

export async function kippsRequest(path, { origin, includeKey = true } = {}) {
  const headers = {};
  if (includeKey) {
    headers.Authorization = `Api-Key ${readApiKey()}`;
  }
  if (origin) {
    headers.Origin = origin;
  }

  const response = await fetch(`${backendBaseUrl}${path}`, { headers });
  return readResponse(response);
}

export async function siteRequest(path) {
  const response = await fetch(`${siteBaseUrl}${path}`, {
    headers: { "User-Agent": "Mozilla/5.0" },
  });
  return readResponse(response);
}

async function readResponse(response) {
  const bodyText = await response.text();
  return {
    status: response.status,
    headers: response.headers,
    body: bodyText,
    json() {
      return JSON.parse(bodyText);
    },
  };
}
