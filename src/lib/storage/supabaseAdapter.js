import { DEFAULT_BUSINESS, DEFAULT_SETTINGS } from '../../types/constants.js';
import { createSeedData } from '../seed.js';
import { validateStateShape } from './adapter.js';

function mergeSettingsFromProfile(profile) {
  const row = profile && typeof profile === 'object' ? profile : {};
  const isPro = Boolean(row.is_pro);
  return {
    ...DEFAULT_SETTINGS,
    plan: isPro ? 'pro' : 'free',
    planType: row.plan_type || (isPro ? 'lifetime' : 'free'),
    licenseKey: row.license_key || '',
    defaultCurrency: row.default_currency || DEFAULT_SETTINGS.defaultCurrency,
    defaultTaxPercent:
      row.default_tax_percent !== null && row.default_tax_percent !== undefined
        ? Number(row.default_tax_percent)
        : DEFAULT_SETTINGS.defaultTaxPercent,
    defaultTerms: row.default_terms || DEFAULT_SETTINGS.defaultTerms,
    defaultTemplate: row.default_template || DEFAULT_SETTINGS.defaultTemplate,
    brandColor: row.brand_color || DEFAULT_SETTINGS.brandColor,
    business: {
      ...DEFAULT_BUSINESS,
      ...(row.business && typeof row.business === 'object' ? row.business : {}),
    },
  };
}

function settingsToProfileRow(userId, email, settings, extra = {}) {
  const isPro = settings.plan === 'pro';
  return {
    id: userId,
    ...(email ? { email } : {}),
    is_pro: isPro,
    plan_type: isPro ? settings.planType || 'lifetime' : 'free',
    license_key: settings.licenseKey || null,
    default_currency: settings.defaultCurrency || 'USD',
    default_tax_percent: Number(settings.defaultTaxPercent) || 0,
    default_terms: settings.defaultTerms || '',
    default_template: settings.defaultTemplate || 'minimalist',
    brand_color: settings.brandColor || '#18181b',
    business: settings.business || DEFAULT_BUSINESS,
    ...extra,
  };
}

function clientRowToModel(row) {
  return {
    id: row.id,
    name: row.name || '',
    company: row.company || '',
    email: row.email || '',
    phone: row.phone || '',
    address: row.address || '',
  };
}

function clientModelToRow(userId, client) {
  return {
    id: client.id,
    user_id: userId,
    name: client.name || '',
    company: client.company || '',
    email: client.email || '',
    phone: client.phone || '',
    address: client.address || '',
  };
}

function docRowToModel(row) {
  return {
    id: row.id,
    type: row.type || 'quote',
    docNumber: row.doc_number || '',
    title: row.title || '',
    status: row.status || 'draft',
    currency: row.currency || 'USD',
    issueDate: row.issue_date || '',
    dueDate: row.due_date || '',
    template: row.template || 'minimalist',
    accentColor: row.accent_color || '#18181b',
    business: row.business || { ...DEFAULT_BUSINESS },
    clientId: row.client_id || '',
    client: row.client || { name: '', company: '', email: '', phone: '', address: '' },
    items: Array.isArray(row.items) ? row.items : [],
    taxPercent: Number(row.tax_percent) || 0,
    discountPercent: Number(row.discount_percent) || 0,
    notes: row.notes || '',
    isSample: Boolean(row.is_sample),
    createdAt: row.created_at || new Date().toISOString(),
    updatedAt: row.updated_at || new Date().toISOString(),
  };
}

function docModelToRow(userId, doc) {
  return {
    id: doc.id,
    user_id: userId,
    type: doc.type || 'quote',
    doc_number: doc.docNumber || '',
    title: doc.title || '',
    status: doc.status || 'draft',
    currency: doc.currency || 'USD',
    issue_date: doc.issueDate || '',
    due_date: doc.dueDate || '',
    template: doc.template || 'minimalist',
    accent_color: doc.accentColor || '#18181b',
    business: doc.business || {},
    client_id: doc.clientId || '',
    client: doc.client || {},
    items: Array.isArray(doc.items) ? doc.items : [],
    tax_percent: Number(doc.taxPercent) || 0,
    discount_percent: Number(doc.discountPercent) || 0,
    notes: doc.notes || '',
    is_sample: Boolean(doc.isSample),
    updated_at: new Date().toISOString(),
  };
}

