import { Router } from 'express';
import { requirePermission } from '../middleware/auth.js';
import ContactMessage from '../models/ContactMessage.js';

function createDefaultMessagesStore() {
  return {
    list: () => ContactMessage.find({}).sort({ submittedAt: -1 }).lean(),
    deleteById: (id) => ContactMessage.findByIdAndDelete(id).lean(),
  };
}

export function createAdminMessagesRouter({
  requireAuth,
  messagesStore = createDefaultMessagesStore(),
  auditLogger = null,
} = {}) {
  const router = Router();
  router.use(requireAuth);

  router.get('/messages', requirePermission('messages.view'), async (req, res, next) => {
    try {
      const messages = await messagesStore.list();
      return res.json(messages);
    } catch (err) {
      return next(err);
    }
  });

  router.delete('/messages/:id', requirePermission('messages.delete'), async (req, res, next) => {
    try {
      const deleted = await messagesStore.deleteById(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: 'Contact message not found.' });
      }
      await auditLogger?.record({
        actor: req.user,
        action: 'message.delete',
        targetType: 'messages',
        targetId: req.params.id,
      });
      return res.json({ deleted: true, id: req.params.id });
    } catch (err) {
      return next(err);
    }
  });

  return router;
}
