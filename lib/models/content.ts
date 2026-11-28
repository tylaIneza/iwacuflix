import prisma from '@/lib/db';

function toApi(row: Record<string, unknown> | null) {
  if (!row) return null;
  const { id, ...rest } = row as { id: number; [key: string]: unknown };
  return { _id: String(id), ...rest, views: Number((rest.views as number) ?? 0) };
}

// 'agasobanuye' | 'original' | null (not set). Anything else → null.
function normalizeVersion(v: unknown): 'agasobanuye' | 'original' | null {
  return v === 'agasobanuye' || v === 'original' ? v : null;
}
// Translator only makes sense for Agasobanuye titles.
function normalizeTranslator(version: unknown, t: unknown): string | null {
  if (normalizeVersion(version) !== 'agasobanuye') return null;
  return typeof t === 'string' && t.trim() ? t.trim().slice(0, 100) : null;
}

export const Content = {
  async findAll(filter: { isPublished?: boolean; type?: string; category?: string; search?: string; limit?: number; version?: string } = {}) {
    const where: Record<string, unknown> = {};
    if (filter.isPublished !== undefined) where.isPublished = filter.isPublished;
    if (filter.type)     where.type     = filter.type;
    if (filter.category) where.category = { contains: filter.category };
    // version: 'agasobanuye' | 'original' | 'unset' (not classified yet)
    if (filter.version === 'agasobanuye' || filter.version === 'original') where.version = filter.version;
    else if (filter.version === 'unset') where.version = null;
    if (filter.search) {
      where.OR = [
        { title:       { contains: filter.search } },
        { description: { contains: filter.search } },
        { category:    { contains: filter.search } },
        { translator:  { contains: filter.search } },
      ];
    }
    // Optional cap — omitted means "all rows" (original behaviour).
    const take = filter.limit && filter.limit > 0 ? Math.min(filter.limit, 200) : undefined;
    const rows = await prisma.content.findMany({ where, orderBy: { createdAt: 'desc' }, ...(take && { take }) });
    return rows.map(toApi);
  },

  async findById(id: string) {
    const row = await prisma.content.findUnique({ where: { id: parseInt(id) } });
    return toApi(row as Record<string, unknown> | null);
  },

  async create(data: Record<string, unknown>) {
    const row = await prisma.content.create({
      data: {
        title:       data.title as string,
        description: data.description as string,
        thumbnail:   data.thumbnail as string,
        videoUrl:    data.videoUrl as string,
        type:        data.type as 'movie' | 'series',
        category:    data.category as string,
        season:      (data.season as number) ?? null,
        episode:     (data.episode as number) ?? null,
        isPublished: !!(data.isPublished),
        version:     normalizeVersion(data.version),
        translator:  normalizeTranslator(data.version, data.translator),
      },
    });
    return toApi(row as unknown as Record<string, unknown>);
  },

  async update(id: string, data: Record<string, unknown>) {
    const allowed = ['title','description','thumbnail','videoUrl','type','category','season','episode','isPublished'];
    const updateData: Record<string, unknown> = {};
    for (const key of allowed) {
      if (data[key] !== undefined) {
        updateData[key] = key === 'isPublished' ? !!(data[key]) : (data[key] ?? null);
      }
    }
    if (data.version !== undefined) {
      updateData.version    = normalizeVersion(data.version);
      updateData.translator = normalizeTranslator(data.version, data.translator);
    } else if (data.translator !== undefined) {
      updateData.translator = typeof data.translator === 'string' && data.translator.trim() ? data.translator.trim().slice(0, 100) : null;
    }
    if (!Object.keys(updateData).length) return this.findById(id);
    const row = await prisma.content.update({ where: { id: parseInt(id) }, data: updateData });
    return toApi(row as unknown as Record<string, unknown>);
  },

  async togglePublish(id: string) {
    const current = await prisma.content.findUnique({ where: { id: parseInt(id) } });
    if (!current) return null;
    const row = await prisma.content.update({
      where: { id: parseInt(id) },
      data:  { isPublished: !current.isPublished },
    });
    return toApi(row as unknown as Record<string, unknown>);
  },

  async delete(id: string) {
    try {
      await prisma.content.delete({ where: { id: parseInt(id) } });
      return true;
    } catch { return false; }
  },

  async recordView(id: string) {
    const row = await prisma.content.update({
      where: { id: parseInt(id) },
      data:  { views: { increment: 1 } },
    });
    return toApi(row as unknown as Record<string, unknown>);
  },

  async topByViews(limit = 10) {
    const rows = await prisma.content.findMany({
      where:   { isPublished: true },
      orderBy: { views: 'desc' },
      take:    limit,
    });
    return rows.map(toApi);
  },

  /** archive.org identifiers already imported (from their download URLs). */
  async archiveVideoUrls(): Promise<string[]> {
    const rows = await prisma.content.findMany({
      where: { videoUrl: { startsWith: 'https://archive.org/download/' } },
      select: { videoUrl: true },
    });
    return rows.map((r) => r.videoUrl);
  },

  /** Set Agasobanuye / Original for many titles at once. Returns how many changed. */
  async setVersionMany(ids: string[], version: unknown, translator?: unknown) {
    const numeric = ids.map((x) => parseInt(x)).filter((n) => Number.isInteger(n) && n > 0);
    if (!numeric.length) return 0;
    const data: Record<string, unknown> = { version: normalizeVersion(version) };
    // Only overwrite translator names when one is given (or when leaving Agasobanuye).
    if (data.version !== 'agasobanuye') data.translator = null;
    else if (typeof translator === 'string' && translator.trim()) data.translator = translator.trim().slice(0, 100);
    const res = await prisma.content.updateMany({ where: { id: { in: numeric } }, data });
    return res.count;
  },

  async count(filter: { isPublished?: boolean; type?: string } = {}) {
    const where: Record<string, unknown> = {};
    if (filter.isPublished !== undefined) where.isPublished = filter.isPublished;
    if (filter.type) where.type = filter.type;
    return prisma.content.count({ where });
  },

  async totalViews() {
    const result = await prisma.content.aggregate({ _sum: { views: true } });
    return Number(result._sum.views ?? 0);
  },
};
