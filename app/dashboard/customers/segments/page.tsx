
import { SavedSegmentsPage } from "@/components/customers/SegmentsPageClient";
import { Metadata } from "next";

export const metadata: Metadata = {
    title: "Segments | ShopSync",
    description: "Create and manage customer segments.",
};

export default function SegmentsPage() {
    return <SavedSegmentsPage />
}
