/**
 * Storage Adapter Contract
 * --------------------------------------------------------------------------
 * QuoteFlow isolates all persistence behind this contract so the default
 * `localStorageAdapter` can be swapped for a Supabase, Firebase, or REST API
 * adapter without changing UI components.
 *
 * Every adapter should implement (sync or Promise-returning):
 *   - loadState(): { settings, clients, documents }
 *   - saveSettings(settings): Settings
 *   - saveClients(clients): Client[]
 *   - upsertClient(client): Client[]
 *   - deleteClient(clientId): Client[]
 *   - saveDocuments(documents): Document[]
 *   - upsertDocument(doc): Document[]
 *   - deleteDocument(docId): Document[]
 *   - clearSampleData(): Document[]
 *   - resetAll(seedState): { settings, clients, documents }
 *   - exportBundle(): JSON string
 *   - importBundle(jsonString): { settings, clients, documents }
 */

export function validateStateShape(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const documents = Array.isArray(raw.documents) ? raw.documents : null;
  const clients = Array.isArray(raw.clients) ? raw.clients : null;
  const settings = raw.settings && typeof raw.settings === 'object' ? raw.settings : null;
  if (!documents || !clients || !settings) return null;
  return { settings, clients, documents };
}
