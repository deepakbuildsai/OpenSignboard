import { handleApi } from '../../../core/api.js';

export const dynamic = 'force-dynamic';
const handler = async (request, { params }) => handleApi(request, (await params).path);
export { handler as GET, handler as POST, handler as PUT, handler as PATCH, handler as DELETE };
