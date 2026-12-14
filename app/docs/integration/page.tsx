import type { Metadata } from "next";
import { Check } from "lucide-react";
import {
  DocArticle,
  DataTable,
  Endpoint,
  InlineLink,
  Notice,
  Section,
} from "@/components/docs/article";
import { CodeBlock, RequestExample } from "@/components/docs/code-block";
import { listCurl, listJavascript } from "@/lib/docs";
import { BACKEND_URL } from "@/lib/constants";

export const metadata: Metadata = { title: "Integration" };

export default function IntegrationPage() {
  return (
    <DocArticle slug="integration">
      <Notice title="Start with your backend">
        Keep your tenant bearer token on your application’s server. Your server
        authenticates with AV Bot on behalf of users who are authorized to
        access that tenant.
      </Notice>
      <Section id="prerequisites" title="Before you begin">
        <p>Have these details ready before making your first request:</p>
        <DataTable
          headers={["Requirement", "What you need"]}
          rows={[
            [
              "Active tenant",
              <>
                A numeric <code>tenantId</code> and tenant status{" "}
                <code>ACTIVE</code>.
              </>,
            ],
            [
              "Tenant bearer token",
              "The token generated for that tenant in tenant management.",
            ],
            [
              "Backend origin",
              <>
                Your AV Bot API origin: <code>{BACKEND_URL}</code>.
              </>,
            ],
            [
              "WhatsApp connection",
              "A tenant-owned business account, provider access token, and linked phone number.",
            ],
            [
              "Approved template",
              "An active, approved template with its required inputs filled in.",
            ],
          ]}
        />
        <p>
          The documentation app is separate from the API server. Send API
          requests to <code>{BACKEND_URL}</code>.
        </p>
      </Section>
      <Section
        id="authentication"
        title="Authenticate every public API request"
      >
        <p>
          Send the bearer token in the authorization header and the matching
          tenant ID in the query string for GET message history, or the JSON
          body for POST template requests. A numeric string is also accepted for
          the ID.
        </p>
        <CodeBlock
          language="http"
          title="Required headers"
          code={`Authorization: Bearer YOUR_TENANT_TOKEN\nContent-Type: application/json`}
        />
        <RequestExample curl={listCurl} javascript={listJavascript} />
        <p>
          The token establishes the tenant scope. Providing another tenant’s ID
          returns <code>403</code>, even with a valid token. Suspended or
          disabled tenants cannot use these endpoints.
        </p>
        <Notice title="Token rotation takes effect immediately">
          Rotating a tenant’s bearer token invalidates the old token and
          existing signed chat sessions. Update your integration’s server-side
          credential when you rotate it.
        </Notice>
      </Section>
      <Section id="connections" title="Connect your business tools">
        <h3>WhatsApp Business</h3>
        <p>
          In the tenant dashboard, add the WhatsApp Business account, configure
          its provider credentials, and link each sender phone number. Templates
          belong to a specific account. Use the returned account UUID and Meta
          phone number ID when an API request needs an explicit sender.
        </p>
        <h3>Salesforce</h3>
        <p>
          Connect Salesforce within the tenant and select the account to import
          from. Lead and Contact import jobs use the selected account’s saved
          credentials. Imported contacts remain tenant-scoped, and the marketing
          opt-in choice is configured when creating the import.
        </p>
        <p>
          Salesforce credentials and tenant bearer tokens stay on the backend.
          The public template endpoints do not accept Salesforce credentials.
        </p>
        <InlineLink href="/docs/template">
          Understand template ownership
        </InlineLink>
      </Section>
      <Section id="embed" title="Embed the chat inbox">
        <p>
          For Salesforce or another host application, exchange a server-held
          tenant token for a short-lived chat session. Authenticate the host
          user and authorize tenant access before calling this endpoint.
        </p>
        <Endpoint path="/chat/sessions" />
        <CodeBlock
          language="http"
          title="Create a chat session · from your backend"
          code={`POST ${BACKEND_URL}/chat/sessions\nAuthorization: Bearer YOUR_TENANT_TOKEN\nContent-Type: application/json\n\n{\n  "parentOrigin": "https://your-company.lightning.force.com"\n}`}
        />
        <p>
          The response’s <code>data.token</code> is a chat-only credential valid
          for one hour. Load the inbox iframe with the tenant ID and exact
          parent origin:
        </p>
        <CodeBlock
          language="html"
          title="Host application iframe"
          code={`<iframe\n  id="whatsapp-chat"\n  title="WhatsApp chat"\n  src="https://INBOX_HOST/embed/chat?tenantId=1&parentOrigin=https%3A%2F%2Fyour-company.lightning.force.com"\n  style="width:100%;height:720px;border:0"\n  referrerpolicy="no-referrer"\n></iframe>`}
        />
        <p>
          When the frame sends <code>avbot:chat:ready</code>, validate its
          origin and source window. Fetch a fresh session through your host
          backend and send it to that frame with <code>postMessage</code>.
        </p>
        <CodeBlock
          language="javascript"
          title="Send the short-lived session to the frame"
          code={`// After validating event.origin and event.source:\nconst frame = document.getElementById("whatsapp-chat");\nframe.contentWindow.postMessage(\n  {\n    type: "avbot:chat:session",\n    tenantId: 1,\n    token: session.token,\n  },\n  "https://INBOX_HOST",\n);`}
        />
        <p>
          The frame requests a refreshed credential every 50 minutes. Implement
          the session endpoint and message listener in the host application. In
          Salesforce, use Apex with a Named Credential and an LWC or Visualforce
          host; configure Trusted URLs for the inbox origin.
        </p>
        <Notice title="Use postMessage for the credential">
          Do not put bearer tokens or chat session tokens in iframe URLs. Send
          credentials only to the exact expected origin and frame window.
        </Notice>
      </Section>
      <Section id="checklist" title="Check your integration">
        <ul className="check-list">
          {[
            "The tenant is active and your token belongs to it.",
            "Listing templates succeeds from your integration backend.",
            "The chosen template is active, approved, and has a linked sender.",
            "All required template inputs are populated.",
            "Your caller handles 429 and Retry-After without retrying uncertain sends.",
            "You save messageId and follow delivery in the tenant’s message history.",
          ].map((text) => (
            <li key={text}>
              <Check className="size-4 shrink-0 text-primary" />
              {text}
            </li>
          ))}
        </ul>
        <InlineLink href="/docs/external-apis">
          Open the external API reference
        </InlineLink>
      </Section>
    </DocArticle>
  );
}
