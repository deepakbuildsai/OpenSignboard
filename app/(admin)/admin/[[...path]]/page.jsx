import Admin from '../../../../core/admin/Admin.jsx';

export default async function AdminPage({ params, searchParams }) {
  return <Admin path={(await params).path || []} query={await searchParams} />;
}
