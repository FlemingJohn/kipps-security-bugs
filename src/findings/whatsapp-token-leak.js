import { kippsRequest } from "../kipps-client.js";

const sensitiveFields = ["whatsapp_access_token", "whatsapp_webhook_token", "code"];

function describeReturnedSecrets(records) {
  const exposed = [];
  for (const record of records) {
    for (const field of sensitiveFields) {
      const value = record[field];
      if (typeof value === "string" && value.length > 0) {
        exposed.push({ field, length: value.length });
      }
    }
  }
  return exposed;
}

export async function reproduceWhatsappTokenLeak() {
  const response = await kippsRequest("/integrations/whatsapp-user/");
  const exposedFields = describeReturnedSecrets(response.json());

  return {
    id: "S3",
    title: "Raw Meta Cloud API token returned on GET",
    endpoint: "GET /integrations/whatsapp-user/",
    status: response.status,
    exposedFields,
  };
}
