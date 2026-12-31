import { DEFAULT_BUSINESS, DEFAULT_SETTINGS } from '../../types/constants.js';
import { createSeedData } from '../seed.js';
import { validateStateShape } from './adapter.js';

const STORAGE_KEYS = {
  version: 'quoteflow_schema_v1',
  settings: 'quoteflow_settings_v1',
  clients: 'quoteflow_clients_v1',
  documents: 'quoteflow_documents_v1',
  seeded: 'quoteflow_seeded_v1',
};

function safeRead(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function safeWrite(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (err) {
    console.warn(`[QuoteFlow Storage] Failed to persist "${key}":`, err);
    return false;
  }
}

function mergeSettings(raw) {
  const safe = raw && typeof raw === 'object' ? raw : {};
  return {
    ...DEFAULT_SETTINGS,
    ...safe,
    business: {
      ...DEFAULT_BUSINESS,
      ...(safe.business || {}),
    },
  };
}

export function createLocalStorageAdapter() {
  return {
    kind: 'local',
    loadState() {
      const alreadySeeded = window.localStorage.getItem(STORAGE_KEYS.seeded) === 'true';

      if (!alreadySeeded) {
        const seed = createSeedData();
        safeWrite(STORAGE_KEYS.settings, seed.settings);
        safeWrite(STORAGE_KEYS.clients, seed.clients);
        safeWrite(STORAGE_KEYS.documents, seed.documents);
        window.localStorage.setItem(STORAGE_KEYS.seeded, 'true');
        window.localStorage.setItem(STORAGE_KEYS.version, '1');
        return seed;
      }

      const settings = mergeSettings(safeRead(STORAGE_KEYS.settings, DEFAULT_SETTINGS));
      const clients = safeRead(STORAGE_KEYS.clients, []);
      const documents = safeRead(STORAGE_KEYS.documents, []);

      return {
        settings,
        clients: Array.isArray(clients) ? clients : [],
        documents: Array.isArray(documents) ? documents : [],
      };
    },

    saveSettings(settings) {
      const merged = mergeSettings(settings);
      safeWrite(STORAGE_KEYS.settings, merged);
      return merged;
    },

    saveClients(clients) {
      const safe = Array.isArray(clients) ? clients : [];
      safeWrite(STORAGE_KEYS.clients, safe);
      return safe;
    },

    upsertClient(client) {
      const current = safeRead(STORAGE_KEYS.clients, []);
      const list = Array.isArray(current) ? [...current] : [];
      const idx = list.findIndex((c) => c.id === client.id);
      if (idx >= 0) {
        list[idx] = { ...list[idx], ...client };
      } else {
        list.unshift(client);
      }
      safeWrite(STORAGE_KEYS.clients, list);
      return list;
    },

    deleteClient(clientId) {
      const current = safeRead(STORAGE_KEYS.clients, []);
      const list = (Array.isArray(current) ? current : []).filter((c) => c.id !== clientId);
      safeWrite(STORAGE_KEYS.clients, list);
      return list;
    },

    saveDocuments(documents) {
      const safe = Array.isArray(documents) ? documents : [];
      safeWrite(STORAGE_KEYS.documents, safe);
      return safe;
    },

    upsertDocument(doc) {
      const current = safeRead(STORAGE_KEYS.documents, []);
      const list = Array.isArray(current) ? [...current] : [];
      const idx = list.findIndex((d) => d.id === doc.id);
      const stamped = { ...doc, updatedAt: new Date().toISOString() };
      if (idx >= 0) {
        list[idx] = stamped;
      } else {
        list.unshift(stamped);
      }
      safeWrite(STORAGE_KEYS.documents, list);
      return list;
    },

    deleteDocument(docId) {
      const current = safeRead(STORAGE_KEYS.documents, []);
      const list = (Array.isArray(current) ? current : []).filter((d) => d.id !== docId);
      safeWrite(STORAGE_KEYS.documents, list);
      return list;
    },

    clearSampleData() {
      const sampleIds = new Set(['doc_seed_paid', 'doc_seed_sent', 'doc_seed_draft']);
      const current = safeRead(STORAGE_KEYS.documents, []);
      const list = (Array.isArray(current) ? current : []).filter(
        (d) => !d.isSample && !sampleIds.has(d.id)
      );
      safeWrite(STORAGE_KEYS.documents, list);
      window.localStorage.setItem(STORAGE_KEYS.seeded, 'true');
      return list;
    },

    resetAll() {
      const seed = createSeedData();
      safeWrite(STORAGE_KEYS.settings, seed.settings);
      safeWrite(STORAGE_KEYS.clients, seed.clients);
      safeWrite(STORAGE_KEYS.documents, seed.documents);
      window.localStorage.setItem(STORAGE_KEYS.seeded, 'true');
      return seed;
    },

    exportBundle() {
      const state = this.loadState();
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

    importBundle(jsonString) {
      const parsed = JSON.parse(jsonString);
      const valid = validateStateShape(parsed);
      if (!valid) {
        throw new Error('Invalid QuoteFlow backup file format.');
      }
      const settings = this.saveSettings(valid.settings);
      const clients = this.saveClients(valid.clients);
      const documents = this.saveDocuments(valid.documents);
      window.localStorage.setItem(STORAGE_KEYS.seeded, 'true');
      return { settings, clients, documents };
    },
  };
}
