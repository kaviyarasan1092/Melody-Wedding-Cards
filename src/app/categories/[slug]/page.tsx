import { redirect } from "next/navigation";

// Old free-form collection URLs now land on the browse page.
export default function LegacyCollectionPage() {
  redirect("/categories");
}
