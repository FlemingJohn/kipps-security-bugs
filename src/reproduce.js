import { reproduceWorkflowTemplatesLeak } from "./findings/workflow-templates-leak.js";
import { reproduceWhatsappTokenLeak } from "./findings/whatsapp-token-leak.js";
import { reproduceCorsOriginReflection } from "./findings/cors-origin-reflection.js";
import { reproduceApiKeyInconsistentAuth } from "./findings/api-key-inconsistent-auth.js";
import { reproduceBrokenIndustriesLink } from "./findings/broken-industries-link.js";
import { reproduceLlmsTxtCharset } from "./findings/llms-txt-charset.js";
import { reproduceHackathonStaleButtons } from "./findings/hackathon-stale-buttons.js";

const findings = {
  s1: reproduceWorkflowTemplatesLeak,
  s3: reproduceWhatsappTokenLeak,
  s4: reproduceCorsOriginReflection,
  "12": reproduceApiKeyInconsistentAuth,
  "9": reproduceBrokenIndustriesLink,
  "13": reproduceLlmsTxtCharset,
  "11": reproduceHackathonStaleButtons,
};

async function run() {
  const requested = process.argv[2];
  const selected = requested ? { [requested]: findings[requested] } : findings;

  for (const [name, reproduce] of Object.entries(selected)) {
    if (!reproduce) {
      throw new Error(`Unknown finding "${name}". Choose one of: ${Object.keys(findings).join(", ")}`);
    }
    const result = await reproduce();
    console.log(JSON.stringify(result, null, 2));
  }
}

run();
