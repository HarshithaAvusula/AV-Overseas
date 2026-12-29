import React, { useCallback, useEffect, useRef, useState } from 'react';

function formatDateTime(iso) {
  if (!iso) return 'No messages yet';
  return new Date(iso).toLocaleString(undefined, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  });
}

export default function StudentMessages({ apiBase, headers, onOpenChat }) {
  const [data, setData] = useState({ items: [], totalUnread: 0 });
  const [loading, setLoading] = useState(true);

  const headersRef = useRef(headers);
  headersRef.current = headers;

  const loadConversations = useCallback(async () => {
    try {
      const res = await fetch(`${apiBase}/student/conversations`, { headers: headersRef.current() });
      if (res.ok) setData(await res.json());
    } finally {
      setLoading(false);
    }
  }, [apiBase]);

  useEffect(() => {
    loadConversations();
  }, [loadConversations]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Your Conversations</h1>
          <p className="admin-page-subtitle">
            Communicate with your assigned experts about each academic support request.
          </p>
        </div>
        <button type="button" className="btn btn-secondary" onClick={loadConversations}>
          Refresh
        </button>
      </div>

      <div className="admin-card" style={{ padding: '1.35rem 1.5rem' }}>
        <div className="table-container" style={{ width: '100%', display: 'block' }}>
          <table className="premium-table" style={{ width: '100%' }}>
            <thead>
              <tr>
                <th>Subject</th>
                <th>Project & Last Message</th>
                <th>Expert</th>
                <th>Assignment Status</th>
                <th>Last Activity</th>
                <th>Unread</th>
                <th style={{ textAlign: 'right' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', padding: '2.5rem', color: '#64748B' }}>
                    Loading conversations...
                  </td>
                </tr>
              ) : data.items.length === 0 ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', padding: '2.5rem', color: '#64748B' }}>
                    No project conversations yet.
                  </td>
                </tr>
              ) : (
                data.items.map((c) => (
                  <tr key={c.id}>
                    <td><span className="badge badge-info">{c.subject}</span></td>
                    <td>
                      <div style={{ fontWeight: 700, color: '#101B35' }}>{c.title}</div>
                      {c.lastMessagePreview && (
                        <div style={{ fontSize: '0.75rem', color: '#64748B', marginTop: '0.15rem' }}>
                          {c.lastMessagePreview}
                        </div>
                      )}
                    </td>
                    <td style={{ fontWeight: 600, whiteSpace: 'nowrap' }}>{c.expertName}</td>
                    <td style={{ whiteSpace: 'nowrap' }}>
                      <span className="badge badge-info">{c.assignmentStatusLabel}</span>
                    </td>
                    <td style={{ fontSize: '0.78rem', color: '#64748B', whiteSpace: 'nowrap' }}>
                      {formatDateTime(c.lastActivity)}
                    </td>
                    <td>
                      {c.unreadCount > 0 ? (
                        <span className="badge badge-danger">{c.unreadCount}</span>
                      ) : (
                        <span style={{ fontSize: '0.8rem', color: '#94A3B8' }}>0</span>
                      )}
                    </td>
                    <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                      <button
                        type="button"
                        className="btn btn-primary"
                        style={{ padding: '0.35rem 0.75rem', fontSize: '0.78rem' }}
                        onClick={() => onOpenChat && onOpenChat(c)}
                      >
                        Open Chat
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
