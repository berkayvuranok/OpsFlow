import { Suspense } from "react";
import RepositoriesPage from "./page.client";

export default function Page() {
  return (
    <Suspense fallback={<div className="p-8 text-muted-foreground">Loading...</div>}>
      <RepositoriesPage />
    </Suspense>
  );
}
