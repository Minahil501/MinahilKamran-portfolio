import { notFound } from "next/navigation";
import { getResourceConfig } from "@/lib/admin/resources";
import { DataTable } from "@/components/admin/DataTable";

export default function ResourceListPage({ params }: { params: { resource: string } }) {
  const config = getResourceConfig(params.resource);
  if (!config) notFound();

  return <DataTable config={config} />;
}