/**
 * Supabase Cloud Storage Adapter
 * Implements the same repository contract as `adapter.js` (async cloud API)
 * with strict per-user isolation enforced by Supabase Row Level Security (RLS).
 */
export function createSupabaseAdapter(supabase, user) {
  const userId = user?.id;
  const userEmail = user?.email || '';

  if (!supabase || !userId) {
    throw new Error('createSupabaseAdapter requires an authenticated Supabase client and user.');
  }

  return {
    kind: 'supabase',

    async loadState() {
      const [profileRes, clientsRes, docsRes] = await Promise.all([
        supabase.from('profiles').select('*').eq('id', userId).maybeSingle(),
        supabase
          .from('clients')
          .select('*')
          .eq('user_id', userId)
          .order('updated_at', { ascending: false }),
        supabase
          .from('documents')
          .select('*')
          .eq('user_id', userId)
          .order('updated_at', { ascending: false }),
      ]);

      if (profileRes.error) throw profileRes.error;
      if (clientsRes.error) throw clientsRes.error;
      if (docsRes.error) throw docsRes.error;

      let profile = profileRes.data;
      let clients = (clientsRes.data || []).map(clientRowToModel);
      let documents = (docsRes.data || []).map(docRowToModel);

      // Ensure a profile row exists
      if (!profile) {
        const initRow = settingsToProfileRow(userId, userEmail, DEFAULT_SETTINGS, {
          sample_seeded: false,
        });
        const { data: createdProfile, error: createErr } = await supabase
          .from('profiles')
          .upsert(initRow)
          .select()
          .single();
        if (createErr) throw createErr;
        profile = createdProfile;
      }

      // Only seed the 3 sample documents for brand-new accounts that have 0 documents
      if (!profile.sample_seeded && documents.length === 0) {
        const seed = createSeedData();
        const seedClientRows = seed.clients.map((c) => clientModelToRow(userId, c));
        const seedDocRows = seed.documents.map((d) => docModelToRow(userId, d));

        if (clients.length === 0 && seedClientRows.length > 0) {
          const { error: cliErr } = await supabase.from('clients').upsert(seedClientRows);
          if (cliErr) throw cliErr;
          clients = seed.clients;
        }

        if (seedDocRows.length > 0) {
          const { error: docErr } = await supabase.from('documents').upsert(seedDocRows);
          if (docErr) throw docErr;
          documents = seed.documents;
        }

        const { data: updatedProfile, error: profErr } = await supabase
          .from('profiles')
          .update({
            sample_seeded: true,
            business:
              profile.business && Object.keys(profile.business).length > 0
                ? profile.business
                : seed.settings.business,
          })
          .eq('id', userId)
          .select()
          .single();

        if (!profErr && updatedProfile) {
          profile = updatedProfile;
        }
      }

      return {
        settings: mergeSettingsFromProfile(profile),
        clients,
        documents,
      };
    },

    async saveSettings(settings) {
      const payload = settingsToProfileRow(userId, userEmail, settings);
      const { error } = await supabase.from('profiles').upsert(payload);
      if (error) throw error;
      return settings;
    },

    async activateProLicense({ licenseKey, planType = 'lifetime' }) {
      const { data, error } = await supabase
        .from('profiles')
        .update({
          is_pro: true,
          plan_type: planType,
          license_key: licenseKey,
        })
        .eq('id', userId)
        .select()
        .single();
      if (error) throw error;
      return mergeSettingsFromProfile(data);
    },

    async saveClients(clients) {
      const safe = Array.isArray(clients) ? clients : [];
      if (safe.length > 0) {
        const { error } = await supabase
          .from('clients')
          .upsert(safe.map((c) => clientModelToRow(userId, c)));
        if (error) throw error;
      }
      return safe;
    },

    async upsertClient(client) {
      const { error } = await supabase.from('clients').upsert(clientModelToRow(userId, client));
      if (error) throw error;
      const { data, error: fetchErr } = await supabase
        .from('clients')
        .select('*')
        .eq('user_id', userId)
        .order('updated_at', { ascending: false });
      if (fetchErr) throw fetchErr;
      return (data || []).map(clientRowToModel);
    },

    async deleteClient(clientId) {
      const { error } = await supabase
        .from('clients')
        .delete()
        .eq('user_id', userId)
        .eq('id', clientId);
      if (error) throw error;
      const { data, error: fetchErr } = await supabase
        .from('clients')
        .select('*')
        .eq('user_id', userId)
        .order('updated_at', { ascending: false });
      if (fetchErr) throw fetchErr;
      return (data || []).map(clientRowToModel);
    },

    async saveDocuments(documents) {
      const safe = Array.isArray(documents) ? documents : [];
      if (safe.length > 0) {
        const { error } = await supabase
          .from('documents')
          .upsert(safe.map((d) => docModelToRow(userId, d)));
        if (error) throw error;
      }
      return safe;
    },

    async upsertDocument(doc) {
      const { error } = await supabase.from('documents').upsert(docModelToRow(userId, doc));
      if (error) throw error;
      const { data, error: fetchErr } = await supabase
        .from('documents')
        .select('*')
        .eq('user_id', userId)
        .order('updated_at', { ascending: false });
      if (fetchErr) throw fetchErr;
      return (data || []).map(docRowToModel);
    },

    async deleteDocument(docId) {
      const { error } = await supabase
        .from('documents')
        .delete()
        .eq('user_id', userId)
        .eq('id', docId);
      if (error) throw error;
      const { data, error: fetchErr } = await supabase
        .from('documents')
        .select('*')
        .eq('user_id', userId)
        .order('updated_at', { ascending: false });
      if (fetchErr) throw fetchErr;
      return (data || []).map(docRowToModel);
    },

    async clearSampleData() {
      // Remove documents explicitly marked as sample or matching original seed IDs
      const { error: delFlagErr } = await supabase
        .from('documents')
        .delete()
        .eq('user_id', userId)
        .eq('is_sample', true);
      if (delFlagErr) throw delFlagErr;

      await supabase
        .from('documents')
        .delete()
        .eq('user_id', userId)
        .in('id', ['doc_seed_paid', 'doc_seed_sent', 'doc_seed_draft']);

      await supabase.from('profiles').update({ sample_seeded: true }).eq('id', userId);

      const { data, error: fetchErr } = await supabase
        .from('documents')
        .select('*')
        .eq('user_id', userId)
        .order('updated_at', { ascending: false });
      if (fetchErr) throw fetchErr;
      return (data || []).map(docRowToModel);
    },

    async resetAll() {
      const seed = createSeedData();
      await supabase.from('documents').delete().eq('user_id', userId);
      await supabase.from('clients').delete().eq('user_id', userId);

      await this.saveClients(seed.clients);
      await this.saveDocuments(seed.documents);

      const { data: profile } = await supabase
        .from('profiles')
        .select('is_pro, plan_type, license_key')
        .eq('id', userId)
        .maybeSingle();

      const nextSettings = {
        ...seed.settings,
        plan: profile?.is_pro ? 'pro' : 'free',
        planType: profile?.plan_type || (profile?.is_pro ? 'lifetime' : 'free'),
        licenseKey: profile?.license_key || '',
      };

      await supabase
        .from('profiles')
        .upsert(settingsToProfileRow(userId, userEmail, nextSettings, { sample_seeded: true }));

      return { settings: nextSettings, clients: seed.clients, documents: seed.documents };
    },

    async exportBundle() {
      const state = await this.loadState();
      return JSON.stringify(
        {
          app: 'QuoteFlow',
          version: 1,
          exportedAt: new Date().toISOString(),
          ...state,
        },
        null,
        2
      );
    },

    async importBundle(jsonString) {
      const parsed = JSON.parse(jsonString);
      const valid = validateStateShape(parsed);
      if (!valid) {
        throw new Error('Invalid QuoteFlow backup file format.');
      }
      await this.saveClients(valid.clients);
      await this.saveDocuments(valid.documents);
      // Preserve server-owned billing fields during import
      const { data: profile } = await supabase
        .from('profiles')
        .select('is_pro, plan_type, license_key')
        .eq('id', userId)
        .maybeSingle();
      const mergedSettings = {
        ...DEFAULT_SETTINGS,
        ...valid.settings,
        plan: profile?.is_pro ? 'pro' : valid.settings.plan === 'pro' ? 'pro' : 'free',
        planType: profile?.plan_type || valid.settings.planType || 'free',
        licenseKey: profile?.license_key || valid.settings.licenseKey || '',
      };
      await this.saveSettings(mergedSettings);
      return await this.loadState();
    },
  };
}
