import React, { useCallback, useEffect, useRef, useState } from 'react';
import StatCard from '../components/StatCard';
import {
  fetchAdminDbHealth,
  fetchAdminDbTables,
  fetchAdminDbTableSchema,
  fetchAdminDbTableRecords,
  executeAdminDbQuery
} from '../services/adminApi';

const QUICK_QUERIES = [
  { label: 'View Users', sql: 'SELECT id, name, email, role, is_active, created_at FROM users ORDER BY created_at DESC LIMIT 20' },
  { label: 'View Assignments', sql: 'SELECT id, title, subject, university_name, status, deadline FROM assignments ORDER BY created_at DESC LIMIT 20' },
  { label: 'View Payments', sql: 'SELECT * FROM payments ORDER BY created_at DESC LIMIT 20' },
  { label: 'View Meetings', sql: 'SELECT id, title, type, status, scheduled_at, platform FROM meetings ORDER BY scheduled_at DESC LIMIT 20' },
  { label: 'View Assignment Activities', sql: 'SELECT id, action, old_status, new_status, description, created_at FROM assignment_activities ORDER BY created_at DESC LIMIT 20' }
];

export default function DatabaseDashboard({ apiBase, headers, showToast }) {
  const [health, setHealth] = useState(null);
  const [tables, setTables] = useState([]);
  const [selectedTable, setSelectedTable] = useState('users');
  const [explorerTab, setExplorerTab] = useState('records');

  const [schemaData, setSchemaData] = useState({ columns: [], relationships: [] });
  const [recordsData, setRecordsData] = useState({ rows: [], totalItems: 0, totalPages: 1, page: 0 });
  const [loadingExplorer, setLoadingExplorer] = useState(false);

  const [sqlInput, setSqlInput] = useState(QUICK_QUERIES[1].sql);
  const [queryResult, setQueryResult] = useState(null);
  const [runningQuery, setRunningQuery] = useState(false);

  const headersRef = useRef(headers);
  const toastRef = useRef(showToast);
  headersRef.current = headers;
  toastRef.current = showToast;

  const loadOverview = useCallback(async () => {
    try {
      const [h, t] = await Promise.all([
        fetchAdminDbHealth(apiBase, () => headersRef.current()),
        fetchAdminDbTables(apiBase, () => headersRef.current())
      ]);
      setHealth(h);
      setTables(t);
    } catch (err) {
      if (toastRef.current) toastRef.current(err.message || 'Database health check failed.', 'error');
    }
  }, [apiBase]);

  const loadTableDetails = useCallback(async (tbl, page = 0) => {
    if (!tbl) return;
    setLoadingExplorer(true);
    try {
      const [sch, rec] = await Promise.all([
        fetchAdminDbTableSchema(apiBase, () => headersRef.current(), tbl),
        fetchAdminDbTableRecords(apiBase, () => headersRef.current(), tbl, page, 15)
      ]);
      setSchemaData(sch);
      setRecordsData(rec);
    } catch (err) {
      if (toastRef.current) toastRef.current(err.message || 'Unable to inspect table.', 'error');
    } finally {
      setLoadingExplorer(false);
    }
  }, [apiBase]);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  useEffect(() => {
    loadTableDetails(selectedTable, 0);
  }, [selectedTable, loadTableDetails]);

  const handleRunQuery = async () => {
    setRunningQuery(true);
    try {
      const res = await executeAdminDbQuery(apiBase, () => headersRef.current(), sqlInput);
      const body = await res.json().catch(() => ({}));
      if (res.ok) {
        setQueryResult(body);
      } else {
        if (toastRef.current) toastRef.current(body.error || 'Query execution failed.', 'error');
      }
    } finally {
      setRunningQuery(false);
    }
  };

  const recordCols = recordsData.rows.length > 0 ? Object.keys(recordsData.rows[0]) : [];
  const queryCols = queryResult?.rows?.length > 0 ? Object.keys(queryResult.rows[0]) : [];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div className="admin-page-header">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
            <h1 className="admin-page-title">Database Management</h1>
            <span className="badge badge-success">
              ● {health ? `${health.engine} ${health.version} (${health.responseMs}ms)` : 'Connecting...'}
            </span>
          </div>
          <p className="admin-page-subtitle">
            Monitor database health, inspect schemas and review stored application records.
          </p>
        </div>
        <button type="button" className="btn btn-secondary" onClick={loadOverview}>
          Refresh Health
        </button>
      </div>

      <div className="admin-projects-kpi-grid">
        <StatCard
          label="Managed Tables"
          value={health?.managedTables ?? tables.length}
          badgeText="Schema"
          hint="Core application tables"
          accent="#315EDE"
        />
        <StatCard
          label="User Records"
          value={health?.userCount ?? 0}
          badgeText="Users"
          hint="Registered accounts"
          accent="#16A36A"
        />
        <StatCard
          label="Assignments"
          value={health?.assignmentCount ?? 0}
          badgeText="Projects"
          hint="Stored assignment records"
          accent="#E9A23B"
        />
        <StatCard
          label="Activity Records"
          value={health?.activityCount ?? 0}
          badgeText="Audit"
          hint="Assignment activity entries"
          accent="#475569"
        />
      </div>

      <div className="admin-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.9rem', flexWrap: 'wrap', gap: '0.5rem' }}>
          <div>
            <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700, color: '#101B35' }}>Database Tables Explorer</h3>
            <p style={{ margin: '0.2rem 0 0', fontSize: '0.8rem', color: '#64748B' }}>
              {tables.length} managed tables • Select a table to inspect its structure and records.
            </p>
          </div>
        </div>

        <div className="admin-db-explorer-grid">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '0.5rem' }}>
            {tables.map((t) => {
              const active = selectedTable === t.name;
              return (
                <button
                  key={t.name}
                  type="button"
                  onClick={() => setSelectedTable(t.name)}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '0.5rem 0.65rem',
                    borderRadius: '8px',
                    border: 'none',
                    cursor: 'pointer',
                    background: active ? '#315EDE' : 'transparent',
                    color: active ? '#FFFFFF' : '#1E293B',
                    fontSize: '0.78rem',
                    fontWeight: 700,
                    textAlign: 'left'
                  }}
                >
                  <span>{t.label}</span>
                  <span style={{ opacity: active ? 0.9 : 0.65, fontSize: '0.72rem' }}>{t.rowCount}</span>
                </button>
              );
            })}
          </div>

          <div style={{ minWidth: 0 }}>
            <div style={{ display: 'flex', gap: '0.4rem', marginBottom: '0.75rem', borderBottom: '1px solid #E2E8F0', paddingBottom: '0.5rem' }}>
              {[
                { id: 'records', label: `Records (${recordsData.totalItems})` },
                { id: 'schema', label: `Schema (${schemaData.columns.length})` },
                { id: 'relationships', label: `Relationships (${schemaData.relationships.length})` }
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  className={`admin-drawer-tab ${explorerTab === tab.id ? 'active' : ''}`}
                  onClick={() => setExplorerTab(tab.id)}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {loadingExplorer ? (
              <div style={{ padding: '2rem', textAlign: 'center', color: '#64748B' }}>Inspecting {selectedTable}...</div>
            ) : explorerTab === 'records' ? (
              <>
                {recordsData.rows.length === 0 ? (
                  <div style={{ padding: '2rem', textAlign: 'center', color: '#64748B' }}>No records in {selectedTable}.</div>
                ) : (
                  <div className="table-container" style={{ width: '100%', display: 'block', overflowX: 'auto' }}>
                    <table className="premium-table" style={{ width: '100%' }}>
                      <thead>
                        <tr>
                          {recordCols.map((col) => (
                            <th key={col} style={{ fontSize: '0.74rem', whiteSpace: 'nowrap' }}>{col}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {recordsData.rows.map((row, idx) => (
                          <tr key={idx}>
                            {recordCols.map((col) => (
                              <td key={col} style={{ fontSize: '0.76rem', maxWidth: '220px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                {row[col] === null || row[col] === undefined ? '—' : String(row[col])}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
                <div className="admin-pagination">
                  <span>Page {recordsData.page + 1} of {Math.max(1, recordsData.totalPages)}</span>
                  <div style={{ display: 'flex', gap: '0.45rem' }}>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      disabled={recordsData.page <= 0}
                      onClick={() => loadTableDetails(selectedTable, recordsData.page - 1)}
                    >
                      Previous
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      disabled={recordsData.page + 1 >= recordsData.totalPages}
                      onClick={() => loadTableDetails(selectedTable, recordsData.page + 1)}
                    >
                      Next
                    </button>
                  </div>
                </div>
              </>
            ) : explorerTab === 'schema' ? (
              <div className="table-container" style={{ width: '100%', display: 'block' }}>
                <table className="premium-table" style={{ width: '100%' }}>
                  <thead>
                    <tr>
                      <th>Column</th>
                      <th>Type</th>
                      <th>Nullable</th>
                      <th>Key</th>
                      <th>Default</th>
                    </tr>
                  </thead>
                  <tbody>
                    {schemaData.columns.map((c) => (
                      <tr key={c.name}>
                        <td style={{ fontFamily: 'monospace', fontWeight: 700, fontSize: '0.8rem' }}>{c.name}</td>
                        <td style={{ fontSize: '0.8rem' }}>{c.type}({c.size})</td>
                        <td style={{ fontSize: '0.8rem' }}>{c.nullable ? 'YES' : 'NO'}</td>
                        <td>{c.primaryKey ? <span className="badge badge-info">PK</span> : '—'}</td>
                        <td style={{ fontSize: '0.78rem', color: '#64748B' }}>{c.defaultValue || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {schemaData.relationships.length === 0 ? (
                  <p style={{ color: '#64748B', fontSize: '0.84rem' }}>No foreign key relationships defined on {selectedTable}.</p>
                ) : (
                  schemaData.relationships.map((r, i) => (
                    <div key={i} style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '8px', padding: '0.65rem 0.9rem', fontSize: '0.82rem' }}>
                      <code>{selectedTable}.{r.column}</code> → <code>{r.referencesTable}.{r.referencesColumn}</code>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="admin-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem', flexWrap: 'wrap', gap: '0.5rem' }}>
          <div>
            <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700, color: '#101B35' }}>SQL Query Console</h3>
            <p style={{ margin: '0.2rem 0 0', fontSize: '0.8rem', color: '#64748B' }}>
              Read-only mode • Single-statement SELECT queries only (max 100 rows).
            </p>
          </div>
          <span className="badge badge-info">SELECT Only</span>
        </div>

        <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', marginBottom: '0.75rem' }}>
          {QUICK_QUERIES.map((q) => (
            <button
              key={q.label}
              type="button"
              className="btn btn-secondary"
              style={{ padding: '0.32rem 0.65rem', fontSize: '0.76rem' }}
              onClick={() => setSqlInput(q.sql)}
            >
              {q.label}
            </button>
          ))}
        </div>

        <textarea
          className="form-textarea"
          rows="3"
          style={{ fontFamily: 'monospace', fontSize: '0.82rem', marginBottom: '0.75rem' }}
          value={sqlInput}
          onChange={(e) => setSqlInput(e.target.value)}
        />

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
          <span style={{ fontSize: '0.76rem', color: '#64748B' }}>
            {queryResult ? `Returned ${queryResult.rowCount} row(s) in ${queryResult.executionMs}ms` : 'Sensitive columns such as password_hash are redacted.'}
          </span>
          <button type="button" className="btn btn-primary" onClick={handleRunQuery} disabled={runningQuery}>
            {runningQuery ? 'Running...' : 'Run Query'}
          </button>
        </div>

        {queryResult && queryResult.rows && queryResult.rows.length > 0 && (
          <div className="table-container" style={{ width: '100%', display: 'block', overflowX: 'auto' }}>
            <table className="premium-table" style={{ width: '100%' }}>
              <thead>
                <tr>
                  {queryCols.map((col) => (
                    <th key={col} style={{ fontSize: '0.74rem', whiteSpace: 'nowrap' }}>{col}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {queryResult.rows.map((row, idx) => (
                  <tr key={idx}>
                    {queryCols.map((col) => (
                      <td key={col} style={{ fontSize: '0.76rem', maxWidth: '220px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {row[col] === null || row[col] === undefined ? '—' : String(row[col])}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
