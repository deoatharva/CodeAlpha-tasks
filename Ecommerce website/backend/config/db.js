const admin = require('firebase-admin');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const useMock = process.env.USE_FIREBASE_MOCK === 'true';

let firestoreInstance;
let firebaseAuthInstance;

// Helper to ensure mock data files exist
const DATA_DIR = path.join(__dirname, '..', 'data');
if (useMock && !fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Custom Mock Firestore implementation
class MockDocRef {
  constructor(collectionName, docId) {
    this.collectionName = collectionName;
    this.id = docId;
    this.filePath = path.join(DATA_DIR, `${collectionName}.json`);
  }

  _loadData() {
    if (!fs.existsSync(this.filePath)) {
      return {};
    }
    try {
      const content = fs.readFileSync(this.filePath, 'utf8');
      return JSON.parse(content || '{}');
    } catch (e) {
      console.error(`Error reading mock file: ${this.filePath}`, e);
      return {};
    }
  }

  _saveData(data) {
    try {
      fs.writeFileSync(this.filePath, JSON.stringify(data, null, 2), 'utf8');
    } catch (e) {
      console.error(`Error writing mock file: ${this.filePath}`, e);
    }
  }

  async get() {
    const all = this._loadData();
    const docData = all[this.id];
    return {
      id: this.id,
      exists: !!docData,
      data: () => docData ? JSON.parse(JSON.stringify(docData)) : undefined
    };
  }

  async set(data, options = {}) {
    const all = this._loadData();
    if (options.merge && all[this.id]) {
      all[this.id] = { ...all[this.id], ...data };
    } else {
      all[this.id] = { id: this.id, ...data };
    }
    this._saveData(all);
    return { id: this.id };
  }

  async update(data) {
    const all = this._loadData();
    if (!all[this.id]) {
      throw new Error(`Document ${this.id} does not exist in ${this.collectionName}`);
    }
    all[this.id] = { ...all[this.id], ...data };
    this._saveData(all);
    return { id: this.id };
  }

  async delete() {
    const all = this._loadData();
    if (all[this.id]) {
      delete all[this.id];
      this._saveData(all);
    }
    return { id: this.id };
  }
}

class MockQuery {
  constructor(collectionName, docs = null) {
    this.collectionName = collectionName;
    this.filePath = path.join(DATA_DIR, `${collectionName}.json`);
    this.filters = [];
    this.limitVal = null;
    this.orderByVal = null;
    this._docs = docs;
  }

  _loadDocs() {
    if (this._docs) return this._docs;
    if (!fs.existsSync(this.filePath)) {
      return [];
    }
    try {
      const content = fs.readFileSync(this.filePath, 'utf8');
      const all = JSON.parse(content || '{}');
      return Object.values(all);
    } catch (e) {
      return [];
    }
  }

  where(field, op, value) {
    const q = new MockQuery(this.collectionName, this._docs);
    q.filters = [...this.filters, { field, op, value }];
    q.limitVal = this.limitVal;
    q.orderByVal = this.orderByVal;
    return q;
  }

  limit(num) {
    const q = new MockQuery(this.collectionName, this._docs);
    q.filters = [...this.filters];
    q.limitVal = num;
    q.orderByVal = this.orderByVal;
    return q;
  }

  orderBy(field, direction = 'asc') {
    const q = new MockQuery(this.collectionName, this._docs);
    q.filters = [...this.filters];
    q.limitVal = this.limitVal;
    q.orderByVal = { field, direction };
    return q;
  }

  async get() {
    let docs = this._loadDocs();

    // Apply filters
    for (const filter of this.filters) {
      const { field, op, value } = filter;
      docs = docs.filter(doc => {
        const val = doc[field];
        if (op === '==' || op === '===') return val === value;
        if (op === '!=') return val !== value;
        if (op === '>') return val > value;
        if (op === '>=') return val >= value;
        if (op === '<') return val < value;
        if (op === '<=') return val <= value;
        if (op === 'array-contains') return Array.isArray(val) && val.includes(value);
        if (op === 'in') return Array.isArray(value) && value.includes(val);
        return true;
      });
    }

    // Apply sorting
    if (this.orderByVal) {
      const { field, direction } = this.orderByVal;
      docs.sort((a, b) => {
        const valA = a[field];
        const valB = b[field];
        if (valA === undefined) return 1;
        if (valB === undefined) return -1;
        if (valA < valB) return direction === 'asc' ? -1 : 1;
        if (valA > valB) return direction === 'asc' ? 1 : -1;
        return 0;
      });
    }

    // Apply limit
    if (this.limitVal !== null) {
      docs = docs.slice(0, this.limitVal);
    }

    const snaps = docs.map(doc => ({
      id: doc.id,
      exists: true,
      data: () => JSON.parse(JSON.stringify(doc))
    }));

    return {
      docs: snaps,
      size: snaps.length,
      forEach: (cb) => snaps.forEach(cb)
    };
  }
}

class MockCollectionRef {
  constructor(collectionName) {
    this.collectionName = collectionName;
    this.filePath = path.join(DATA_DIR, `${collectionName}.json`);
  }

  doc(id) {
    const finalId = id || Math.random().toString(36).substring(2, 15);
    return new MockDocRef(this.collectionName, finalId);
  }

  async add(data) {
    const id = Math.random().toString(36).substring(2, 15);
    const docRef = this.doc(id);
    await docRef.set(data);
    return docRef;
  }

  where(field, op, value) {
    return new MockQuery(this.collectionName).where(field, op, value);
  }

  limit(num) {
    return new MockQuery(this.collectionName).limit(num);
  }

  orderBy(field, direction) {
    return new MockQuery(this.collectionName).orderBy(field, direction);
  }

  async get() {
    return new MockQuery(this.collectionName).get();
  }
}

class MockFirestore {
  collection(name) {
    return new MockCollectionRef(name);
  }
}

// Mock Auth system
class MockAuth {
  async verifyIdToken(token) {
    // In mock mode, the token is a JWT we signed with JWT_SECRET
    const jwt = require('jsonwebtoken');
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      return {
        uid: decoded.uid,
        email: decoded.email,
        role: decoded.role || 'customer'
      };
    } catch (e) {
      throw new Error('Invalid token');
    }
  }

  async createUser(properties) {
    const uid = Math.random().toString(36).substring(2, 15);
    return {
      uid,
      email: properties.email,
      displayName: properties.displayName
    };
  }
}

