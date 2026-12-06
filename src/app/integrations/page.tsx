import type { Metadata } from "next";
import { Integrations } from "@/features/portfolio/components/Integrations";
import { getIntegrations } from "@/lib/queries";

// Fresh data on every request, like the home page, so CMS edits show up on reload.
export const revalidate = 0;

export const metadata: Metadata = {
  title: "Integrations · Le Duc Trong",
  description: "Third-party services wired into shipped projects: payments, identity, AI, storage and messaging.",
};

export default async function IntegrationsPage() {
  const items = await getIntegrations();
  return (
    <div className="pt-16 pb-16">
      <Integrations initialItems={items} />
    </div>
  );
}
