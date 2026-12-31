import { useMemo, useState } from 'react';
import {
  FilePlus2,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Plus,
  Search,
  Trash2,
  Users,
} from 'lucide-react';
import Modal from '../ui/Modal.jsx';
import { generateId, getInitials } from '../../lib/format.js';

const inputClass =
  'w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-900 focus:ring-2 focus:ring-zinc-900/10 transition-all';

const labelClass = 'block text-[11px] font-semibold uppercase tracking-[0.06em] text-zinc-500 mb-1.5';

const EMPTY_CLIENT = {
  id: '',
  name: '',
  company: '',
  email: '',
  phone: '',
  address: '',
};

export default function ClientsView({
  clients,
  documents,
  onSaveClient,
  onDeleteClient,
  onCreateDocForClient,
}) {
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_CLIENT);

  const docCountByClient = useMemo(() => {
    const map = {};
    documents.forEach((d) => {
      if (d.clientId) map[d.clientId] = (map[d.clientId] || 0) + 1;
    });
    return map;
  }, [documents]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return clients;
    return clients.filter((c) =>
      [c.name, c.company, c.email, c.phone].filter(Boolean).join(' ').toLowerCase().includes(q)
    );
  }, [clients, search]);

  const openNew = () => {
    setForm({ ...EMPTY_CLIENT, id: generateId('cli') });
    setModalOpen(true);
  };

  const openEdit = (client) => {
    setForm({ ...EMPTY_CLIENT, ...client });
    setModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() && !form.company.trim()) return;
    onSaveClient({
      ...form,
      id: form.id || generateId('cli'),
      name: form.name.trim(),
      company: form.company.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      address: form.address.trim(),
    });
    setModalOpen(false);
  };

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-7 space-y-6 animate-qf-in">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-[28px] font-bold tracking-tight text-zinc-900">
            Clients
          </h1>
          <p className="mt-1 text-sm text-zinc-500">
            Save repeat client profiles to auto-fill quotes, estimates, and invoices in one click.
          </p>
        </div>

        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white text-sm font-semibold transition-colors shadow-sm cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add Client
        </button>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search clients by name, company, or email..."
          className="w-full pl-9 pr-3 py-2 rounded-xl border border-zinc-200 bg-white text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-900 focus:ring-2 focus:ring-zinc-900/10 transition-all"
        />
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-zinc-200 py-16 text-center px-4">
          <div className="w-12 h-12 rounded-2xl bg-zinc-100 text-zinc-400 flex items-center justify-center mx-auto mb-3">
            <Users className="w-6 h-6" />
          </div>
          <h3 className="text-sm font-semibold text-zinc-900">No clients found</h3>
          <p className="mt-1 text-xs text-zinc-500">
            {clients.length === 0
              ? 'Add your first client profile to reuse across documents.'
              : 'Try a different search term.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((client) => {
            const count = docCountByClient[client.id] || 0;
            return (
              <div
                key={client.id}
                className="bg-white rounded-2xl border border-zinc-200 p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] hover:border-zinc-300 transition-colors flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-zinc-100 text-zinc-800 font-display font-bold text-sm flex items-center justify-center shrink-0">
                        {getInitials(client.company || client.name)}
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-sm font-bold text-zinc-900 truncate">
                          {client.company || client.name}
                        </h3>
                        {client.company && client.name && (
                          <p className="text-xs text-zinc-500 truncate">{client.name}</p>
                        )}
                      </div>
                    </div>
                    <span className="text-[11px] font-medium text-zinc-500 bg-zinc-100 px-2 py-0.5 rounded-full shrink-0 tabular-nums">
                      {count} doc{count === 1 ? '' : 's'}
                    </span>
                  </div>

                  <div className="mt-4 space-y-1.5 text-xs text-zinc-600">
                    {client.email && (
                      <p className="flex items-center gap-2 truncate">
                        <Mail className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                        <span className="truncate">{client.email}</span>
                      </p>
                    )}
                    {client.phone && (
                      <p className="flex items-center gap-2">
                        <Phone className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                        <span>{client.phone}</span>
                      </p>
                    )}
                    {client.address && (
                      <p className="flex items-start gap-2">
                        <MapPin className="w-3.5 h-3.5 text-zinc-400 shrink-0 mt-0.5" />
                        <span className="line-clamp-2">{client.address.replace(/\n/g, ', ')}</span>
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-3 border-t border-zinc-100">
                  <button
                    type="button"
                    onClick={() => onCreateDocForClient(client)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-100 hover:bg-zinc-900 hover:text-white text-xs font-semibold text-zinc-800 transition-colors cursor-pointer"
                  >
                    <FilePlus2 className="w-3.5 h-3.5" />
                    New Quote
                  </button>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEdit(client)}
                      className="p-1.5 rounded-lg text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 transition-colors cursor-pointer"
                      title="Edit client"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteClient(client)}
                      className="p-1.5 rounded-lg text-zinc-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                      title="Delete client"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Client Add/Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={clients.some((c) => c.id === form.id) ? 'Edit Client' : 'Add Client'}
        subtitle="Saved client profiles appear directly in the Builder dropdown."
      >
        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Company Name</label>
              <input
                type="text"
                className={inputClass}
                value={form.company}
                onChange={(e) => setForm({ ...form, company: e.target.value })}
                placeholder="Acme Corp"
              />
            </div>
            <div>
              <label className={labelClass}>Contact Person</label>
              <input
                type="text"
                className={inputClass}
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Jordan Blake"
              />
            </div>
            <div>
              <label className={labelClass}>Email</label>
              <input
                type="email"
                className={inputClass}
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="billing@acme.com"
              />
            </div>
            <div>
              <label className={labelClass}>Phone</label>
              <input
                type="text"
                className={inputClass}
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+1 (555) 234-5678"
              />
            </div>
            <div className="sm:col-span-2">
              <label className={labelClass}>Billing Address</label>
              <textarea
                rows={2}
                className={inputClass}
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                placeholder="Street, City, Postal Code"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-zinc-100">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 rounded-lg text-sm font-medium text-zinc-600 hover:bg-zinc-100 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!form.name.trim() && !form.company.trim()}
              className="px-4 py-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 disabled:opacity-40 text-white text-sm font-semibold cursor-pointer"
            >
              Save Client
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
