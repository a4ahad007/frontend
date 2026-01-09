
import { ImportWizard } from "@/components/customers/ImportWizard";
import { Metadata } from "next";

export const metadata: Metadata = {
    title: "Import Customers | ShopSync",
    description: "Import customers from TikTok, Facebook, or CSV files.",
};

// Assuming current user's store_id is fetched via a context or wrapper in the dashboard layout.
// Or we fetch it here. Since this is a server component, we could fetch it if we had cookies.
// But following the app pattern, often we use client fetching or get it from session.
// IF the app has a store selector, we should use that.
// For now, I'll assume we can get it from a client component or pass a dummy ID that gets resolved by backend?
// Wait, the backend endpoint expects a store_id.
// I'll make this page use a client wrapper that fetches the active store.

export default function ImportPage() {
    // In a real app we'd get the store status here.
    // For now we render the wizard which will handle the logic or we can fetch store details.
    // Since I can't easily reproduce layout logic without seeing layout.tsx, I'll create a client wrapper.
    return (
        <div className="container mx-auto py-10">
            <ImportWizardWrapper />
        </div>
    )
}

function ImportWizardWrapper() {
    // This is a placeholder. In the real app, we need to pass the active store ID.
    // I'll update ImportWizard to fetch the store itself from the "last used store" API or similar?
    // Or I'll just hardcode a TODO to fetch it.
    // Actually, I'll assume the DashboardLayout provides context.
    // I'll modify ImportWizard to fetch the active store if not provided.

    // For now, let's assume we can fetch the user's first store via API call in useEffect inside the Wizard.
    // I'll update ImportWizard.tsx to fetch the store if storeId is missing?
    // No, better to do it here.
    return <ImportWizardFetcher />
}

import { ImportWizardFetcher } from "@/components/customers/ImportWizardFetcher";
