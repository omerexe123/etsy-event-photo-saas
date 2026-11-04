import AdminPage from "@/app/admin/[slug]/page";

interface Props {
  params: Promise<{ slug: string }>;
}

export default async function SimpleSlugAdminPage({ params }: Props) {
  return <AdminPage params={params} />;
}
