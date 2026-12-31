import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { dataStore as localStore } from './lib/storage/index.js';
import { createSupabaseAdapter } from './lib/storage/supabaseAdapter.js';
import { isSupabaseConfigured, supabase } from './lib/supabase.js';
import {
  DEFAULT_ACCENT_COLOR,
  DEFAULT_SETTINGS,
  FREE_DOCUMENT_LIMIT,
} from './types/constants.js';
import {
  addDaysISO,
  buildPdfTitle,
  generateId,
  generateNextDocNumber,
  todayISO,
} from './lib/format.js';
import Navbar from './components/layout/Navbar.jsx';
import Dashboard from './components/dashboard/Dashboard.jsx';
import Builder from './components/builder/Builder.jsx';
import ClientsView from './components/clients/ClientsView.jsx';
import SettingsView from './components/settings/SettingsView.jsx';
import DocumentSheet from './components/builder/templates/DocumentSheet.jsx';
import UpgradeModal, { ConfirmModal } from './components/ui/UpgradeModal.jsx';
import AuthModal from './components/ui/AuthModal.jsx';
import ShareModal from './components/ui/ShareModal.jsx';
import Toast from './components/ui/Toast.jsx';

export default function WorkspaceApp() {
  const initialLocal = useMemo(() => localStore.loadState(), []);

  const [authReady, setAuthReady] = useState(!isSupabaseConfigured);
  const [user, setUser] = useState(null);
  const [syncing, setSyncing] = useState(false);

  const [settings, setSettings] = useState(initialLocal.settings || DEFAULT_SETTINGS);
  const [clients, setClients] = useState(initialLocal.clients || []);
  const [documents, setDocuments] = useState(initialLocal.documents || []);

  const [activeView, setActiveView] = useState('dashboard'); // dashboard | builder | clients | settings
  const [activeDocId, setActiveDocId] = useState(initialLocal.documents?.[0]?.id || null);

  const [printDoc, setPrintDoc] = useState(null);
  const [shareDoc, setShareDoc] = useState(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [upgradeState, setUpgradeState] = useState({ open: false, reason: '' });
  const [confirmState, setConfirmState] = useState(null);
  const [toast, setToast] = useState(null);
  const [savedLabel, setSavedLabel] = useState('Saved locally');

  const toastTimerRef = useRef(null);
  const saveTimerRef = useRef(null);
  const pendingDocRef = useRef(null);

  const activeAdapter = useMemo(() => {
    if (isSupabaseConfigured && supabase && user) {
      return createSupabaseAdapter(supabase, user);
    }
    return localStore;
  }, [user]);

  const isPro = settings.plan === 'pro';
  const isGuest = !user;

  const notify = useCallback((message, tone = 'info') => {
    setToast({ message, tone });
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 3000);
  }, []);

  const openUpgrade = useCallback((reason = '') => {
    setUpgradeState({ open: true, reason });
  }, []);

  // Initialize Supabase session listener when configured
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setAuthReady(true);
      return;
    }

    let mounted = true;
    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (!mounted) return;
        setUser(data.session?.user || null);
        setAuthReady(true);
      })
      .catch(() => {
        if (!mounted) return;
        setAuthReady(true);
      });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!mounted) return;
      setUser(session?.user || null);
    });

    return () => {
      mounted = false;
      listener?.subscription?.unsubscribe();
    };
  }, []);

  // Load workspace state whenever adapter switches (Guest <-> Signed-in Cloud)
  useEffect(() => {
    if (!authReady) return;
    let cancelled = false;

    const hydrate = async () => {
      if (activeAdapter.kind === 'supabase') {
        setSyncing(true);
        try {
          const state = await activeAdapter.loadState();
          if (cancelled) return;
          setSettings(state.settings);
          setClients(state.clients);
          setDocuments(state.documents);
          setActiveDocId(state.documents[0]?.id || null);
          setSavedLabel('Synced to cloud');
        } catch (err) {
          if (cancelled) return;
          console.error('[QuoteFlow] Cloud load failed, falling back to local:', err);
          notify(
            'Could not reach Supabase tables yet. Check that schema.sql is applied — showing local data.',
            'error'
          );
          const local = localStore.loadState();
          setSettings(local.settings);
          setClients(local.clients);
          setDocuments(local.documents);
          setActiveDocId(local.documents[0]?.id || null);
          setSavedLabel('Saved locally');
        } finally {
          if (!cancelled) setSyncing(false);
        }
      } else {
        const state = localStore.loadState();
        if (cancelled) return;
        setSettings(state.settings);
        setClients(state.clients);
        setDocuments(state.documents);
        setActiveDocId(state.documents[0]?.id || null);
        setSavedLabel('Saved locally');
      }
    };

    hydrate();
    return () => {
      cancelled = true;
    };
  }, [activeAdapter, authReady, notify]);

  const activeDoc = useMemo(
    () => documents.find((d) => d.id === activeDocId) || null,
    [documents, activeDocId]
  );

  // Guard document creation against Free Tier limit
  const canCreateNewDoc = useCallback(
    (reasonIfBlocked) => {
      if (isPro || documents.length < FREE_DOCUMENT_LIMIT) return true;
      openUpgrade(
        reasonIfBlocked ||
          `The Free plan includes up to ${FREE_DOCUMENT_LIMIT} saved documents. Upgrade to Pro for unlimited proposals, estimates, and invoices.`
      );
      return false;
    },
    [isPro, documents.length, openUpgrade]
  );

  // Persist settings
  const handleUpdateSettings = useCallback(
    async (nextSettings) => {
      setSettings(nextSettings);
      try {
        setSyncing(activeAdapter.kind === 'supabase');
        await activeAdapter.saveSettings(nextSettings);
      } catch (err) {
        notify(err.message || 'Failed to save settings.', 'error');
      } finally {
        setSyncing(false);
      }
    },
    [activeAdapter, notify]
  );

  // Activate verified Pro license key (persists to local or Supabase profiles.is_pro)
  const handleActivateLicense = useCallback(
    async ({ licenseKey, planType = 'lifetime' }) => {
      const next = {
        ...settings,
        plan: 'pro',
        planType,
        licenseKey,
      };
      setSettings(next);

      try {
        setSyncing(activeAdapter.kind === 'supabase');
        if (activeAdapter.kind === 'supabase' && activeAdapter.activateProLicense) {
          const syncedSettings = await activeAdapter.activateProLicense({ licenseKey, planType });
          setSettings(syncedSettings);
        } else {
          await activeAdapter.saveSettings(next);
        }
        setUpgradeState({ open: false, reason: '' });
        notify('QuoteFlow Pro activated! All templates, colors & unlimited docs unlocked.', 'success');
      } catch (err) {
        notify(err.message || 'Could not save license status.', 'error');
      } finally {
        setSyncing(false);
      }
    },
    [settings, activeAdapter, notify]
  );

  // Flush any debounced document save immediately
  const flushPendingSave = useCallback(() => {
    if (saveTimerRef.current) {
      clearTimeout(saveTimerRef.current);
      saveTimerRef.current = null;
    }
    if (pendingDocRef.current) {
      const docToSave = pendingDocRef.current;
      pendingDocRef.current = null;
      Promise.resolve(activeAdapter.upsertDocument(docToSave))
        .then(() => setSavedLabel(activeAdapter.kind === 'supabase' ? 'Synced to cloud' : 'Saved just now'))
        .catch(() => setSavedLabel('Save pending'));
    }
  }, [activeAdapter]);

  const handleNavigate = useCallback(
    (nextView) => {
      flushPendingSave();
      setActiveView(nextView);
    },
    [flushPendingSave]
  );

  // Create new document
  const handleCreateNew = useCallback(
    async (presetClient = null) => {
      if (!canCreateNewDoc()) return;
      const issueDate = todayISO();
      const requestedTemplate = settings.defaultTemplate || 'minimalist';
      const newDoc = {
        id: generateId('doc'),
        type: 'quote',
        docNumber: generateNextDocNumber('quote', documents),
        title: '',
        status: 'draft',
        currency: settings.defaultCurrency || 'USD',
        issueDate,
        dueDate: addDaysISO(issueDate, 14),
        template: isPro ? requestedTemplate : 'minimalist',
        accentColor: isPro ? settings.brandColor || DEFAULT_ACCENT_COLOR : DEFAULT_ACCENT_COLOR,
        business: { ...settings.business },
        clientId: presetClient?.id || '',
        client: presetClient
          ? {
              name: presetClient.name || '',
              company: presetClient.company || '',
              email: presetClient.email || '',
              phone: presetClient.phone || '',
              address: presetClient.address || '',
            }
          : { name: '', company: '', email: '', phone: '', address: '' },
        items: [
          {
            id: generateId('item'),
            description: '',
            detail: '',
            quantity: 1,
            unitPrice: 0,
          },
        ],
        taxPercent: Number(settings.defaultTaxPercent) || 0,
        discountPercent: 0,
        notes: settings.defaultTerms || '',
        isSample: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      setDocuments((prev) => [newDoc, ...prev]);
      setActiveDocId(newDoc.id);
      setActiveView('builder');
      setSavedLabel('Saving...');
      try {
        setSyncing(activeAdapter.kind === 'supabase');
        const updated = await activeAdapter.upsertDocument(newDoc);
        setDocuments(updated);
        setSavedLabel(activeAdapter.kind === 'supabase' ? 'Synced to cloud' : 'Saved just now');
        notify(`Created ${newDoc.docNumber}`, 'success');
      } catch (err) {
        notify(err.message || 'Failed to save new document.', 'error');
      } finally {
        setSyncing(false);
      }
    },
    [canCreateNewDoc, settings, documents, isPro, activeAdapter, notify]
  );

  // Live edit document with debounced auto-save
  const handleDocChange = useCallback(
    (updatedDoc) => {
      const stamped = { ...updatedDoc, isSample: false, updatedAt: new Date().toISOString() };
      pendingDocRef.current = stamped;
      setDocuments((prev) => prev.map((d) => (d.id === stamped.id ? stamped : d)));
      setSavedLabel('Saving...');
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
      saveTimerRef.current = setTimeout(async () => {
        pendingDocRef.current = null;
        try {
          setSyncing(activeAdapter.kind === 'supabase');
          await activeAdapter.upsertDocument(stamped);
          setSavedLabel(activeAdapter.kind === 'supabase' ? 'Synced to cloud' : 'Saved just now');
        } catch {
          setSavedLabel('Sync failed');
        } finally {
          setSyncing(false);
        }
      }, 300);
    },
    [activeAdapter]
  );

  useEffect(() => {
    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const handleEditDoc = useCallback((docId) => {
    setActiveDocId(docId);
    setActiveView('builder');
    setSavedLabel(activeAdapter.kind === 'supabase' ? 'Synced to cloud' : 'Saved locally');
  }, [activeAdapter.kind]);

  // Quick status change from Dashboard
  const handleStatusChange = useCallback(
    async (docId, status) => {
      const target = documents.find((d) => d.id === docId);
      if (!target) return;
      const stamped = { ...target, status, updatedAt: new Date().toISOString() };
      setDocuments((prev) => prev.map((d) => (d.id === docId ? stamped : d)));
      try {
        setSyncing(activeAdapter.kind === 'supabase');
        const updated = await activeAdapter.upsertDocument(stamped);
        setDocuments(updated);
        notify(`${target.docNumber} marked as ${status.charAt(0).toUpperCase() + status.slice(1)}`, 'success');
      } catch (err) {
        notify(err.message || 'Could not update status.', 'error');
      } finally {
        setSyncing(false);
      }
    },
    [documents, activeAdapter, notify]
  );

  // Duplicate document
  const handleDuplicateDoc = useCallback(
    async (sourceDoc) => {
      if (
        !canCreateNewDoc(
          `Duplicating a document would exceed your Free plan limit of ${FREE_DOCUMENT_LIMIT} saved documents. Upgrade to Pro for unlimited documents.`
        )
      ) {
        return;
      }
      const copy = {
        ...JSON.parse(JSON.stringify(sourceDoc)),
        id: generateId('doc'),
        docNumber: generateNextDocNumber(sourceDoc.type, documents),
        status: 'draft',
        isSample: false,
        issueDate: todayISO(),
        dueDate: addDaysISO(todayISO(), 14),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      copy.items = (copy.items || []).map((item) => ({ ...item, id: generateId('item') }));
      setDocuments((prev) => [copy, ...prev]);
      setActiveDocId(copy.id);
      setActiveView('builder');
      try {
        setSyncing(activeAdapter.kind === 'supabase');
        const updated = await activeAdapter.upsertDocument(copy);
        setDocuments(updated);
        notify(`Duplicated as ${copy.docNumber}`, 'success');
      } catch (err) {
        notify(err.message || 'Could not duplicate document.', 'error');
      } finally {
        setSyncing(false);
      }
    },
    [canCreateNewDoc, documents, activeAdapter, notify]
  );

  // Convert Quote / Estimate -> Invoice in one click
  const handleConvertToInvoice = useCallback(
    async (sourceDoc) => {
      if (
        !canCreateNewDoc(
          `Converting ${sourceDoc.docNumber} into a new invoice would exceed your Free plan limit of ${FREE_DOCUMENT_LIMIT} documents. Upgrade to Pro or delete a draft first.`
        )
      ) {
        return;
      }
      const today = todayISO();
      const invoice = {
        ...JSON.parse(JSON.stringify(sourceDoc)),
        id: generateId('doc'),
        type: 'invoice',
        docNumber: generateNextDocNumber('invoice', documents),
        status: 'draft',
        isSample: false,
        issueDate: today,
        dueDate: addDaysISO(today, 14),
        notes: [`Converted from ${sourceDoc.docNumber}.`, sourceDoc.notes?.trim() || '']
          .filter(Boolean)
          .join('\n'),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      invoice.items = (invoice.items || []).map((item) => ({ ...item, id: generateId('item') }));
      setDocuments((prev) => [invoice, ...prev]);
      setActiveDocId(invoice.id);
      setActiveView('builder');
      try {
        setSyncing(activeAdapter.kind === 'supabase');
        const updated = await activeAdapter.upsertDocument(invoice);
        setDocuments(updated);
        notify(`Converted ${sourceDoc.docNumber} → ${invoice.docNumber}`, 'success');
      } catch (err) {
        notify(err.message || 'Could not convert to invoice.', 'error');
      } finally {
        setSyncing(false);
      }
    },
    [canCreateNewDoc, documents, activeAdapter, notify]
  );

  // Delete document with confirmation
  const handleRequestDeleteDoc = useCallback(
    (doc) => {
      setConfirmState({
        title: `Delete ${doc.docNumber}?`,
        description: `This will permanently remove "${doc.title || doc.docNumber}". This action cannot be undone.`,
        confirmLabel: 'Delete Document',
        danger: true,
        onConfirm: async () => {
          setConfirmState(null);
          try {
            setSyncing(activeAdapter.kind === 'supabase');
            const updated = await activeAdapter.deleteDocument(doc.id);
            setDocuments(updated);
            setActiveDocId((prev) => (prev === doc.id ? updated[0]?.id || null : prev));
            notify(`Deleted ${doc.docNumber}`, 'info');
          } catch (err) {
            notify(err.message || 'Could not delete document.', 'error');
          } finally {
            setSyncing(false);
          }
        },
      });
    },
    [activeAdapter, notify]
  );

  // Clear Sample Data
  const handleClearSampleData = useCallback(() => {
    setConfirmState({
      title: 'Clear sample documents?',
      description: 'This removes the pre-loaded QuoteFlow sample documents while keeping any documents you created.',
      confirmLabel: 'Clear Samples',
      danger: true,
      onConfirm: async () => {
        setConfirmState(null);
        try {
          setSyncing(activeAdapter.kind === 'supabase');
          const updated = await activeAdapter.clearSampleData();
          setDocuments(updated);
          setActiveDocId((prev) => (updated.some((d) => d.id === prev) ? prev : updated[0]?.id || null));
          notify('Sample documents cleared', 'success');
        } catch (err) {
          notify(err.message || 'Failed to clear sample data.', 'error');
        } finally {
          setSyncing(false);
        }
      },
    });
  }, [activeAdapter, notify]);

  // Download PDF via clean @media print
  const handleDownloadPdf = useCallback(
    (doc) => {
      flushPendingSave();
      setPrintDoc(doc);
      const originalTitle = document.title;
      document.title = buildPdfTitle(doc);

      const restoreTitle = () => {
        document.title = originalTitle;
        window.removeEventListener('afterprint', restoreTitle);
      };
      window.addEventListener('afterprint', restoreTitle);

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          window.print();
          setTimeout(() => {
            document.title = originalTitle;
          }, 1200);
        });
      });
    },
    [flushPendingSave]
  );

  // Client CRUD
  const handleSaveClient = useCallback(
    async (client) => {
      try {
        setSyncing(activeAdapter.kind === 'supabase');
        const updated = await activeAdapter.upsertClient(client);
        setClients(updated);
        notify(`Saved client ${client.company || client.name}`, 'success');
      } catch (err) {
        notify(err.message || 'Could not save client.', 'error');
      } finally {
        setSyncing(false);
      }
    },
    [activeAdapter, notify]
  );

  const handleSaveClientFromDoc = useCallback(
    async (clientData) => {
      if (!clientData?.name && !clientData?.company) return;
      const newClient = {
        id: generateId('cli'),
        name: clientData.name || '',
        company: clientData.company || '',
        email: clientData.email || '',
        phone: clientData.phone || '',
        address: clientData.address || '',
      };
      try {
        setSyncing(activeAdapter.kind === 'supabase');
        const updated = await activeAdapter.upsertClient(newClient);
        setClients(updated);
        if (activeDoc) {
          handleDocChange({ ...activeDoc, clientId: newClient.id });
        }
        notify(`Added ${newClient.company || newClient.name} to Clients`, 'success');
      } catch (err) {
        notify(err.message || 'Could not save client.', 'error');
      } finally {
        setSyncing(false);
      }
    },
    [activeDoc, activeAdapter, handleDocChange, notify]
  );

  const handleRequestDeleteClient = useCallback(
    (client) => {
      setConfirmState({
        title: `Delete ${client.company || client.name}?`,
        description:
          'Existing documents will keep their client text snapshots, but this profile will be removed from your directory.',
        confirmLabel: 'Delete Client',
        danger: true,
        onConfirm: async () => {
          setConfirmState(null);
          try {
            setSyncing(activeAdapter.kind === 'supabase');
            const updated = await activeAdapter.deleteClient(client.id);
            setClients(updated);
            notify(`Removed ${client.company || client.name}`, 'info');
          } catch (err) {
            notify(err.message || 'Could not delete client.', 'error');
          } finally {
            setSyncing(false);
          }
        },
      });
    },
    [activeAdapter, notify]
  );

  // Sync business profile defaults from Editor
  const handleSyncBusinessDefaults = useCallback(
    async (business) => {
      const next = { ...settings, business: { ...business } };
      await handleUpdateSettings(next);
      notify('Default business profile updated', 'success');
    },
    [settings, handleUpdateSettings, notify]
  );

  // Export JSON backup
  const handleExportJson = useCallback(async () => {
    try {
      const json = await activeAdapter.exportBundle();
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `quoteflow-backup-${todayISO()}.json`;
      a.click();
      URL.revokeObjectURL(url);
      notify('Backup exported as JSON', 'success');
    } catch (err) {
      notify(err.message || 'Export failed.', 'error');
    }
  }, [activeAdapter, notify]);

  // Import JSON backup
  const handleImportJson = useCallback(
    async (jsonString) => {
      try {
        setSyncing(activeAdapter.kind === 'supabase');
        const restored = await activeAdapter.importBundle(jsonString);
        setSettings(restored.settings);
        setClients(restored.clients);
        setDocuments(restored.documents);
        setActiveDocId(restored.documents[0]?.id || null);
        notify('Backup imported successfully', 'success');
      } catch (err) {
        notify(err.message || 'Could not import backup file.', 'error');
      } finally {
        setSyncing(false);
      }
    },
    [activeAdapter, notify]
  );

  // Restore Sample Docs
  const handleRequestResetDemo = useCallback(() => {
    setConfirmState({
      title: 'Restore sample documents?',
      description:
        'This replaces your current documents and clients with the original 3 QuoteFlow sample documents.',
      confirmLabel: 'Restore Samples',
      danger: true,
      onConfirm: async () => {
        setConfirmState(null);
        try {
          setSyncing(activeAdapter.kind === 'supabase');
          const seed = await activeAdapter.resetAll();
          setSettings(seed.settings);
          setClients(seed.clients);
          setDocuments(seed.documents);
          setActiveDocId(seed.documents[0]?.id || null);
          setActiveView('dashboard');
          notify('Sample documents restored', 'success');
        } catch (err) {
          notify(err.message || 'Could not restore samples.', 'error');
        } finally {
          setSyncing(false);
        }
      },
    });
  }, [activeAdapter, notify]);

  // Sign out
  const handleSignOut = useCallback(async () => {
    flushPendingSave();
    if (supabase) {
      await supabase.auth.signOut();
    }
    setUser(null);
    setActiveView('dashboard');
    notify('Signed out — switched to Guest Mode', 'info');
  }, [flushPendingSave, notify]);

  const docForPrint = printDoc || activeDoc || documents[0] || null;

  if (!authReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-50 text-zinc-500">
        <div className="flex items-center gap-2.5 text-sm font-medium">
          <Loader2 className="w-4 h-4 animate-spin" />
          Loading QuoteFlow…
        </div>
      </div>
    );
  }

  return (
    <>
      <div id="app-shell" className="min-h-screen flex flex-col bg-zinc-50 text-zinc-900">
        <Navbar
          activeView={activeView}
          onNavigate={handleNavigate}
          onCreateNew={() => handleCreateNew()}
          isPro={isPro}
          onOpenUpgrade={openUpgrade}
          user={user}
          syncing={syncing}
          onOpenAuth={() => setAuthOpen(true)}
          onSignOut={handleSignOut}
        />

        <main className="flex-1 min-h-0">
          {activeView === 'dashboard' && (
            <Dashboard
              documents={documents}
              settings={settings}
              isPro={isPro}
              isGuest={isGuest}
              onCreateNew={() => handleCreateNew()}
              onEdit={handleEditDoc}
              onDuplicate={handleDuplicateDoc}
              onConvertToInvoice={handleConvertToInvoice}
              onStatusChange={handleStatusChange}
              onDelete={handleRequestDeleteDoc}
              onDownloadPdf={handleDownloadPdf}
              onShare={(doc) => setShareDoc(doc)}
              onOpenUpgrade={openUpgrade}
              onClearSampleData={handleClearSampleData}
            />
          )}

          {activeView === 'builder' && (
            <Builder
              doc={activeDoc}
              clients={clients}
              isPro={isPro}
              savedLabel={savedLabel}
              onChange={handleDocChange}
              onBack={() => handleNavigate('dashboard')}
              onDownloadPdf={handleDownloadPdf}
              onOpenShare={(doc) => setShareDoc(doc)}
              onDuplicate={handleDuplicateDoc}
              onConvertToInvoice={handleConvertToInvoice}
              onSaveClientFromDoc={handleSaveClientFromDoc}
              onSyncBusinessDefaults={handleSyncBusinessDefaults}
              onOpenUpgrade={openUpgrade}
              onNotify={notify}
            />
          )}

          {activeView === 'clients' && (
            <ClientsView
              clients={clients}
              documents={documents}
              onSaveClient={handleSaveClient}
              onDeleteClient={handleRequestDeleteClient}
              onCreateDocForClient={(client) => handleCreateNew(client)}
            />
          )}

          {activeView === 'settings' && (
            <SettingsView
              settings={settings}
              docCount={documents.length}
              user={user}
              onOpenAuth={() => setAuthOpen(true)}
              onSignOut={handleSignOut}
              onUpdateSettings={handleUpdateSettings}
              onActivateLicense={handleActivateLicense}
              onExportJson={handleExportJson}
              onImportJson={handleImportJson}
              onResetDemoData={handleRequestResetDemo}
              onOpenUpgrade={openUpgrade}
              onNotify={notify}
            />
          )}
        </main>

        <UpgradeModal
          open={upgradeState.open}
          reason={upgradeState.reason}
          userEmail={user?.email || ''}
          onClose={() => setUpgradeState({ open: false, reason: '' })}
          onActivateLicense={handleActivateLicense}
        />

        <AuthModal
          open={authOpen}
          onClose={() => setAuthOpen(false)}
          onAuthSuccess={(signedInUser) => {
            setUser(signedInUser);
            notify(`Signed in as ${signedInUser.email}`, 'success');
          }}
        />

        <ShareModal
          open={Boolean(shareDoc)}
          doc={shareDoc}
          isPro={isPro}
          onClose={() => setShareDoc(null)}
          onCopied={(msg) => notify(msg, 'success')}
        />

        <ConfirmModal
          open={Boolean(confirmState)}
          title={confirmState?.title}
          description={confirmState?.description}
          confirmLabel={confirmState?.confirmLabel}
          danger={confirmState?.danger}
          onConfirm={confirmState?.onConfirm}
          onClose={() => setConfirmState(null)}
        />

        <Toast toast={toast} onDismiss={() => setToast(null)} />
      </div>

      {/* Dedicated clean A4 print portal */}
      <div id="print-root" aria-hidden="true">
        {docForPrint && <DocumentSheet doc={docForPrint} isPro={isPro} />}
      </div>
    </>
  );
}
