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
import {
  listCurl,
  listJavascript,
  sendCurl,
  sendJavascript,
  messagesCurl,
  messagesJavascript,
} from "@/lib/docs";
import { API_BASE_URL } from "@/lib/constants";

export const metadata: Metadata = { title: "External APIs" };

export default function ExternalApisPage() {
  return (
    <DocArticle slug="external-apis">
      <Notice title="Your tenant’s messages and templates" tip>
        Discover templates first, then use their input keys and sender IDs to
        build your send request. Fetch message history with GET; template
        listing and sending accept POST with JSON.
      </Notice>
      <Section id="base-url" title="Base URL and authentication">
        <CodeBlock
          language="http"
          title="Your existing AV Bot backend"
          code={`${API_BASE_URL}\n\nAuthorization: Bearer YOUR_TENANT_TOKEN\nContent-Type: application/json`}
        />
        <p>
          Every request needs a positive numeric <code>tenantId</code> in the
          query string for GET or JSON body for POST. The token must belong to
          that active tenant. Keep it on your integration backend.
        </p>
        <p>
          You can attach <code>X-Request-ID</code> with a valid UUID to
          correlate logs. The API returns a request ID in its response headers.
          It is not an idempotency key.
        </p>
      </Section>
      <Section id="list-messages" title="Fetch messages">
        <Endpoint method="GET" path="/api/v1/messages" />
        <p>
          Fetch saved incoming and outgoing WhatsApp messages for the
          authenticated tenant. Query parameters select the tenant, message
          type, contact, and page. The tenant ID must match your bearer token.
        </p>
        <Notice title="Required: tenantId and your bearer token" tip>
          The only mandatory query parameter is <code>tenantId</code>. Every
          request also needs{" "}
          <code>Authorization: Bearer YOUR_TENANT_TOKEN</code> in its headers.
          The token must belong to the selected active tenant. This GET endpoint
          needs no JSON body or Content-Type header.
        </Notice>
        <CodeBlock
          language="http"
          title="Minimum request"
          code={
            "GET /api/v1/messages?tenantId=12\nAuthorization: Bearer YOUR_TENANT_TOKEN"
          }
        />
        <DataTable
          headers={[
            "Query parameter",
            "Required?",
            "Default / allowed values",
            "Purpose",
          ]}
          rows={[
            [
              <code key="tenant">tenantId</code>,
              "Yes",
              "No default. Positive integer: 1–2147483647.",
              "Select the active tenant belonging to the bearer token.",
            ],
            [
              <code key="type">type</code>,
              "No",
              "Omitted: all types. Accepts TEXT, TEMPLATE, IMAGE, VIDEO, AUDIO, DOCUMENT, LOCATION, INTERACTIVE, SYSTEM. Values are uppercase.",
              "Filter by message type; use TEMPLATE for template messages only.",
            ],
            [
              <code key="phone">phone</code>,
              "No",
              "Omitted: all contacts. Example: 919876543210.",
              "Match the contact’s phone or WhatsApp number. Formatting is ignored; ten-digit Indian mobiles are normalized to 91.",
            ],
            [
              <code key="page">page</code>,
              "No",
              "Default 1. Allowed: 1–10000.",
              "Choose the page number, starting at 1.",
            ],
            [
              <code key="size">pageSize</code>,
              "No",
              "Default 50. Allowed: 1–100.",
              "Maximum number of messages returned per page.",
            ],
          ]}
        />
        <CodeBlock
          language="http"
          title="Example: page 21 for tenant 12"
          code={
            "GET /api/v1/messages?tenantId=12&page=21\nAuthorization: Bearer YOUR_TENANT_TOKEN"
          }
        />
        <p>
          This example returns page 21 of tenant 12’s incoming and outgoing
          messages across all contacts and message types. With the default{" "}
          <code>pageSize=50</code>, it skips the first 1,000 matching messages
          and returns up to 50. To request 21 messages on the first page, use{" "}
          <code>?tenantId=12&amp;pageSize=21</code> instead.
        </p>
        <RequestExample curl={messagesCurl} javascript={messagesJavascript} />
        <p>
          Pass the mobile number in <code>phone</code>. Neither a database
          contact ID nor a Salesforce contact ID is required. If your number
          starts with <code>+</code>, encode it as <code>%2B</code> in a URL, or
          use <code>URLSearchParams</code> / cURL’s{" "}
          <code>--data-urlencode</code>. The old <code>contactId</code> query
          parameter returns <code>400</code>; the response’s{" "}
          <code>contactId</code> remains the internal database UUID.
        </p>
        <CodeBlock
          title="200 · Example response"
          code={JSON.stringify(
            {
              success: true,
              data: [
                {
                  id: "33333333-3333-4333-8333-333333333333",
                  tenantId: 1,
                  contactId: "44444444-4444-4444-8444-444444444444",
                  conversationId: null,
                  providerMessageId: "wamid.EXAMPLE",
                  parentMessageId: null,
                  direction: "OUTBOUND",
                  type: "TEMPLATE",
                  status: "DELIVERED",
                  content: "Hello Alex, order ORD-123 is ready.",
                  attachments: [],
                  templateName: "order_update",
                  templateLanguage: "en_US",
                  templateParameters: { "body.1": "Alex", "body.2": "ORD-123" },
                  errorCode: null,
                  queuedAt: "2026-12-10T04:30:00.000Z",
                  sentAt: "2026-12-10T04:30:01.000Z",
                  deliveredAt: "2026-12-10T04:30:02.000Z",
                  readAt: null,
                  failedAt: null,
                  receivedAt: null,
                  createdAt: "2026-12-10T04:30:00.000Z",
                },
              ],
              page: 1,
              pageSize: 20,
              hasMore: false,
            },
            null,
            2,
          )}
        />
        <p>
          Results are newest first by <code>createdAt</code>, with message ID
          breaking ties. Filters apply before pagination. Increase{" "}
          <code>page</code>
          while <code>hasMore</code> is true, keeping filters and page size
          unchanged. New messages can shift page boundaries between requests.
        </p>
        <p>
          Empty results and pages past the end return <code>data: []</code> and
          <code>hasMore: false</code>. A number found only in another tenant
          also returns an empty list. Timestamps use ISO 8601; unavailable
          values are null. Each message includes an <code>attachments</code>
          array. Raw provider payloads, binary file contents, S3 keys, and
          integration credentials are excluded. This endpoint reads saved
          history without calling Meta or requiring Redis.
        </p>
      </Section>
      <Section id="download-attachment" title="Download a saved attachment">
        <Endpoint
          method="GET"
          path="/api/v1/messages/:messageId/attachments/:attachmentId/content"
        />
        <p>
          Incoming images, stickers, audio, videos, and documents are streamed
          to S3 by the webhook worker. Fetch message history, then use an
          attachment’s
          <code>downloadPath</code> with your tenant bearer token to download
          the saved file. Include the matching <code>tenantId</code> query
          parameter.
        </p>
        <CodeBlock
          title="Example attachment in a message response"
          code={JSON.stringify(
            {
              id: "55555555-5555-4555-8555-555555555555",
              mediaType: "image",
              mimeType: "image/jpeg",
              fileName: "photo.jpg",
              fileSizeBytes: 12345,
              caption: null,
              url: "https://avbot.s3.ap-south-1.amazonaws.com/tenants/1/media-inbound/55555555-5555-4555-8555-555555555555.jpg?...",
              downloadPath:
                "/api/v1/messages/33333333-3333-4333-8333-333333333333/attachments/55555555-5555-4555-8555-555555555555/content?tenantId=1",
            },
            null,
            2,
          )}
        />
        <CodeBlock
          language="bash"
          title="Download from your integration backend"
          code={`curl '${API_BASE_URL}/messages/33333333-3333-4333-8333-333333333333/attachments/55555555-5555-4555-8555-555555555555/content?tenantId=1' \\
  --header 'Authorization: Bearer YOUR_TENANT_TOKEN' \\
  --output photo.jpg`}
        />
        <p>
          The response streams S3 file bytes. It keeps working after Meta’s
          media ID expires, as long as the S3 object is retained and your tenant
          token is valid. Documents download as attachments; supported images,
          audio, and video can be displayed inline. No Meta credentials are
          exposed. Each saved attachment also includes a fresh signed S3
          <code>url</code> using the same bucket/domain as the media gallery.
          This URL is valid for one hour. Refresh history to renew it, or use
          the authenticated <code>downloadPath</code>. Only S3 keys are stored
          in the database; URLs are generated when returning data.
        </p>
        <p>
          While saving is pending, <code>url</code> and{" "}
          <code>downloadPath</code> are null and direct downloads return{" "}
          <code>409</code>. Foreign or missing attachments return
          <code>404</code>; invalid IDs return <code>400</code>; token or tenant
          errors return <code>403</code>. Uncaptioned files can still have null
          text <code>content</code>.
        </p>
        <InlineLink href="/docs/whatsapp#inbound-media">
          Read how incoming media is saved
        </InlineLink>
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
