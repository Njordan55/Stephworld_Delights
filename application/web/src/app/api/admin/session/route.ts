import {currentAdmin} from '@/admin/session';

export async function GET() {
  const admin = await currentAdmin();
  return Response.json(admin ? {role:admin.role} : {error:'unauthorized'}, {
    status:admin ? 200 : 401, headers:{'Cache-Control':'private, no-store'}
  });
}
