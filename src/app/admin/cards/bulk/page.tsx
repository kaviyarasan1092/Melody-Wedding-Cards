import Link from "next/link";
import { BulkUpload } from "@/components/admin/BulkUpload";

export default function BulkUploadPage() {
  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h2 className="font-display text-xl text-navy">Bulk upload from ZIP</h2>
        <Link href="/admin/cards" className="text-sm text-navy/60 hover:text-vermilion">
          ← Back to all cards
        </Link>
      </div>
      <BulkUpload />
    </div>
  );
}