// Initialize real Firebase or Mock
if (!useMock) {
  try {
    const privateKey = process.env.FIREBASE_PRIVATE_KEY
      ? process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n')
      : undefined;

    if (process.env.FIREBASE_PROJECT_ID && process.env.FIREBASE_CLIENT_EMAIL && privateKey) {
      admin.initializeApp({
        credential: admin.credential.cert({
          projectId: process.env.FIREBASE_PROJECT_ID,
          clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
          privateKey: privateKey,
        }),
      });
      firestoreInstance = admin.firestore();
      firebaseAuthInstance = admin.auth();
      console.log('Successfully connected to Firebase Cloud Firestore Production.');
    } else {
      console.warn('Firebase credentials missing. Falling back to Local Mock DB.');
      firestoreInstance = new MockFirestore();
      firebaseAuthInstance = new MockAuth();
    }
  } catch (err) {
    console.error('Firebase initialization error. Falling back to Local Mock DB:', err.message);
    firestoreInstance = new MockFirestore();
    firebaseAuthInstance = new MockAuth();
  }
} else {
  console.log('Firebase Mock active. Using Local JSON files in backend/data/ for storage.');
  firestoreInstance = new MockFirestore();
  firebaseAuthInstance = new MockAuth();
}

module.exports = {
  db: firestoreInstance,
  auth: firebaseAuthInstance,
  adminSDK: admin,
  isMock: useMock || !firestoreInstance.collection('test').doc().get().then(() => true).catch(() => false)
};
