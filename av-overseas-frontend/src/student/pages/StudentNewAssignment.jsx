import React, { useRef, useState } from 'react';

const SUBJECT_DOMAINS = [
  'Computer Science',
  'Software Engineering',
  'Data Science & AI',
  'Business & Finance',
  'Study Abroad',
  'Mathematics & Statistics',
  'Engineering',
  'Academic Writing & Research',
  'Other'
];

function formatFileSize(bytes) {
  if (!bytes) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function StudentNewAssignment({
  apiBase,
  headers,
  onCreated,
  onViewAssignments,
  showToast
}) {
  const rawTz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Kolkata';
  const localTz = rawTz === 'Asia/Calcutta' ? 'Asia/Kolkata' : rawTz;

  const [form, setForm] = useState({
    title: '',
    subject: 'Computer Science',
    universityName: '',
    wordCount: '',
    deadline: '',
    description: '',
    instructions: ''
  });
  const [files, setFiles] = useState([]);
  const [dragOver, setDragOver] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submittedRecord, setSubmittedRecord] = useState(null);
  const fileInputRef = useRef(null);

  const deadlineHoursAway = form.deadline
    ? (new Date(form.deadline).getTime() - Date.now()) / (1000 * 60 * 60)
    : null;
  const isPastDeadline = deadlineHoursAway !== null && deadlineHoursAway <= 0;
  const isUrgentDeadline = deadlineHoursAway !== null && deadlineHoursAway > 0 && deadlineHoursAway < 24;

  const addFiles = (incoming) => {
    const valid = Array.from(incoming || []).filter((f) => f.size <= 20 * 1024 * 1024);
    if (valid.length < (incoming?.length || 0) && showToast) {
      showToast('Files larger than 20 MB were skipped.', 'error');
    }
    setFiles((prev) => [...prev, ...valid]);
  };

  const removeFile = (idx) => {
    setFiles((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isPastDeadline) {
      if (showToast) showToast('Requested deadline cannot be in the past.', 'error');
      return;
    }
    setSubmitting(true);
    try {
      const payload = {
        title: form.title.trim(),
        subject: form.subject,
        universityName: form.universityName.trim() || null,
        wordCount: form.wordCount ? Number(form.wordCount) : null,
        deadline: new Date(form.deadline).toISOString(),
        description: form.description.trim(),
        instructions: form.instructions.trim() || null
      };

      const res = await fetch(`${apiBase}/assignments`, {
        method: 'POST',
        headers: headers(),
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        if (showToast) showToast(err.error || 'Failed to submit request.', 'error');
        return;
      }

      const created = await res.json();

      if (files.length > 0 && created?.id) {
        const authHeader = headers().Authorization;
        for (const file of files) {
          const fd = new FormData();
          fd.append('file', file);
          fd.append('assignmentId', created.id);
          fd.append('fileType', 'ORIGINAL_ASSIGNMENT');
          await fetch(`${apiBase}/files/upload`, {
            method: 'POST',
            headers: authHeader ? { Authorization: authHeader } : {},
            body: fd
          });
        }
      }

      setSubmittedRecord(created);
      if (showToast) showToast('Academic support request submitted.', 'success');
      if (onCreated) onCreated(created);
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedRecord) {
    return (
      <div style={{ maxWidth: '720px', margin: '0 auto' }}>
        <div className="admin-card" style={{ padding: '2rem' }}>
          <span className="badge badge-success" style={{ marginBottom: '0.75rem' }}>SUBMITTED</span>
          <h2 style={{ margin: '0 0 0.5rem', fontSize: '1.35rem', fontWeight: 800, color: '#101B35' }}>
            Request Submitted Successfully
          </h2>
          <p style={{ margin: '0 0 1.25rem', fontSize: '0.88rem', color: '#475569', lineHeight: 1.55 }}>
            Your request has been received. The AV Overseas team will review your requirements and allocate an appropriate academic expert.
          </p>
          <div style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '1rem 1.15rem', fontSize: '0.84rem', display: 'grid', gap: '0.5rem', marginBottom: '1.35rem' }}>
            <div><strong>Topic:</strong> {submittedRecord.title}</div>
            <div><strong>Reference ID:</strong> <code>{submittedRecord.id}</code></div>
            <div><strong>Submitted:</strong> {new Date().toLocaleString()} ({localTz})</div>
            <div><strong>Requested Deadline:</strong> {new Date(submittedRecord.deadline).toLocaleString()} ({localTz})</div>
          </div>
          <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-primary" onClick={onViewAssignments}>
              View My Assignments
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                setSubmittedRecord(null);
                setForm({ title: '', subject: 'Computer Science', universityName: '', wordCount: '', deadline: '', description: '', instructions: '' });
                setFiles([]);
              }}
            >
              Submit Another Request
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div className="admin-page-header">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
            <span className="badge badge-info" style={{ fontSize: '0.7rem', letterSpacing: '0.04em' }}>NEW REQUEST</span>
            <span style={{ fontSize: '0.78rem', color: '#64748B' }}>Required fields marked *</span>
          </div>
          <h1 className="admin-page-title" style={{ marginTop: '0.3rem' }}>Submit a New Request</h1>
          <p className="admin-page-subtitle">
            Share your academic requirements and let our team connect you with the right expert.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
        {/* 01. Request Information */}
        <div className="admin-card" style={{ padding: '1.4rem 1.5rem' }}>
          <div style={{ marginBottom: '1rem' }}>
            <div style={{ fontSize: '0.74rem', fontWeight: 800, color: '#315EDE', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              01. Request Information
            </div>
            <p style={{ margin: '0.2rem 0 0', fontSize: '0.82rem', color: '#64748B' }}>
              Tell us about your academic support request.
            </p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '0.95rem' }}>
            <div>
              <label className="form-label">Support Topic / Title *</label>
              <input
                className="form-input"
                required
                maxLength={160}
                placeholder="e.g. Spring Boot Microservices Architecture"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
            </div>
            <div>
              <label className="form-label">Subject Domain *</label>
              <select
                className="form-select"
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
              >
                {SUBJECT_DOMAINS.map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <div>
              <label className="form-label">University Name (Optional)</label>
              <input
                className="form-input"
                placeholder="Only if your request relates to a university"
                value={form.universityName}
                onChange={(e) => setForm({ ...form, universityName: e.target.value })}
              />
            </div>
          </div>
        </div>

        {/* 02. Academic Requirements */}
        <div className="admin-card" style={{ padding: '1.4rem 1.5rem' }}>
          <div style={{ marginBottom: '1rem' }}>
            <div style={{ fontSize: '0.74rem', fontWeight: 800, color: '#315EDE', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              02. Academic Requirements
            </div>
            <p style={{ margin: '0.2rem 0 0', fontSize: '0.82rem', color: '#64748B' }}>
              Specify your expected outcome and deadline.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '0.95rem', marginBottom: '0.95rem' }}>
            <div>
              <label className="form-label">Word Count Target (Optional)</label>
              <input
                type="number"
                min="1"
                className="form-input"
                placeholder="Applicable to essays & reports"
                value={form.wordCount}
                onChange={(e) => setForm({ ...form, wordCount: e.target.value })}
              />
            </div>
            <div>
              <label className="form-label">Requested Deadline *</label>
              <input
                type="datetime-local"
                className="form-input"
                required
                value={form.deadline}
                onChange={(e) => setForm({ ...form, deadline: e.target.value })}
              />
              <div style={{ fontSize: '0.74rem', color: '#64748B', marginTop: '0.25rem' }}>
                Timezone: {localTz}
              </div>
              {isPastDeadline && (
                <div style={{ fontSize: '0.75rem', color: '#DC2626', marginTop: '0.2rem', fontWeight: 600 }}>
                  Deadline must be in the future.
                </div>
              )}
              {isUrgentDeadline && (
                <div style={{ fontSize: '0.75rem', color: '#B45309', marginTop: '0.2rem', fontWeight: 600 }}>
                  Urgent: less than 24 hours away. Admin will review feasibility.
                </div>
              )}
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.95rem' }}>
            <div>
              <label className="form-label">Describe Your Requirements *</label>
              <textarea
                className="form-textarea"
                rows="3"
                required
                minLength={15}
                placeholder="Explain your goals, rubric, or areas where you need mentoring..."
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </div>
            <div>
              <label className="form-label">Specific Instructions (Optional)</label>
              <textarea
                className="form-textarea"
                rows="2"
                placeholder="Formatting, citation style, tech stack, or specific questions..."
                value={form.instructions}
                onChange={(e) => setForm({ ...form, instructions: e.target.value })}
              />
            </div>
          </div>
        </div>

        {/* 03. Supporting Documents */}
        <div className="admin-card" style={{ padding: '1.4rem 1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem', flexWrap: 'wrap', gap: '0.5rem' }}>
            <div>
              <div style={{ fontSize: '0.74rem', fontWeight: 800, color: '#315EDE', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                03. Supporting Documents
              </div>
              <p style={{ margin: '0.2rem 0 0', fontSize: '0.82rem', color: '#64748B' }}>
                Attach files that help us understand your requirements.
              </p>
            </div>
            <span className="badge badge-info">Optional</span>
          </div>

          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragOver(false);
              addFiles(e.dataTransfer.files);
            }}
            onClick={() => fileInputRef.current?.click()}
            style={{
              border: `2px dashed ${dragOver ? '#315EDE' : '#CBD5E1'}`,
              background: dragOver ? '#EFF6FF' : '#F8FAFC',
              borderRadius: '12px',
              padding: '1.6rem 1rem',
              textAlign: 'center',
              cursor: 'pointer',
              transition: 'all 0.15s ease'
            }}
          >
            <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#101B35', marginBottom: '0.25rem' }}>
              Drag and drop your files here, or browse from your device
            </div>
            <div style={{ fontSize: '0.76rem', color: '#64748B' }}>
              PDF, DOCX, PPTX, ZIP, JPG, PNG (up to 20 MB per file)
            </div>
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept=".pdf,.doc,.docx,.ppt,.pptx,.zip,.png,.jpg,.jpeg"
              style={{ display: 'none' }}
              onChange={(e) => addFiles(e.target.files)}
            />
          </div>

          {files.length > 0 && (
            <div style={{ marginTop: '0.85rem', display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
              {files.map((f, idx) => (
                <div key={`${f.name}-${idx}`} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.5rem 0.75rem', background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '8px', fontSize: '0.82rem' }}>
                  <span>
                    <strong>{f.name}</strong> <span style={{ color: '#64748B' }}>({formatFileSize(f.size)})</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => removeFile(idx)}
                    style={{ background: 'none', border: 'none', color: '#DC2626', fontWeight: 700, cursor: 'pointer' }}
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Before You Submit */}
        <div style={{ background: '#EFF6FF', border: '1px solid #BFDBFE', borderRadius: '12px', padding: '1rem 1.25rem', fontSize: '0.83rem', color: '#1E3A8A', lineHeight: 1.5 }}>
          <strong>Before you submit:</strong> Your request will first be reviewed by the AV Overseas team. Expert allocation and confirmation of the delivery deadline will follow the review.
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.65rem' }}>
          <button type="button" className="btn btn-secondary" onClick={onViewAssignments}>Cancel</button>
          <button type="submit" className="btn btn-primary" disabled={submitting || isPastDeadline}>
            {submitting ? 'Submitting...' : 'Submit Request'}
          </button>
        </div>
      </form>
    </div>
  );
}
