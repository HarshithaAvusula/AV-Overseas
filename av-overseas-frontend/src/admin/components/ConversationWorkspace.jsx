import React, { useEffect, useRef, useState } from 'react';
import {
  fetchAdminConversationDetail,
  sendAdminConversationMessage,
  flagAdminConversation
} from '../services/adminApi';

function formatDateTime(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleString(undefined, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

export default function ConversationWorkspace({
  assignmentId,
  apiBase,
  headers,
  getStatusLabel,
  onClose,
  onOpenAssignmentWorkspace,
  onUpdated,
  showToast
}) {
  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(false);
  const [messageInput, setMessageInput] = useState('');
  const [sending, setSending] = useState(false);
  const [flagBusy, setFlagBusy] = useState(false);

  const headersRef = useRef(headers);
  const toastRef = useRef(showToast);
  headersRef.current = headers;
  toastRef.current = showToast;

  const loadDetail = async () => {
    if (!assignmentId) return;
    setLoading(true);
    try {
      const res = await fetchAdminConversationDetail(apiBase, () => headersRef.current(), assignmentId);
      setDetail(res);
    } catch (err) {
      if (toastRef.current) toastRef.current(err.message || 'Unable to load conversation.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (assignmentId) loadDetail();
    else setDetail(null);
  }, [assignmentId]);

  if (!assignmentId) return null;

  const a = detail?.assignment;
  const student = detail?.student;
  const expert = detail?.expert;
  const messages = detail?.messages || [];
  const files = detail?.files || [];
  const meetings = detail?.meetings || [];

  const handleSend = async (e) => {
    e.preventDefault();
    if (!messageInput.trim()) return;
    setSending(true);
    try {
      const res = await sendAdminConversationMessage(apiBase, () => headersRef.current(), assignmentId, messageInput.trim());
      if (res.ok) {
        const newMsg = await res.json();
        setDetail((prev) => prev ? { ...prev, messages: [...(prev.messages || []), newMsg] } : prev);
        setMessageInput('');
        if (onUpdated) onUpdated();
      } else {
        if (toastRef.current) toastRef.current('Failed to send Admin message.', 'error');
      }
    } finally {
      setSending(false);
    }
  };

  const handleToggleFlag = async () => {
    if (!a) return;
    setFlagBusy(true);
    try {
      const nextFlag = !a.adminFlagged;
      const res = await flagAdminConversation(apiBase, () => headersRef.current(), assignmentId, nextFlag);
      if (res.ok) {
        setDetail((prev) => prev ? { ...prev, assignment: { ...prev.assignment, adminFlagged: nextFlag } } : prev);
        if (toastRef.current) toastRef.current(nextFlag ? 'Conversation flagged for review.' : 'Conversation flag cleared.', 'success');
        if (onUpdated) onUpdated();
      }
    } finally {
      setFlagBusy(false);
    }
  };

  return (
    <div className="admin-drawer-backdrop" style={{ justifyContent: 'center', alignItems: 'center' }} onClick={onClose}>
      <div
        className="admin-card"
        style={{ width: 'min(1120px, 96vw)', height: '86vh', display: 'flex', flexDirection: 'column', padding: 0, overflow: 'hidden' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="admin-drawer-header" style={{ padding: '1rem 1.35rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
              <span style={{ fontFamily: 'monospace', fontSize: '0.76rem', fontWeight: 700, background: '#E2E8F0', color: '#101B35', padding: '0.15rem 0.45rem', borderRadius: '6px' }}>
                {a?.referenceCode || '...'}
              </span>
              <h3 style={{ margin: 0, fontSize: '1.08rem', fontWeight: 800, color: '#101B35' }}>
                {a?.title || 'Loading conversation...'}
              </h3>
              {a && (
                <span className="badge badge-info">
                  {getStatusLabel ? getStatusLabel(a.status) : a.status}
                </span>
              )}
              {a?.adminFlagged && <span className="badge badge-danger">Flagged</span>}
            </div>
            <p style={{ margin: '0.2rem 0 0', fontSize: '0.8rem', color: '#64748B' }}>
              {student?.name || a?.studentName || '—'} • {expert?.name || a?.expertName || 'Unassigned'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            style={{ background: '#FFFFFF', border: '1px solid #CBD5E1', borderRadius: '8px', padding: '0.35rem 0.65rem', cursor: 'pointer', fontWeight: 700 }}
          >
            ✕
          </button>
        </div>

        <div className="admin-chat-grid">
          {/* Left Panel: Conversation Info */}
          <div style={{ borderRight: '1px solid #E2E8F0', padding: '1rem', overflowY: 'auto', background: '#F8FAFC', fontSize: '0.82rem', display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
            <div>
              <div style={{ fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', color: '#64748B', marginBottom: '0.35rem' }}>Participants</div>
              <div><strong>Student:</strong> {student?.name || a?.studentName || '—'}</div>
              <div style={{ color: '#64748B', fontSize: '0.75rem', marginBottom: '0.4rem' }}>{student?.email || ''}</div>
              <div><strong>Expert:</strong> {expert?.name || a?.expertName || 'Not yet assigned'}</div>
              <div style={{ color: '#64748B', fontSize: '0.75rem' }}>{expert?.email || ''}</div>
            </div>
            <div style={{ borderTop: '1px solid #E2E8F0', paddingTop: '0.75rem' }}>
              <div style={{ fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', color: '#64748B', marginBottom: '0.35rem' }}>Project</div>
              <div><strong>Subject:</strong> {a?.subject || '—'}</div>
              <div><strong>Deadline:</strong> {formatDateTime(a?.deadline)}</div>
            </div>
            <div style={{ borderTop: '1px solid #E2E8F0', paddingTop: '0.75rem' }}>
              <div style={{ fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', color: '#64748B', marginBottom: '0.35rem' }}>
                Shared Files ({files.length})
              </div>
              {files.length === 0 ? (
                <div style={{ color: '#94A3B8', fontSize: '0.76rem' }}>No files uploaded.</div>
              ) : (
                files.map((f) => (
                  <div key={f.id} style={{ fontSize: '0.76rem', marginBottom: '0.3rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    📄 {f.originalFileName}
                  </div>
                ))
              )}
            </div>
            <div style={{ borderTop: '1px solid #E2E8F0', paddingTop: '0.75rem' }}>
              <div style={{ fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', color: '#64748B', marginBottom: '0.35rem' }}>
                Meetings ({meetings.length})
              </div>
              {meetings.length === 0 ? (
                <div style={{ color: '#94A3B8', fontSize: '0.76rem' }}>No meetings scheduled.</div>
              ) : (
                meetings.map((m) => (
                  <div key={m.id} style={{ fontSize: '0.76rem', marginBottom: '0.3rem' }}>
                    📅 {m.title || m.type} ({m.status})
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Center Panel: Messages + Composer */}
          <div style={{ display: 'flex', flexDirection: 'column', minHeight: 0, background: '#FFFFFF' }}>
            <div style={{ flex: 1, overflowY: 'auto', padding: '1rem 1.25rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {loading && !detail ? (
                <div style={{ textAlign: 'center', color: '#64748B', padding: '2rem' }}>Loading messages...</div>
              ) : messages.length === 0 ? (
                <div style={{ textAlign: 'center', color: '#64748B', padding: '2rem' }}>
                  No messages exchanged in this project yet.
                </div>
              ) : (
                messages.map((msg) => {
                  const isAdminMsg = msg.senderRole === 'ADMIN';
                  return (
                    <div
                      key={msg.id}
                      style={{
                        alignSelf: isAdminMsg ? 'flex-end' : 'flex-start',
                        maxWidth: '78%',
                        background: isAdminMsg ? '#EFF6FF' : '#F8FAFC',
                        border: `1px solid ${isAdminMsg ? '#BFDBFE' : '#E2E8F0'}`,
                        borderRadius: '12px',
                        padding: '0.65rem 0.9rem'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.75rem', fontSize: '0.74rem', marginBottom: '0.25rem' }}>
                        <span style={{ fontWeight: 700, color: '#101B35' }}>
                          {msg.senderName}{' '}
                          <span style={{ color: isAdminMsg ? '#315EDE' : '#64748B', fontWeight: 600 }}>
                            · {msg.senderRole}
                          </span>
                        </span>
                        <span style={{ color: '#64748B' }}>{formatDateTime(msg.createdAt)}</span>
                      </div>
                      <div style={{ fontSize: '0.84rem', color: '#1E293B', whiteSpace: 'pre-wrap' }}>{msg.messageText}</div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.3rem', fontSize: '0.7rem', color: '#64748B' }}>
                        <span>{msg.isRead ? '✓✓ Read' : '✓ Sent'}</span>
                        {msg.containsContactInfo && (
                          <span style={{ color: '#DC2626', fontWeight: 700 }}>Privacy Guard Triggered</span>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <form onSubmit={handleSend} style={{ borderTop: '1px solid #E2E8F0', padding: '0.85rem 1.25rem', display: 'flex', gap: '0.6rem', background: '#F8FAFC' }}>
              <input
                type="text"
                className="form-input"
                style={{ flex: 1 }}
                placeholder="Send an Admin support or moderation message..."
                value={messageInput}
                onChange={(e) => setMessageInput(e.target.value)}
              />
              <button type="submit" className="btn btn-primary" disabled={sending || !messageInput.trim()}>
                {sending ? 'Sending...' : 'Send as Admin'}
              </button>
            </form>
          </div>

          {/* Right Panel: Admin Controls */}
          <div style={{ borderLeft: '1px solid #E2E8F0', padding: '1rem', background: '#F8FAFC', display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
            <div style={{ fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', color: '#64748B' }}>
              Admin Oversight
            </div>
            <p style={{ margin: 0, fontSize: '0.76rem', color: '#475569', lineHeight: 1.45 }}>
              Admin access and support messages are logged in the project audit trail.
            </p>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={handleToggleFlag}
              disabled={flagBusy || !a}
              style={{ color: a?.adminFlagged ? '#16A36A' : '#DC2626' }}
            >
              {a?.adminFlagged ? 'Clear Flag' : 'Flag Conversation'}
            </button>
            {a && onOpenAssignmentWorkspace && (
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  onClose();
                  onOpenAssignmentWorkspace(a);
                }}
              >
                Open Full Assignment
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
