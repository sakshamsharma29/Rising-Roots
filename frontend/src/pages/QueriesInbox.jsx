import React, { useState, useEffect, useMemo } from 'react';

function QueriesInbox() {
  const API_URL = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:5000' : '');
  const token = localStorage.getItem('rr_token');
  const headers = useMemo(
    () => ({
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
    }),
    [token]
  );

  const [queries, setQueries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [selectedQuery, setSelectedQuery] = useState(null);

  const [replyMessage, setReplyMessage] = useState('');
  const [replyStatus, setReplyStatus] = useState('Contacted');
  const [adminNotes, setAdminNotes] = useState('');
  const [sendingReply, setSendingReply] = useState(false);
  const [savingNotes, setSavingNotes] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (type, message) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 4000);
  };

  const fetchQueries = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter !== 'All') params.append('status', statusFilter);
      if (search.trim()) params.append('search', search.trim());

      const res = await fetch(`${API_URL}/api/queries?${params.toString()}`, { headers });
      const data = await res.json();
      if (data.success && Array.isArray(data.data)) {
        setQueries(data.data);
        if (selectedQuery) {
          const updated = data.data.find((q) => (q.id || q._id) === (selectedQuery.id || selectedQuery._id));
          if (updated) {
            setSelectedQuery(updated);
            setAdminNotes(updated.adminNotes || '');
          }
        }
      }
    } catch (err) {
      showToast('error', 'Failed to load queries.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQueries();
  }, [statusFilter]);

  const handleSelectQuery = (q) => {
    setSelectedQuery(q);
    setAdminNotes(q.adminNotes || '');
    setReplyMessage('');
    setReplyStatus(q.status === 'Resolved' ? 'Resolved' : 'Contacted');
  };

  const handleUpdateStatusAndNotes = async (queryId, newStatus, notesValue) => {
    setSavingNotes(true);
    try {
      const res = await fetch(`${API_URL}/api/queries/${queryId}`, {
        method: 'PATCH',
        headers,
        body: JSON.stringify({
          ...(newStatus && { status: newStatus }),
          ...(notesValue !== undefined && { adminNotes: notesValue }),
        }),
      });
      const data = await res.json();
      if (data.success && data.data) {
        setQueries((prev) =>
          prev.map((q) => ((q.id || q._id) === queryId ? data.data : q))
        );
        setSelectedQuery(data.data);
        showToast('success', 'Query status & notes updated.');
      } else {
        showToast('error', data.message || 'Failed to update query.');
      }
    } catch (err) {
      showToast('error', 'Network error updating query.');
    } finally {
      setSavingNotes(false);
    }
  };

  const handleSendReply = async (e) => {
    e.preventDefault();
    if (!selectedQuery || !replyMessage.trim() || sendingReply) return;

    const queryId = selectedQuery.id || selectedQuery._id;
    setSendingReply(true);
    try {
      const res = await fetch(`${API_URL}/api/queries/${queryId}/reply`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          replyMessage: replyMessage.trim(),
          status: replyStatus,
        }),
      });
      const data = await res.json();
      if (data.success && data.data) {
        setQueries((prev) =>
          prev.map((q) => ((q.id || q._id) === queryId ? data.data : q))
        );
        setSelectedQuery(data.data);
        setAdminNotes(data.data.adminNotes || '');
        setReplyMessage('');
        showToast('success', `Email reply sent to ${data.data.email}!`);
      } else {
        showToast('error', data.message || 'Failed to send email reply.');
      }
    } catch (err) {
      showToast('error', 'Network error sending email reply.');
    } finally {
      setSendingReply(false);
    }
  };

  const handleDeleteQuery = async (queryId) => {
    if (!window.confirm('Delete this inquiry permanently?')) return;
    try {
      const res = await fetch(`${API_URL}/api/queries/${queryId}`, {
        method: 'DELETE',
        headers,
      });
      const data = await res.json();
      if (data.success) {
        setQueries((prev) => prev.filter((q) => (q.id || q._id) !== queryId));
        if (selectedQuery && (selectedQuery.id || selectedQuery._id) === queryId) {
          setSelectedQuery(null);
        }
        showToast('success', 'Query deleted.');
      }
    } catch (err) {
      showToast('error', 'Failed to delete query.');
    }
  };

  const counts = useMemo(() => {
    return {
      total: queries.length,
      newCount: queries.filter((q) => q.status === 'New').length,
      contacted: queries.filter((q) => q.status === 'Contacted').length,
      resolved: queries.filter((q) => q.status === 'Resolved').length,
    };
  }, [queries]);

  const statusBadge = (status) => {
    switch (status) {
      case 'New':
        return 'bg-amber-500/10 text-amber-400 border-amber-500/30';
      case 'Contacted':
        return 'bg-sky-500/10 text-sky-400 border-sky-500/30';
      case 'Resolved':
        return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30';
      default:
        return 'bg-gray-800 text-gray-300 border-gray-700';
    }
  };

  const cleanPhoneForWhatsApp = (phone = '') => {
    const digits = phone.replace(/[^0-9]/g, '');
    if (digits.length === 10) return `91${digits}`;
    return digits;
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Header */}
      <div className="bg-gradient-to-r from-gray-900 via-gray-900 to-gray-800 border border-gray-800 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-mono uppercase tracking-wider text-emerald-400 font-bold">
            Support & Inbound Leads
          </span>
          <h1 className="text-2xl font-extrabold text-white mt-1">Queries & Desk Inbox</h1>
          <p className="text-sm text-gray-400 mt-1">
            Review visitor inquiries from Contact Us / About Desk and send branded email replies from{' '}
            <span className="text-emerald-400 font-mono">risingroots.desk@gmail.com</span>.
          </p>
        </div>
        <button
          onClick={fetchQueries}
          className="bg-gray-800 hover:bg-gray-700 text-white font-semibold px-4 py-2.5 rounded-xl text-xs border border-gray-700 transition-colors cursor-pointer self-start sm:self-auto"
        >
          ↻ Refresh Inbox
        </button>
      </div>

      {toast && (
        <div
          className={`p-4 rounded-xl border text-sm font-semibold flex items-center justify-between ${
            toast.type === 'success'
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
              : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
          }`}
        >
          <span>{toast.message}</span>
          <button onClick={() => setToast(null)} className="text-xs opacity-70 hover:opacity-100">
            ✕
          </button>
        </div>
      )}

      {/* Summary Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-4">
          <div className="text-xs text-gray-400 font-medium">Loaded Inquiries</div>
          <div className="text-2xl font-black text-white mt-1">{counts.total}</div>
        </div>
        <div className="bg-gray-900 border border-amber-500/20 rounded-2xl p-4">
          <div className="text-xs text-amber-400 font-medium">New / Unanswered</div>
          <div className="text-2xl font-black text-amber-300 mt-1">{counts.newCount}</div>
        </div>
        <div className="bg-gray-900 border border-sky-500/20 rounded-2xl p-4">
          <div className="text-xs text-sky-400 font-medium">Contacted</div>
          <div className="text-2xl font-black text-sky-300 mt-1">{counts.contacted}</div>
        </div>
        <div className="bg-gray-900 border border-emerald-500/20 rounded-2xl p-4">
          <div className="text-xs text-emerald-400 font-medium">Resolved</div>
          <div className="text-2xl font-black text-emerald-300 mt-1">{counts.resolved}</div>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="flex flex-wrap gap-2">
          {['All', 'New', 'Contacted', 'Resolved'].map((tab) => (
            <button
              key={tab}
              onClick={() => setStatusFilter(tab)}
              className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                statusFilter === tab
                  ? 'bg-emerald-500 text-gray-950 border-emerald-400 shadow-lg shadow-emerald-500/20'
                  : 'bg-gray-900 text-gray-300 border-gray-800 hover:border-gray-700'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="flex gap-2">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && fetchQueries()}
            placeholder="Search name, email, phone, subject..."
            className="bg-gray-900 border border-gray-800 rounded-xl px-4 py-2 text-xs text-white focus:border-emerald-500 focus:outline-none w-full sm:w-64"
          />
          <button
            onClick={fetchQueries}
            className="bg-emerald-500 hover:bg-emerald-400 text-gray-950 font-bold px-4 py-2 rounded-xl text-xs cursor-pointer"
          >
            Search
          </button>
        </div>
      </div>

      {/* Inbox Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left List */}
        <div className="lg:col-span-5 space-y-3">
          {loading ? (
            <div className="bg-gray-900 border border-gray-800 rounded-2xl p-8 text-center text-sm text-gray-400">
              Loading queries from MongoDB...
            </div>
          ) : queries.length === 0 ? (
            <div className="bg-gray-900 border border-gray-800 rounded-2xl p-8 text-center">
              <div className="text-3xl mb-2">📭</div>
              <p className="text-sm font-semibold text-white">No queries found</p>
              <p className="text-xs text-gray-400 mt-1">
                Inquiries submitted via Contact Us or About Desk will appear here.
              </p>
            </div>
          ) : (
            queries.map((q) => {
              const id = q.id || q._id;
              const isSelected = selectedQuery && (selectedQuery.id || selectedQuery._id) === id;
              return (
                <div
                  key={id}
                  onClick={() => handleSelectQuery(q)}
                  className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-gray-800/90 border-emerald-500/60 shadow-lg shadow-emerald-500/10'
                      : 'bg-gray-900 border-gray-800 hover:border-gray-700'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="text-sm font-bold text-white truncate">{q.name}</h3>
                      <p className="text-xs text-gray-400 font-mono truncate">{q.email}</p>
                    </div>
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border shrink-0 ${statusBadge(q.status)}`}>
                      {q.status}
                    </span>
                  </div>

                  <div className="mt-2.5 text-xs font-semibold text-emerald-400 truncate">
                    {q.subject}
                  </div>
                  <p className="text-xs text-gray-400 mt-1 line-clamp-2">{q.message}</p>

                  <div className="mt-3 flex items-center justify-between text-[11px] text-gray-500 font-mono">
                    <span>{q.phone}</span>
                    <span>{q.createdAt ? new Date(q.createdAt).toLocaleDateString('en-IN') : ''}</span>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Right Detail & Reply Pane */}
        <div className="lg:col-span-7">
          {!selectedQuery ? (
            <div className="bg-gray-900 border border-gray-800 rounded-2xl p-12 text-center">
              <div className="text-4xl mb-3">✉️</div>
              <h3 className="text-base font-bold text-white">Select an Inquiry</h3>
              <p className="text-xs text-gray-400 mt-1 max-w-sm mx-auto">
                Click any query on the left to inspect contact details, add internal desk notes, update status, or email a reply directly.
              </p>
            </div>
          ) : (
            <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 space-y-6">
              {/* Top Info */}
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-gray-800 pb-4">
                <div>
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <h2 className="text-xl font-extrabold text-white">{selectedQuery.name}</h2>
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${statusBadge(selectedQuery.status)}`}>
                      {selectedQuery.status}
                    </span>
                  </div>
                  <p className="text-xs text-gray-400 font-mono mt-1">
                    {selectedQuery.email} &bull; {selectedQuery.phone}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    Market Interest: <span className="text-gray-300 font-semibold">{selectedQuery.marketInterest}</span>
                    {' • '}
                    Submitted: {selectedQuery.createdAt ? new Date(selectedQuery.createdAt).toLocaleString('en-IN') : 'N/A'}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {selectedQuery.phone && (
                    <a
                      href={`https://wa.me/${cleanPhoneForWhatsApp(selectedQuery.phone)}`}
                      target="_blank"
                      rel="noreferrer"
                      className="bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 font-bold px-3 py-1.5 rounded-xl text-xs transition-colors"
                    >
                      WhatsApp ↗
                    </a>
                  )}
                  <button
                    onClick={() => handleDeleteQuery(selectedQuery.id || selectedQuery._id)}
                    className="bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 font-bold px-3 py-1.5 rounded-xl text-xs transition-colors cursor-pointer"
                  >
                    Delete
                  </button>
                </div>
              </div>

              {/* Message Body */}
              <div>
                <div className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1.5">
                  Subject: <span className="text-white">{selectedQuery.subject}</span>
                </div>
                <div className="bg-gray-950 border border-gray-800 rounded-xl p-4 text-sm text-gray-200 whitespace-pre-wrap leading-relaxed">
                  {selectedQuery.message}
                </div>
              </div>

              {/* Quick Status & Internal Notes */}
              <div className="bg-gray-950/60 border border-gray-800 rounded-xl p-4 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <span className="text-xs font-bold text-gray-300 uppercase tracking-wider">
                    Status & Desk Notes
                  </span>
                  <div className="flex items-center gap-1.5">
                    {['New', 'Contacted', 'Resolved'].map((st) => (
                      <button
                        key={st}
                        type="button"
                        disabled={savingNotes}
                        onClick={() =>
                          handleUpdateStatusAndNotes(
                            selectedQuery.id || selectedQuery._id,
                            st,
                            adminNotes
                          )
                        }
                        className={`px-3 py-1 rounded-lg text-[11px] font-bold border cursor-pointer transition-colors ${
                          selectedQuery.status === st
                            ? statusBadge(st)
                            : 'bg-gray-900 text-gray-400 border-gray-800 hover:text-white'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>

                <textarea
                  rows="3"
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                  placeholder="Internal desk notes or follow-up history..."
                  className="w-full bg-gray-950 border border-gray-800 rounded-xl px-3.5 py-2.5 text-xs text-gray-200 focus:border-emerald-500 focus:outline-none"
                />
                <div className="flex justify-end">
                  <button
                    type="button"
                    disabled={savingNotes}
                    onClick={() =>
                      handleUpdateStatusAndNotes(
                        selectedQuery.id || selectedQuery._id,
                        selectedQuery.status,
                        adminNotes
                      )
                    }
                    className="bg-gray-800 hover:bg-gray-700 text-white font-semibold px-4 py-1.5 rounded-lg text-xs border border-gray-700 cursor-pointer"
                  >
                    {savingNotes ? 'Saving...' : 'Save Notes'}
                  </button>
                </div>
              </div>

              {/* Direct Branded Email Reply Form */}
              <form onSubmit={handleSendReply} className="space-y-3 border-t border-gray-800 pt-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <label className="text-xs font-bold text-emerald-400 uppercase tracking-wider">
                    Reply via Dedicated Desk Email ({selectedQuery.email})
                  </label>
                  <select
                    value={replyStatus}
                    onChange={(e) => setReplyStatus(e.target.value)}
                    className="bg-gray-950 border border-gray-800 rounded-lg px-2.5 py-1 text-xs text-gray-200 focus:outline-none"
                  >
                    <option value="Contacted">Mark as Contacted</option>
                    <option value="Resolved">Mark as Resolved</option>
                  </select>
                </div>

                <textarea
                  rows="4"
                  required
                  value={replyMessage}
                  onChange={(e) => setReplyMessage(e.target.value)}
                  placeholder={`Write your reply to ${selectedQuery.name}...`}
                  className="w-full bg-gray-950 border border-gray-800 rounded-xl px-4 py-3 text-sm text-white focus:border-emerald-500 focus:outline-none"
                />

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={sendingReply || !replyMessage.trim()}
                    className="bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-gray-950 font-black px-6 py-2.5 rounded-xl text-xs sm:text-sm transition-all shadow-lg shadow-emerald-500/20 cursor-pointer"
                  >
                    {sendingReply ? 'Dispatching Email...' : 'Send Email Reply →'}
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default QueriesInbox;
