import prisma from '@/lib/db';

function toApi(row: Record<string, unknown> | null) {
  if (!row) return null;
  const { id, ...rest } = row as { id: number; [key: string]: unknown };
  return { _id: String(id), ...rest };
}

export const Message = {
  async create(data: { name: string; email: string; subject: string; message: string; category: 'general' | 'copyright' | 'business' }) {
    const row = await prisma.message.create({ data });
    return toApi(row as unknown as Record<string, unknown>);
  },

  async findAll(filter: { status?: string; category?: string; search?: string } = {}) {
    const where: Record<string, unknown> = {};
    if (filter.status)   where.status   = filter.status;
    if (filter.category) where.category = filter.category;
    if (filter.search) {
      where.OR = [
        { name:    { contains: filter.search } },
        { email:   { contains: filter.search } },
        { subject: { contains: filter.search } },
      ];
    }
    const rows = await prisma.message.findMany({ where, orderBy: { createdAt: 'desc' } });
    return rows.map(toApi);
  },

  async findById(id: string) {
    const row = await prisma.message.findUnique({ where: { id: parseInt(id) } });
    return toApi(row as Record<string, unknown> | null);
  },

  async setStatus(id: string, status: 'read' | 'unread') {
    const row = await prisma.message.update({ where: { id: parseInt(id) }, data: { status } });
    return toApi(row as unknown as Record<string, unknown>);
  },

  async delete(id: string) {
    try {
      await prisma.message.delete({ where: { id: parseInt(id) } });
      return true;
    } catch { return false; }
  },

  async countUnread() {
    return prisma.message.count({ where: { status: 'unread' } });
  },
};
