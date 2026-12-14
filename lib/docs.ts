import { API_BASE_URL } from "@/lib/constants";

export const documents = [
  {
    slug: "overview",
    href: "/docs",
    title: "Overview",
    group: "Start building",
    icon: "book",
    description:
      "Everything you need to connect your systems and build conversations with AV Bot.",
    sections: [
      { id: "explore", title: "Explore the documentation" },
      { id: "quickstart", title: "Your first API request" },
      { id: "how-it-works", title: "How it fits together" },
    ],
  },
  {
    slug: "integration",
    href: "/docs/integration",
    title: "Integration",
    group: "Start building",
    icon: "plug",
    description:
      "Connect a tenant, link your business tools, and bring WhatsApp into your workflow.",
    sections: [
      { id: "prerequisites", title: "Before you begin" },
      { id: "authentication", title: "Authentication" },
      { id: "connections", title: "Connect your systems" },
      { id: "embed", title: "Embed the chat inbox" },
      { id: "checklist", title: "Integration checklist" },
    ],
  },
  {
    slug: "template",
    href: "/docs/template",
    title: "Templates",
    group: "Core concepts",
    icon: "template",
    description:
      "Find approved templates, understand their inputs, and personalize each message with confidence.",
    sections: [
      { id: "lifecycle", title: "Template lifecycle" },
      { id: "discover", title: "Discover your templates" },
      { id: "parameters", title: "Dynamic parameters" },
      { id: "media", title: "Media and buttons" },
      { id: "selection", title: "Choose a template and sender" },
    ],
  },
  {
    slug: "whatsapp",
    href: "/docs/whatsapp",
    title: "WhatsApp",
    group: "Core concepts",
    icon: "message",
    description:
      "Understand message delivery, the chat inbox, and the shared send limit for every tenant.",
    sections: [
      { id: "send-paths", title: "Message sending paths" },
      { id: "rate-limits", title: "Tenant rate limits" },
      { id: "delivery", title: "Delivery and receipts" },
      { id: "inbox", title: "Chat inbox" },
      { id: "inbound-media", title: "Incoming media storage" },
      { id: "webhooks", title: "Incoming webhooks" },
    ],
  },
  {
    slug: "external-apis",
    href: "/docs/external-apis",
    title: "External APIs",
    group: "API reference",
    icon: "code",
    description:
      "Authenticate, fetch message history, discover templates, and send WhatsApp messages from your own backend.",
    sections: [
      { id: "base-url", title: "Base URL and headers" },
      { id: "list-messages", title: "Fetch messages" },
      { id: "download-attachment", title: "Download a saved attachment" },
      { id: "list-templates", title: "List templates" },
      { id: "send-message", title: "Send a template message" },
      { id: "errors", title: "Errors and status codes" },
      { id: "retries", title: "Retries and duplicate sends" },
    ],
  },
] as const;

export type DocumentSlug = (typeof documents)[number]["slug"];
export type DocumentInfo = (typeof documents)[number];
export function getDocument(slug: DocumentSlug) {
  return documents.find((document) => document.slug === slug)!;
}

export const listCurl = `curl --request POST '${API_BASE_URL}/templates' \\
  --header 'Authorization: Bearer YOUR_TENANT_TOKEN' \\
  --header 'Content-Type: application/json' \\
  --data '{"tenantId": 1}'`;

export const messagesCurl = `curl --get '${API_BASE_URL}/messages' \\
  --header 'Authorization: Bearer YOUR_TENANT_TOKEN' \\
  --data-urlencode 'tenantId=1' \\
  --data-urlencode 'phone=919876543210' \\
  --data-urlencode 'type=TEMPLATE' \\
  --data-urlencode 'page=1' \\
  --data-urlencode 'pageSize=20'`;

export const messagesJavascript = `// Run this on your integration backend.
const query = new URLSearchParams({
  tenantId: "1",
  phone: "919876543210", // Omit to fetch all contacts.
  type: "TEMPLATE", // Omit to fetch all message types.
  page: "1",
  pageSize: "20",
});
const response = await fetch("${API_BASE_URL}/messages?" + query, {
  headers: { Authorization: "Bearer " + process.env.TENANT_BEARER_TOKEN },
});
const result = await response.json();
if (!response.ok) throw new Error(result.msg);
console.log(result.data);
// While result.hasMore is true, increment page and keep the same filters.`;

export const sendBody = {
  tenantId: 1,
  template_name: "order_update",
  language: "en_US",
  to: "+919876543210",
  parameters: { "body.1": "Alex", "body.2": "ORD-123" },
};
export const sendCurl = `curl --request POST '${API_BASE_URL}/messages/template' \\
  --header 'Authorization: Bearer YOUR_TENANT_TOKEN' \\
  --header 'Content-Type: application/json' \\
  --data '${JSON.stringify(sendBody, null, 2)}'`;

export const listJavascript = `const response = await fetch(
  "${API_BASE_URL}/templates",
  {
    method: "POST",
    headers: {
      Authorization: "Bearer " + process.env.TENANT_BEARER_TOKEN,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ tenantId: 1 }),
  },
);

const result = await response.json();
if (!response.ok) throw new Error(result.msg);
console.log(result.data);`;

export const sendJavascript = `// Run this on your integration backend.
const response = await fetch(
  "${API_BASE_URL}/messages/template",
  {
    method: "POST",
    headers: {
      Authorization: "Bearer " + process.env.TENANT_BEARER_TOKEN,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(${JSON.stringify(sendBody, null, 6)}),
  },
);

const result = await response.json();
if (!response.ok) throw new Error(result.msg);
console.log(result.messageId);`;
