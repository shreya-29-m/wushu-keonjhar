import { useCallback, useEffect, useState } from 'react';
import { deleteAdminMessage, listAdminMessages } from '../../services/adminService';
import Button from '../common/Button';
import { useToast } from '../../hooks/useToast';
import { hasPermission } from './adminSchemas';

export default function MessagesPanel({ user }) {
  const toast = useToast();
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const canDelete = hasPermission(user, 'messages.delete');

  const refreshMessages = useCallback(async () => {
    setError('');
    try {
      const data = await listAdminMessages();
      setMessages(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load contact messages.');
    }
  }, []);

  useEffect(() => {
    let active = true;
    listAdminMessages()
      .then((data) => {
        if (!active) return;
        setMessages(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unable to load contact messages.');
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleDelete(id) {
    setError('');
    try {
      await deleteAdminMessage(id);
      toast.success('Contact message deleted.');
      await refreshMessages();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to delete message.';
      setError(msg);
      toast.error(msg);
    }
  }

  return (
    <div className="space-y-gutter-md">
      <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
        Contact Messages ({messages.length})
      </h2>
      {error && (
        <p role="alert" className="font-body text-body-sm text-red-600 dark:text-red-400">
          {error}
        </p>
      )}
      {loading ? (
        <p className="font-body text-body-sm">Loading visitor messages...</p>
      ) : messages.length === 0 ? (
        <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          No visitor contact messages yet.
        </p>
      ) : (
        <ul className="space-y-gutter-sm">
          {messages.map((msg) => {
            const msgId = msg._id || msg.id;
            return (
              <li
                key={msgId}
                className="p-gutter-md rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                      {msg.visitorName} · {msg.inquiryTopic}
                    </p>
                    <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {msg.visitorEmail}
                      {msg.visitorPhone ? ` · ${msg.visitorPhone}` : ''} ·{' '}
                      {msg.submittedAt ? new Date(msg.submittedAt).toLocaleString() : ''}
                    </p>
                  </div>
                  {canDelete && (
                    <Button
                      variant="surface"
                      onClick={() => handleDelete(msgId)}
                      className="px-3 py-1 text-label-sm text-red-600 dark:text-red-400"
                    >
                      Delete
                    </Button>
                  )}
                </div>
                <p className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
                  {msg.messageBody}
                </p>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
