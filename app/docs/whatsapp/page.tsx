import type { Metadata } from "next";
import {
  DocArticle,
  DataTable,
  InlineLink,
  Notice,
  Section,
} from "@/components/docs/article";
import { CodeBlock } from "@/components/docs/code-block";
import { Badge } from "@/components/ui/badge";
import { BACKEND_URL } from "@/lib/constants";

export const metadata: Metadata = { title: "WhatsApp" };

export default function WhatsAppPage() {
  return (
    <DocArticle slug="whatsapp">
      <Section id="send-paths" title="Understand how messages are sent">
        <p>
          AV Bot stores outgoing messages and sends them using the tenant’s
          WhatsApp Business account. Different entry points share message
          tracking and the tenant rate limiter.
        </p>
        <DataTable
          headers={["Entry point", "Sending path", "When throttled"]}
          rows={[
            [
              "Public template API",
              "Direct provider request during the HTTP call.",
              "Returns 429 with Retry-After. No SQS job is created.",
            ],
            [
              "Existing text-message API",
              "Direct tracked provider request.",
              "Returns 429 with Retry-After.",
            ],
            [
              "Campaign",
              "Campaign execution → SQS → marketing consumer → provider.",
              "Job stays in SQS; its next attempt is delayed.",
            ],
            [
              "Chat inbox",
              "WebSocket command → tracked provider request.",
              "Caller receives a throttling error.",
            ],
            [
              "Automatic reply",
              "Webhook processing → tracked provider request.",
              "Reply remains pending for a later queue retry.",
            ],
          ]}
        />
        <Notice title="The public API does not queue a send">
          An API request returning 429 has not reserved an outgoing message.
          Your integration decides when to retry using the returned Retry-After
          value.
        </Notice>
      </Section>
      <Section
        id="rate-limits"
        title="30 messages per tenant, per rolling second"
      >
        <div className="my-6 flex flex-wrap items-center gap-6 rounded-xl border bg-muted/35 p-5">
          <div>
            <span className="font-mono text-4xl font-medium tracking-[-2px] text-primary">
              30
            </span>
            <span className="ml-2 text-xs text-muted-foreground">
              outbound send slots
            </span>
          </div>
          <Badge
            variant="outline"
            className="rounded-md bg-background font-normal"
          >
            per tenant / rolling 1,000 ms
          </Badge>
        </div>
        <p>
          The allowance is shared across API requests, campaigns, chat,
          automatic replies, and all sender numbers belonging to that tenant.
          Redis coordinates the counter across workers and server instances.
        </p>
        <h3>A practical example</h3>
        <DataTable
          headers={[
            "Tenant A sends within one rolling second",
            "Slots consumed",
          ]}
          rows={[
            ["Campaign worker", "20"],
            ["Public API", "8"],
            ["Chat inbox", "2"],
            ["Total", "30 / 30"],
          ]}
        />
        <p>
          The next public API send returns <code>429</code>. The next campaign
          job stays in SQS to try later. Slots reopen as earlier sends leave the
          preceding 1,000 milliseconds. Tenant B has its own independent
          allowance of 30.
        </p>
        <CodeBlock
          language="http"
          title="Rate-limit response"
          code={`HTTP/1.1 429 Too Many Requests\nRetry-After: 1\nContent-Type: application/json\n\n{"msg": "Tenant send limit reached"}`}
        />
        <p>
          This is AV Bot’s application-level send limit. It does not guarantee
          provider acceptance or delivery. Provider rejections still appear as
          send failures. Listing templates and receiving messages do not consume
          outbound slots.
        </p>
        <Notice title="Redis is required for sending">
          If the shared limiter cannot be reached, sending is blocked. Public
          API requests return 503 rather than falling back to a separate local
          counter.
        </Notice>
      </Section>
      <Section id="delivery" title="Track acceptance and delivery separately">
        <p>
          A successful send response means Meta accepted the request. Store{" "}
          <code>messageId</code> to find the message in tenant history and{" "}
          <code>providerMessageId</code> to identify its provider record.
        </p>
        <DataTable
          headers={["State", "Meaning"]}
          rows={[
            [
              "QUEUED",
              "A local outgoing message has been created; inspect its send state for the current outcome.",
            ],
            [
              "SENT",
              "The provider accepted the send or a sent receipt was received.",
            ],
            ["DELIVERED", "A delivery receipt was received."],
            [
              "READ",
              "A read receipt was received; it may be unavailable for some recipients.",
            ],
            [
              "FAILED",
              "The provider rejected the send or reported a delivery failure.",
            ],
            [
              "REVIEW / unconfirmed",
              "The provider outcome is uncertain. Check receipts before resending.",
            ],
          ]}
        />
        <p>
          Receipts update persisted messages. Opening a conversation does not
          mark an outgoing message as read.
        </p>
      </Section>
      <Section id="inbox" title="Work with the tenant chat inbox">
        <p>
          Open the inbox from the tenant dashboard and choose a linked business
          number. History is scoped to that tenant, contact, and sender number.
          Campaign and API messages appear alongside normal chat messages.
        </p>
        <p>
          The inbox enforces a 24-hour reply window after the customer’s latest
          incoming message to the selected number. Outside that window, send an
          approved template through the template API or a campaign. Blocked
          contacts cannot be messaged.
        </p>
        <p>
          Share uploaded JPG/PNG images up to 5 MB, MP4/3GP videos and supported
          audio up to 16 MB, and PDF, text, Word, Excel, or PowerPoint documents
          up to 100 MB. WebP stickers must be 512 × 512 pixels and at most 100 KB
          for static stickers or 500 KB for animated stickers. Audio and stickers
          cannot include captions. Template headers accept compatible images,
          videos, or PDFs. Saved attachments are streamed from S3 after tenant
          authorization.
        </p>
        <InlineLink href="/docs/integration#embed">
          Embed the inbox in another application
        </InlineLink>
      </Section>
      <Section id="inbound-media" title="Keep incoming media in S3">
        <p>
          When the webhook worker receives an image, sticker, audio file, video,
          or document, it streams the file from Meta into your configured S3
          bucket. Chat and message API downloads read the saved S3 object, so
          they continue working after Meta’s download window closes.
        </p>
        <CodeBlock
          language="text"
          title="Incoming media object key"
          code="tenants/{tenantId}/media-inbound/{attachmentUUID}.{extension}"
        />
        <p>
          New incoming uploads use <code>tenants</code>. Existing files and
          database keys are not moved or rewritten by this path change. Gallery
          uploads keep their existing <code>tenants/{"{tenantId}"}/media/</code>{" "}
          prefix. Known-size files stream directly to S3, including small images
          and stickers. Unknown-size files use multipart uploads with 5 MiB
          parts and one part in flight. It validates size and any supplied
          checksum while streaming; it does not buffer the full file. Incoming
          files may be up to 100 MiB.
        </p>
        <p>
          A failed save leaves the webhook event retryable. The queue event is
          acknowledged only after S3 saving and the attachment’s database update
          finish. Replays reuse the attachment UUID and object key. The API and
          worker both need the existing S3 configuration and access permissions.
          Configure bucket lifecycle rules to retain these objects for your
          required history period.
        </p>
        <p>
          Run <code>npm run media:backfill-inbound</code> to scan old incoming
          media, then <code>npm run media:backfill-inbound -- --apply</code> to
          archive available files. The script creates missing attachments, skips
          saved files, and reports individual failures. It can recover media
          only while Meta still supplies the file. Unsupported events without
          downloadable media cannot be archived. Existing provider-only
          attachments retain their chat fallback.
        </p>
        <p>
          New media and the backfill store S3 keys, without complete URLs.
          Temporary provider URLs are removed from stored incoming media
          metadata. Chat and message history generate a fresh one-hour signed S3
          URL on each read, using the gallery’s configured bucket/domain. The
          inbox uses that URL and can retry through the authenticated streaming
          endpoint if needed.
        </p>
        <InlineLink href="/docs/external-apis#download-attachment">
          Download saved attachments with the API
        </InlineLink>
      </Section>
      <Section
        id="webhooks"
        title="Receive incoming messages and status receipts"
      >
        <p>
          The shared Meta callback is <code>{`${BACKEND_URL}/webhook/fb`}</code>
          . The GET route verifies the callback using the configured
          verification token; POST validates the provider signature and
          publishes accepted events to the webhook queue.
        </p>
        <p>
          The webhook consumer processes incoming messages, delivery receipts,
          and template status changes. Keep it running so sent messages and
          template approvals stay current in the dashboard.
        </p>
        <Notice title="An uncertain send needs investigation">
          If the connection fails after the provider accepts a request, retrying
          immediately can send a duplicate. Check the saved message and later
          receipts before deciding to send again.
        </Notice>
        <InlineLink href="/docs/external-apis#retries">
          Read the retry behavior
        </InlineLink>
      </Section>
    </DocArticle>
  );
}
