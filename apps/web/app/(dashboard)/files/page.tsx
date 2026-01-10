import { PremiumFeatureOverlay } from "@/modules/billing/ui/components/premium-feature-overlay";
import { RAGFilesView } from "@/modules/files/ui/views/rag-files-view";

import { Protect } from "@clerk/nextjs";

//Plan key from https://dashboard.clerk.com/apps/app_36TjnPJ85kkAP10TbgqgAERrUCR/instances/ins_36TjnRctCxDw0IHt4J1NTG3bcc1/billing/plans/cplan_37lJbPH9e6MrBW4ugQ3OXK0jBTZ?billing_plans_tab=org

export default function Page() {
  return (
    <Protect
      condition={(has) => has({ plan: "pro" })}
      fallback={
        <PremiumFeatureOverlay>
          <RAGFilesView />
        </PremiumFeatureOverlay>
      }
    >
      <RAGFilesView />
    </Protect>
  );
}
