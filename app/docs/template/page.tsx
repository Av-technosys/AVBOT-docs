import type { Metadata } from "next";
import {
  DocArticle,
  DataTable,
  InlineLink,
  Notice,
  Section,
} from "@/components/docs/article";
import { CodeBlock, RequestExample } from "@/components/docs/code-block";
import { listCurl, listJavascript } from "@/lib/docs";

export const metadata: Metadata = { title: "Templates" };

export default function TemplatesPage() {
  return (
    <DocArticle slug="template">
      <Section id="lifecycle" title="From a saved template to a sent message">
        <p>
          A template is a reusable WhatsApp message definition saved under a
          tenant-owned WhatsApp account. It includes a name, language, component
          structure, and provider-controlled approval status.
        </p>
        <DataTable
          headers={["Status", "Can you send it?"]}
          rows={[
            ["DRAFT", "No. A local draft has not been approved for sending."],
            ["PENDING", "No. Wait for the provider’s approval decision."],
            [
              "APPROVED",
              "Yes, when active, supported, and linked to a configured sender.",
            ],
            [
              "REJECTED / PAUSED / DISABLED",
              "No. Resolve its status before attempting a send.",
            ],
          ]}
        />
        <p>
          Create or sync templates from the selected WhatsApp account in the
          dashboard. Existing synchronization and Meta template-status webhooks
          update saved template state.
        </p>
        <Notice title="Listing templates does not trigger a sync">
          The public API reads saved records. If a provider-side change is
          missing, synchronize that account through template management and
          confirm the status webhook is configured.
        </Notice>
      </Section>
      <Section id="discover" title="Discover what a template needs">
        <RequestExample curl={listCurl} javascript={listJavascript} />
        <p>
          Each result includes <code>template_name</code>, <code>language</code>
          , <code>accountId</code>, <code>components</code>, <code>inputs</code>
          , and <code>senders</code>.
        </p>
        <CodeBlock
          title="Example template · excerpt"
          code={JSON.stringify(
            {
              template_name: "order_update",
              language: "en_US",
              status: "APPROVED",
              isActive: true,
              inputs: [
                { key: "body.1", label: "BODY {{1}}", kind: "text" },
                { key: "body.2", label: "BODY {{2}}", kind: "text" },
              ],
              canSend: true,
              unsupportedReason: null,
            },
            null,
            2,
          )}
        />
        <p>
          <code>canSend</code> indicates template eligibility and sender
          availability. Provider credentials and recipient eligibility are
          checked when sending. Unsupported structures return a description in{" "}
          <code>unsupportedReason</code>.
        </p>
      </Section>
      <Section id="parameters" title="Fill dynamic parameters">
        <p>
          Copy the keys returned by <code>inputs</code> into your send request’s{" "}
          <code>parameters</code> object. Supply a string or number for every
          required input.
        </p>
        <DataTable
          headers={["Saved template text", "Input key", "Example value"]}
          rows={[
            [
              <>
                Hello <code>{"{{1}}"}</code>
              </>,
              <code key="b1">body.1</code>,
              "Alex",
            ],
            [
              <>
                Order <code>{"{{2}}"}</code>
              </>,
              <code key="b2">body.2</code>,
              "ORD-123",
            ],
            [
              <>
                Hello <code>{"{{customer_name}}"}</code>
              </>,
              <code key="bn">body.customer_name</code>,
              "Alex",
            ],
            [
              "Dynamic text header",
              <code key="h1">header.1</code>,
              "Order update",
            ],
          ]}
        />
        <CodeBlock
          title="Send request parameters"
          code={JSON.stringify(
            { parameters: { "body.1": "Alex", "body.2": "ORD-123" } },
            null,
            2,
          )}
        />
        <p>
          Positional variables follow their numeric order; named variables use
          the saved names. Do not send template creation components as runtime
          parameters. Static templates can omit <code>parameters</code>.
        </p>
      </Section>
      <Section id="media" title="Media headers, locations, and buttons">
        <DataTable
          headers={["Input", "Key", "Value"]}
          rows={[
            [
              "Image, video, or document header",
              <code key="hm">header.media</code>,
              <>
                An HTTPS URL or <code>id:123456789</code> for uploaded Meta
                media.
              </>,
            ],
            [
              "Optional document filename",
              <code key="hf">header.filename</code>,
              "invoice.pdf",
            ],
            [
              "Dynamic URL suffix",
              <code key="bu">button.0.text</code>,
              "ORD-123",
            ],
            [
              "Quick reply payload",
              <code key="br">button.0.payload</code>,
              "CONFIRM_ORDER",
            ],
            [
              "Copy-code button",
              <code key="bc">button.0.coupon_code</code>,
              "SAVE10",
            ],
            [
              "Location header",
              <>
                <code>header.latitude</code>, <code>header.longitude</code>,{" "}
                <code>header.name</code>, <code>header.address</code>
              </>,
              "Coordinates, location name, and address.",
            ],
          ]}
        />
        <p>
          Button indexes start at zero. Media must match the saved header
          format. Latitude must be between −90 and 90; longitude must be between
          −180 and 180.
        </p>
        <CodeBlock
          title="Document header and dynamic button · example inputs"
          code={JSON.stringify(
            {
              parameters: {
                "header.media": "https://example.com/invoice.pdf",
                "header.filename": "invoice.pdf",
                "body.1": "Alex",
                "button.0.text": "ORD-123",
              },
            },
            null,
            2,
          )}
        />
        <Notice title="Let the template define the request" tip>
          Required fields depend on the selected template. Missing inputs,
          unknown keys, unsupported structures, and invalid media URLs are
          rejected before a message is sent.
        </Notice>
      </Section>
      <Section id="selection" title="Choose the language and sender explicitly">
        <p>
          A name can be reused across accounts and languages. Add{" "}
          <code>language</code> and <code>accountId</code> when a name does not
          identify exactly one template. Choose <code>numberId</code> when that
          account has multiple linked senders.
        </p>
        <p>
          The <code>numberId</code> is Meta’s phone number ID from the
          response’s <code>senders</code>, not the displayed phone number.
          Ambiguous requests return <code>409</code>.
        </p>
        <InlineLink href="/docs/external-apis#send-message">
          Send a template message
        </InlineLink>
      </Section>
    </DocArticle>
  );
}
