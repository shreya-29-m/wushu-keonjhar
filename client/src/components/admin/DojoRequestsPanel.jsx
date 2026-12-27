import { useCallback, useEffect, useState } from 'react';
import {
  deleteAdminDojoRequest,
  listAdminDojoRequests,
  publishAdminDojoRequest,
  reviewAdminDojoRequest,
  updateAdminDojoRequest,
} from '../../services/adminService';
import Button from '../common/Button';
import { useToast } from '../../hooks/useToast';
import { hasPermission } from './adminSchemas';

export default function DojoRequestsPanel({ user }) {
  const toast = useToast();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const [editingId, setEditingId] = useState('');
  const [editDraft, setEditDraft] = useState({});

  const canEdit = hasPermission(user, 'dojos.edit');
  const canCreate = hasPermission(user, 'dojos.create');
  const canDelete = hasPermission(user, 'dojos.delete');

  const refresh = useCallback(async () => {
    setError('');
    try {
      const data = await listAdminDojoRequests();
      setRequests(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load dojo enquiries.');
    }
  }, []);

  useEffect(() => {
    let active = true;
    listAdminDojoRequests()
      .then((data) => {
        if (!active) return;
        setRequests(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unable to load dojo enquiries.');
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleStatusChange(id, status) {
    setError('');
    setStatusMsg('');
    try {
      await reviewAdminDojoRequest(id, { status, adminNotes: editDraft.adminNotes || '' });
      const msg = `Enquiry marked as ${status}.`;
      setStatusMsg(msg);
      toast.success(msg);
      await refresh();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Status update failed.';
      setError(msg);
      toast.error(msg);
    }
  }

  async function handlePublish(id) {
    setError('');
    setStatusMsg('');
    try {
      const res = await publishAdminDojoRequest(id);
      const msg = `Created hidden draft "${res?.dojo?.dojoName || 'Dojo'}" in Dojos. Assign a Head Coach, photo, and map pin before showing it.`;
      setStatusMsg(msg);
      toast.success(msg);
      await refresh();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Publish failed.';
      setError(msg);
      toast.error(msg);
    }
  }

  async function handleSaveEdit(id) {
    setError('');
    setStatusMsg('');
    try {
      await updateAdminDojoRequest(id, editDraft);
      setEditingId('');
      const msg = 'Dojo enquiry details updated.';
      setStatusMsg(msg);
      toast.success(msg);
      await refresh();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Save failed.';
      setError(msg);
      toast.error(msg);
    }
  }

  async function handleDelete(id) {
    setError('');
    try {
      await deleteAdminDojoRequest(id);
      toast.success('Dojo enquiry deleted.');
      await refresh();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Delete failed.';
      setError(msg);
      toast.error(msg);
    }
  }

  return (
    <div className="space-y-gutter-md">
      <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
        Dojo Feature Enquiries ({requests.length})
      </h2>
      {error && (
        <p role="alert" className="font-body text-body-sm text-red-600 dark:text-red-400">
          {error}
        </p>
      )}
      {statusMsg && (
        <p role="status" className="font-body text-body-sm text-light-primary dark:text-dark-primary">
          {statusMsg}
        </p>
      )}
      {loading ? (
        <p className="font-body text-body-sm">Loading submitted dojo enquiries...</p>
      ) : requests.length === 0 ? (
        <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          No dojo feature enquiries submitted yet.
        </p>
      ) : (
        <ul className="space-y-gutter-md">
          {requests.map((req) => (
            <li
              key={req.id}
              className="p-gutter-lg rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low space-y-3"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                      {req.dojoName}
                    </h3>
                    <span className="px-2 py-0.5 rounded-sm bg-light-surface-variant dark:bg-dark-surface-variant font-label text-label-sm uppercase">
                      {req.status}
                    </span>
                    {req.publishedDojoId && (
                      <span className="px-2 py-0.5 rounded-sm bg-light-primary text-light-on-primary font-label text-label-sm uppercase">
                        Published
                      </span>
                    )}
                  </div>
                  <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {req.fullAddress}, {req.districtLocation}
                  </p>
                  <p className="font-body text-body-sm">
                    Head Coach: <strong>{req.headCoachName}</strong> ·{' '}
                    <a href={`tel:${req.contactPhone}`} className="text-light-primary dark:text-dark-primary underline">
                      {req.contactPhone}
                    </a>
                    {req.email && (
                      <>
                        {' · '}
                        <a href={`mailto:${req.email}`} className="text-light-primary dark:text-dark-primary underline">
                          {req.email}
                        </a>
                      </>
                    )}
                  </p>
                  {req.comment && (
                    <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Comment: {req.comment}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap gap-2">
                  {canEdit && (
                    <Button
                      variant="surface"
                      onClick={() => {
                        setEditingId(editingId === req.id ? '' : req.id);
                        setEditDraft({
                          dojoName: req.dojoName,
                          headCoachName: req.headCoachName,
                          contactPhone: req.contactPhone,
                          districtLocation: req.districtLocation,
                          fullAddress: req.fullAddress,
                          adminNotes: req.adminNotes || '',
                        });
                      }}
                      className="px-3 py-1 text-label-sm"
                    >
                      {editingId === req.id ? 'Cancel Edit' : 'Edit Info'}
                    </Button>
                  )}
                  {canEdit && req.status === 'pending' && (
                    <Button
                      variant="surface"
                      onClick={() => handleStatusChange(req.id, 'reviewed')}
                      className="px-3 py-1 text-label-sm"
                    >
                      Mark Reviewed
                    </Button>
                  )}
                  {canEdit && req.status !== 'approved' && (
                    <Button
                      variant="primary"
                      onClick={() => handleStatusChange(req.id, 'approved')}
                      className="px-3 py-1 text-label-sm"
                    >
                      Approve
                    </Button>
                  )}
                  {canEdit && req.status !== 'rejected' && (
                    <Button
                      variant="surface"
                      onClick={() => handleStatusChange(req.id, 'rejected')}
                      className="px-3 py-1 text-label-sm"
                    >
                      Reject
                    </Button>
                  )}
                  {canCreate && req.status === 'approved' && (
                    <Button variant="primary" onClick={() => handlePublish(req.id)} className="px-3 py-1 text-label-sm">
                      {req.publishedDojoId ? 'Republish' : 'Publish to Website'}
                    </Button>
                  )}
                  {canDelete && (
                    <Button
                      variant="surface"
                      onClick={() => handleDelete(req.id)}
                      className="px-3 py-1 text-label-sm text-red-600 dark:text-red-400"
                    >
                      Delete
                    </Button>
                  )}
                </div>
              </div>

              {editingId === req.id && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60">
                  <input
                    type="text"
                    value={editDraft.dojoName || ''}
                    onChange={(e) => setEditDraft((d) => ({ ...d, dojoName: e.target.value }))}
                    placeholder="Dojo Name"
                    className="rounded border px-2 py-1 text-sm bg-light-surface dark:bg-dark-surface"
                  />
                  <input
                    type="text"
                    value={editDraft.headCoachName || ''}
                    onChange={(e) => setEditDraft((d) => ({ ...d, headCoachName: e.target.value }))}
                    placeholder="Head Coach"
                    className="rounded border px-2 py-1 text-sm bg-light-surface dark:bg-dark-surface"
                  />
                  <input
                    type="text"
                    value={editDraft.contactPhone || ''}
                    onChange={(e) => setEditDraft((d) => ({ ...d, contactPhone: e.target.value }))}
                    placeholder="Contact Phone"
                    className="rounded border px-2 py-1 text-sm bg-light-surface dark:bg-dark-surface"
                  />
                  <input
                    type="text"
                    value={editDraft.districtLocation || ''}
                    onChange={(e) => setEditDraft((d) => ({ ...d, districtLocation: e.target.value }))}
                    placeholder="District / Location"
                    className="rounded border px-2 py-1 text-sm bg-light-surface dark:bg-dark-surface"
                  />
                  <input
                    type="text"
                    value={editDraft.fullAddress || ''}
                    onChange={(e) => setEditDraft((d) => ({ ...d, fullAddress: e.target.value }))}
                    placeholder="Full Address"
                    className="rounded border px-2 py-1 text-sm bg-light-surface dark:bg-dark-surface sm:col-span-2"
                  />
                  <input
                    type="text"
                    value={editDraft.adminNotes || ''}
                    onChange={(e) => setEditDraft((d) => ({ ...d, adminNotes: e.target.value }))}
                    placeholder="Admin Follow-up Notes"
                    className="rounded border px-2 py-1 text-sm bg-light-surface dark:bg-dark-surface sm:col-span-2"
                  />
                  <Button variant="primary" onClick={() => handleSaveEdit(req.id)} className="px-3 py-1 text-label-sm">
                    Save Changes
                  </Button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
