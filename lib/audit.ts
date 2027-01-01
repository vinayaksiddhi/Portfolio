import { getDb, schema } from '@/db'

export async function recordAudit(params: {
  entityType: string
  entityId: string
  action: string
  summary: string
  actorEmail: string
}) {
  try {
    const db = getDb()
    await db.insert(schema.auditLogs).values({
      entityType: params.entityType,
      entityId: params.entityId,
      action: params.action,
      summary: params.summary,
      actorEmail: params.actorEmail,
    })
  } catch (err) {
    console.warn('Audit log write skipped:', err)
  }
}
