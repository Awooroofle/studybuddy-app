import { Client, Account, TablesDB, Storage, ID, Query, OAuthProvider } from 'appwrite';

const ENDPOINT = process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT || 'http://192.168.50.201/v1';
const PROJECT_ID = process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID || '';
const DB_ID = process.env.NEXT_PUBLIC_APPWRITE_DB_ID || '';
const EVENTS_TABLE = process.env.NEXT_PUBLIC_APPWRITE_EVENTS_TABLE_ID || 'events';
const NOTES_TABLE = process.env.NEXT_PUBLIC_APPWRITE_NOTES_TABLE_ID || 'notes';
const BUCKET_ID = process.env.NEXT_PUBLIC_APPWRITE_BUCKET_ID || 'studybuddy_files';

export const client = new Client().setEndpoint(ENDPOINT).setProject(PROJECT_ID);
export const account = new Account(client);
export const tablesDB = new TablesDB(client);
export const storage = new Storage(client);

const AUTH_KEY = 'studybuddy_appwrite_user';

const mapUser = (u) => {
  if (!u) return null;
  const prefs = u.prefs || {};
  return {
    id: u.$id,
    email: u.email,
    name: u.name || u.email?.split('@')[0] || 'User',
    verified: Boolean(u.emailVerification),
    theme: prefs.theme || 'dark',
    lang: prefs.lang || 'en',
    avatar: prefs.avatar || '',
    avatarUrl: prefs.avatarUrl || '',
    tcAccepted: Boolean(prefs.tcAccepted),
  };
};

const mapRow = (row) => ({
  ...row,
  id: row.$id,
  user: row.userId,
  created: row.$createdAt,
  updated: row.$updatedAt,
});

const sanitizePayload = async (table, input) => {
  const raw = {};
  if (typeof FormData !== 'undefined' && input instanceof FormData) {
    for (const [key, val] of input.entries()) {
      if (typeof File !== 'undefined' && val instanceof File && val.size > 0) {
        const uploaded = await storage.createFile(BUCKET_ID, ID.unique(), val);
        raw[key] = uploaded.$id;
      } else if (!(typeof File !== 'undefined' && val instanceof File)) {
        raw[key] = val;
      }
    }
  } else {
    Object.assign(raw, input);
  }

  if (raw.user && !raw.userId) raw.userId = raw.user;
  delete raw.user;
  delete raw.id;

  if (table === EVENTS_TABLE) {
    const allowed = ['userId', 'title', 'date', 'time', 'summary', 'color', 'image', 'imagePos', 'reminder1Hr', 'reminder1Day'];
    const out = {};
    for (const k of allowed) {
      if (raw[k] !== undefined) out[k] = raw[k];
    }
    if (out.imagePos !== undefined) out.imagePos = Math.min(100, Math.max(0, Math.round(Number(out.imagePos) || 50)));
    if (out.reminder1Hr !== undefined) out.reminder1Hr = out.reminder1Hr === true || out.reminder1Hr === 'true';
    if (out.reminder1Day !== undefined) out.reminder1Day = out.reminder1Day === true || out.reminder1Day === 'true';
    return out;
  }

  if (table === NOTES_TABLE) {
    const allowed = ['userId', 'title', 'htmlContent', 'coverType', 'coverValue', 'coverPos', 'quizData'];
    const out = {};
    for (const k of allowed) {
      if (raw[k] !== undefined) out[k] = raw[k];
    }
    if (out.coverPos !== undefined) out.coverPos = Math.min(100, Math.max(0, Math.round(Number(out.coverPos) || 50)));
    if (out.quizData !== undefined && typeof out.quizData !== 'string') out.quizData = JSON.stringify(out.quizData);
    return out;
  }

  return raw;
};

const authStore = {
  get model() {
    if (typeof window === 'undefined') return null;
    try { return JSON.parse(localStorage.getItem(AUTH_KEY) || 'null'); } catch { return null; }
  },
  get isValid() {
    return Boolean(this.model?.id);
  },
  get token() {
    return this.isValid ? 'appwrite-session' : '';
  },
  save(_token, model) {
    if (typeof window !== 'undefined' && model) {
      localStorage.setItem(AUTH_KEY, JSON.stringify(model));
    }
  },
  clear() {
    if (typeof window !== 'undefined') localStorage.removeItem(AUTH_KEY);
    account.deleteSession('current').catch(() => {});
  },
};

