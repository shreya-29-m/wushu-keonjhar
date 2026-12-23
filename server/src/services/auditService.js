import AuditLog from '../models/AuditLog.js';

const SENSITIVE_KEY_RE = /(password|pass|token|secret|recoverykey|apikey|hash|authorization|cookie|verificationcode)/i;

export function sanitizeAuditDetails(value, depth = 0) {
  if (value === null || value === undefined) return value;
  if (depth > 4) return '[truncated]';
  if (Array.isArray(value)) {
    return value.slice(0, 50).map((item) => sanitizeAuditDetails(item, depth + 1));
  }
  if (typeof value === 'object') {
    const clean = {};
    for (const [key, val] of Object.entries(value)) {
      if (SENSITIVE_KEY_RE.test(key)) {
        continue;
      }
      clean[key] = sanitizeAuditDetails(val, depth + 1);
    }
    return clean;
  }
  if (typeof value === 'string') {
    return value.slice(0, 400);
  }
  return value;
}

export function createAuditLogger({ writeEntry, queryEntries } = {}) {
  const defaultWrite = async (entry) => {
    if (AuditLog.db?.readyState !== 1) return entry;
    return AuditLog.create(entry);
  };
  const defaultQuery = async ({ filter = {}, skip = 0, limit = 20 }) => {
    if (AuditLog.db?.readyState !== 1) return { items: [], total: 0 };
    const [items, total] = await Promise.all([
      AuditLog.find(filter).sort({ timestamp: -1 }).skip(skip).limit(limit).lean(),
      AuditLog.countDocuments(filter),
    ]);
    return { items, total };
  };
  const sink = writeEntry || defaultWrite;
  const query = queryEntries || defaultQuery;

  return {
    async record({ actor = null, action, targetType, targetId = '', details = {}, status = 'success' }) {
      const entry = {
        id: `audit-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        timestamp: new Date(),
        actorId: String(actor?.id || actor?.sub || ''),
        actorName: String(actor?.name || ''),
        actorEmail: String(actor?.email || ''),
        actorRole: String(actor?.role || ''),
        action: String(action || 'unknown'),
        targetType: String(targetType || 'system'),
        targetId: String(targetId || ''),
        details: sanitizeAuditDetails(details),
        status: status === 'failure' ? 'failure' : 'success',
      };
      try {
        await sink(entry);
      } catch {
        // Never crash primary request flow if optional audit sink is unavailable
      }
      return entry;
    },
    async list(params = {}) {
      const { action = '', targetType = '', actor = '', status = '', fromDate = '', toDate = '', q = '' } = params;
      const page = Math.max(1, Number(params.page) || 1);
      const limit = Math.min(100, Math.max(1, Number(params.limit) || 20));
      const filter = {};
      if (action) filter.action = action;
      if (targetType) filter.targetType = targetType;
      if (status === 'success' || status === 'failure') filter.status = status;
      if (actor) {
        const safeActor = actor.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        filter.$or = [
          { actorId: new RegExp(safeActor, 'i') },
          { actorName: new RegExp(safeActor, 'i') },
          { actorEmail: new RegExp(safeActor, 'i') },
        ];
      }
      if (fromDate || toDate) {
        filter.timestamp = {};
        if (fromDate) filter.timestamp.$gte = new Date(`${fromDate}T00:00:00.000Z`);
        if (toDate) filter.timestamp.$lte = new Date(`${toDate}T23:59:59.999Z`);
      }
      if (q) {
        const safeQ = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const re = new RegExp(safeQ, 'i');
        filter.$and = [
          ...(filter.$and || []),
          { $or: [{ action: re }, { targetType: re }, { targetId: re }, { actorName: re }, { actorEmail: re }] },
        ];
      }
      const skip = (page - 1) * limit;
      const { items, total } = await query({ filter, skip, limit });
      return {
        items,
        total,
        page,
        limit,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      };
    },
  };
}
