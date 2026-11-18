import type { Metadata } from "next";
import {
  DocArticle,
  DataTable,
  Endpoint,
  InlineLink,
  Notice,
  Section,
} from "@/components/docs/article";
import { CodeBlock, RequestExample } from "@/components/docs/code-block";
import { listCurl, listJavascript, sendCurl, sendJavascript } from "@/lib/docs";
import { API_BASE_URL } from "@/lib/constants";

export const metadata: Metadata = { title: "External APIs" };

export default function ExternalApisPage() {
  return (
    <DocArticle slug="external-apis">
      <Notice title="Two endpoints. Your tenant’s data." tip>
        Discover templates first, then use their input keys and sender IDs to
        build your send request. Both endpoints accept POST with JSON.
      </Notice>
      <Section id="base-url" title="Base URL and authentication">
        <CodeBlock
          language="http"
          title="Your existing AV Bot backend"
          code={`${API_BASE_URL}\n\nAuthorization: Bearer YOUR_TENANT_TOKEN\nContent-Type: application/json`}
        />
        <p>
          Every request needs a positive numeric <code>tenantId</code> in the
          JSON body. The token must belong to that active tenant. Keep it on
          your integration backend.
        </p>
        <p>
          You can attach <code>X-Request-ID</code> with a valid UUID to
          correlate logs. The API returns a request ID in its response headers.
          It is not an idempotency key.
        </p>
      </Section>
      <Section id="list-templates" title="List templates">
        <Endpoint path="/api/v1/templates" />
        <p>
          Read saved templates and their required runtime inputs. Returns only
          the authenticated tenant’s templates and associated sender numbers.
        </p>
        <DataTable
          headers={["Body field", "Type", "Description"]}
          rows={[
            [
              <code key="t">tenantId</code>,
              "integer · required",
              "Your tenant ID; a numeric string is also accepted.",
            ],
            [
              <code key="a">accountId</code>,
              "UUID · optional",
              "Filter by a saved WhatsApp account.",
            ],
            [
              <code key="n">template_name</code>,
              "string · optional",
              "Filter by exact template name.",
            ],
            [
              <code key="l">language</code>,
              "string · optional",
              "Filter by a language code, such as en_US.",
            ],
            [
              <code key="p">page</code>,
              "integer · optional",
              "Default 1. Allowed: 1–10000.",
            ],
            [
              <code key="ps">pageSize</code>,
              "integer · optional",
              "Default 50. Allowed: 1–100.",
            ],
          ]}
        />
        <RequestExample curl={listCurl} javascript={listJavascript} />
        <CodeBlock
          title="200 · Example response"
          code={JSON.stringify(
            {
              success: true,
              data: [
                {
                  id: "11111111-1111-4111-8111-111111111111",
                  accountId: "22222222-2222-4222-8222-222222222222",
                  template_name: "order_update",
                  language: "en_US",
                  category: "UTILITY",
                  status: "APPROVED",
                  isActive: true,
                  components: [
                    {
                      type: "BODY",
                      text: "Hello {{1}}, order {{2}} is ready.",
                    },
                  ],
                  variableSchema: null,
                  inputs: [
                    { key: "body.1", label: "BODY {{1}}", kind: "text" },
                    { key: "body.2", label: "BODY {{2}}", kind: "text" },
                  ],
                  senders: [
                    {
                      accountId: "22222222-2222-4222-8222-222222222222",
                      numberId: "123456789012345",
                      phoneNumber: "+919000000001",
                    },
                  ],
                  canSend: true,
                  unsupportedReason: null,
                },
              ],
              page: 1,
              pageSize: 50,
              hasMore: false,
            },
            null,
            2,
          )}
        />
        <p>
          Continue requesting the next page while <code>hasMore</code> is true.
          An empty result is a successful response with <code>data: []</code>.
          This endpoint reads local records and does not sync with Meta.
        </p>
      </Section>
      <Section id="send-message" title="Send a template message">
        <Endpoint path="/api/v1/messages/template" />
        <p>
          Send an active, approved template to a recipient. The API validates
          ownership and inputs, checks the shared rate limiter, saves the
          message, and calls the provider directly.
        </p>
        <DataTable
          headers={["Body field", "Type", "Description"]}
          rows={[
            [
              <code key="t">tenantId</code>,
              "integer · required",
              "The active tenant that owns your bearer token.",
            ],
            [
              <code key="n">template_name</code>,
              "string · required",
              "The saved template’s exact name.",
            ],
            [
              <code key="to">to</code>,
              "string · required",
              "International recipient number with country code. Indian local mobiles are normalized to 91.",
            ],
            [
              <code key="l">language</code>,
              "string · conditional",
              "Required when the name has multiple matching languages.",
            ],
            [
              <code key="a">accountId</code>,
              "UUID · conditional",
              "Select an account when the template name is ambiguous across accounts.",
            ],
            [
              <code key="num">numberId</code>,
              "string · conditional",
              "Meta phone number ID; required when the chosen account has multiple sender numbers.",
            ],
            [
              <code key="params">parameters</code>,
              "object · conditional",
              "Required input keys with string or number values. Static templates need none.",
            ],
          ]}
        />
        <RequestExample curl={sendCurl} javascript={sendJavascript} />
        <CodeBlock
          title="200 · Provider accepted the message"
          code={JSON.stringify(
            {
              success: true,
              messageId: "33333333-3333-4333-8333-333333333333",
              providerMessageId: "wamid.EXAMPLE",
              data: { messages: [{ id: "wamid.EXAMPLE" }] },
            },
            null,
            2,
          )}
        />
        <p>
          A <code>200</code> confirms provider acceptance. Later webhook
          receipts establish delivery or failure. New recipients are saved as
          API contacts without automatically granting marketing consent. Blocked
          contacts are rejected.
        </p>
        <InlineLink href="/docs/template#parameters">
          See parameter formats and media inputs
        </InlineLink>
      </Section>
      <Section id="errors" title="Errors and status codes">
        <p>
          Errors return a JSON <code>msg</code> describing the problem.
          Provider-outcome errors also include the saved message ID.
        </p>
        <DataTable
          headers={["Status", "Meaning", "What to do"]}
          rows={[
            [
              "400",
              "Invalid fields, inputs, or pagination.",
              "Check the request against the selected template’s inputs.",
            ],
            [
              "403",
              "Missing/invalid token, tenant mismatch, inactive tenant, or blocked contact.",
              "Verify credentials, tenant status, and contact eligibility.",
            ],
            [
              "404",
              "No matching owned account, sender, or template.",
              "Choose identifiers returned for this tenant.",
            ],
            [
              "409",
              "Ambiguous sender/template or an unapproved/inactive template.",
              "Specify account, language, or number; check approval.",
            ],
            [
              "429",
              "The shared tenant send allowance is exhausted.",
              "Wait for Retry-After before retrying.",
            ],
            [
              "500",
              "Unexpected internal failure.",
              "Inspect backend logs using the response request ID.",
            ],
            [
              "502",
              "Provider rejection or uncertain send outcome.",
              "Check the saved message and receipts before sending again.",
            ],
            [
              "503",
              "Limiter unavailable or missing sender credentials.",
              "Restore Redis or configure the selected WhatsApp account.",
            ],
          ]}
        />
        <CodeBlock
          title="Example validation error"
          code={JSON.stringify(
            { msg: "Template must be active and approved before sending" },
            null,
            2,
          )}
        />
      </Section>
      <Section id="retries" title="Retries and duplicate sends">
        <p>
          The API does not deduplicate requests. Repeating a successful request
          creates another message. Preserve the returned message ID in your
          integration.
        </p>
        <h3>When you receive 429</h3>
        <p>
          Read <code>Retry-After</code> in seconds and wait before retrying. No
          outgoing message or SQS job is created for that throttled API request.
          The same 30-per-second tenant allowance is shared with campaigns and
          chat.
        </p>
        <h3>When the provider outcome is uncertain</h3>
        <CodeBlock
          title="502 · Investigate before retrying"
          code={JSON.stringify(
            {
              msg: "Message outcome is uncertain; check message status before sending again",
              messageId: "33333333-3333-4333-8333-333333333333",
              retryable: false,
            },
            null,
            2,
          )}
        />
        <p>
          A network failure may happen after Meta accepts a message. Use the
          saved message and later receipts to decide whether another send is
          appropriate. Do not automatically retry responses with{" "}
          <code>retryable: false</code>.
        </p>
        <InlineLink href="/docs/whatsapp#rate-limits">
          Understand the shared tenant limit
        </InlineLink>
      </Section>
    </DocArticle>
  );
}