export const pb = {
  authStore,
  files: {
    getUrl(_record, fileName) {
      if (!fileName) return '';
      if (String(fileName).startsWith('http')) return fileName;
      return storage.getFileView(BUCKET_ID, fileName).toString();
    },
  },
  collection(name) {
    if (name === 'users') {
      return {
        async getOne() {
          const u = await account.get();
          const mapped = mapUser(u);
          authStore.save('appwrite-session', mapped);
          return mapped;
        },
        async create({ email, password, name }) {
          const u = await account.create(ID.unique(), email, password, name || '');
          return mapUser(u);
        },
        async authWithPassword(email, password) {
          try { await account.deleteSession('current'); } catch {}
          await account.createEmailPasswordSession(email, password);
          const u = await account.get();
          const record = mapUser(u);
          authStore.save('appwrite-session', record);
          return { token: 'appwrite-session', record };
        },
        async update(_id, data) {
          let payload = data;
          if (typeof FormData !== 'undefined' && data instanceof FormData) {
            payload = {};
            for (const [k, v] of data.entries()) {
              if (typeof File !== 'undefined' && v instanceof File && v.size > 0) {
                const uploaded = await storage.createFile(BUCKET_ID, ID.unique(), v);
                payload[k] = uploaded.$id;
              } else if (!(typeof File !== 'undefined' && v instanceof File)) {
                payload[k] = v;
              }
            }
          }
          if (payload.name) await account.updateName(payload.name);
          if (payload.password) await account.updatePassword(payload.password);

          const prefKeys = ['theme', 'lang', 'avatar', 'avatarUrl', 'tcAccepted'];
          const hasPrefs = prefKeys.some((k) => payload[k] !== undefined);
          if (hasPrefs) {
            const current = await account.get();
            const nextPrefs = { ...(current.prefs || {}) };
            for (const k of prefKeys) {
              if (payload[k] !== undefined) nextPrefs[k] = payload[k];
            }
            await account.updatePrefs(nextPrefs);
          }
          const updated = mapUser(await account.get());
          authStore.save('appwrite-session', updated);
          return updated;
        },
        async requestVerification() {
          if (typeof window !== 'undefined') {
            await account.createVerification(window.location.origin);
          }
        },
        async confirmVerification() {
          return true;
        },
        async listAuthMethods() {
          // Triggers Appwrite's native Google OAuth redirect
          if (typeof window !== 'undefined') {
            account.createOAuth2Session(
              OAuthProvider.Google,
              window.location.origin,
              window.location.origin
            );
          }
          return { authProviders: [] };
        },
        async authWithOAuth2Code() {
          const u = await account.get();
          const record = mapUser(u);
          authStore.save('appwrite-session', record);
          return { token: 'appwrite-session', record };
        },
      };
    }

    const tableId = name === 'events' ? EVENTS_TABLE : NOTES_TABLE;
    return {
      async getFullList({ filter } = {}) {
        const queries = [Query.limit(100)];
        const match = filter?.match(/user\s*=\s*"([^"]+)"/);
        if (match?.[1]) queries.push(Query.equal('userId', match[1]));
        const res = await tablesDB.listRows(DB_ID, tableId, queries);
        return (res.rows || []).map(mapRow);
      },
      async create(data) {
        const payload = await sanitizePayload(tableId, data);
        const row = await tablesDB.createRow(DB_ID, tableId, ID.unique(), payload);
        return mapRow(row);
      },
      async update(id, data) {
        const payload = await sanitizePayload(tableId, data);
        const row = await tablesDB.updateRow(DB_ID, tableId, id, payload);
        return mapRow(row);
      },
      async delete(id) {
        await tablesDB.deleteRow(DB_ID, tableId, id);
      },
    };
  },
};