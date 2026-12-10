import initialDb from '../data/db.json';

const STORAGE_KEYS = {
  FRAMES: 'focal_studio_frames_v1',
  LENS_PACKAGES: 'focal_studio_lens_packages_v1',
  USERS: 'focal_studio_users_v1',
};

// Seed localStorage once from db.json if not already initialized
function ensureSeeded() {
  if (!localStorage.getItem(STORAGE_KEYS.FRAMES)) {
    localStorage.setItem(STORAGE_KEYS.FRAMES, JSON.stringify(initialDb.frames || []));
  }
  if (!localStorage.getItem(STORAGE_KEYS.LENS_PACKAGES)) {
    localStorage.setItem(
      STORAGE_KEYS.LENS_PACKAGES,
      JSON.stringify(initialDb.lensPackages || [])
    );
  }
  if (!localStorage.getItem(STORAGE_KEYS.USERS)) {
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(initialDb.users || []));
  }
}

function readCollection(key) {
  ensureSeeded();
  try {
    return JSON.parse(localStorage.getItem(key)) || [];
  } catch {
    return [];
  }
}

function writeCollection(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
}

// Optional helper if you ever want to reset demo data back to original db.json
export function resetStudioDatabase() {
  localStorage.setItem(STORAGE_KEYS.FRAMES, JSON.stringify(initialDb.frames || []));
  localStorage.setItem(
    STORAGE_KEYS.LENS_PACKAGES,
    JSON.stringify(initialDb.lensPackages || [])
  );
  localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(initialDb.users || []));
}

/* =========================================================
   FRAMES CRUD (Catalog, FrameDetail & AdminDashboard)
   ========================================================= */
export async function fetchFrames() {
  return readCollection(STORAGE_KEYS.FRAMES);
}

export async function fetchFrameById(id) {
  const frames = readCollection(STORAGE_KEYS.FRAMES);
  const found = frames.find((f) => String(f.id) === String(id));
  if (!found) throw new Error('Frame not found');
  return found;
}

export async function createFrame(frameData) {
  const frames = readCollection(STORAGE_KEYS.FRAMES);
  const newFrame = {
    ...frameData,
    id: frameData.id || `frame-${Date.now()}`,
  };
  const updated = [newFrame, ...frames];
  writeCollection(STORAGE_KEYS.FRAMES, updated);
  return newFrame;
}

export async function updateFrame(id, updatedFields) {
  const frames = readCollection(STORAGE_KEYS.FRAMES);
  let updatedItem = null;

  const updated = frames.map((frame) => {
    if (String(frame.id) === String(id)) {
      updatedItem = { ...frame, ...updatedFields };
      return updatedItem;
    }
    return frame;
  });

  if (!updatedItem) throw new Error('Frame not found');
  writeCollection(STORAGE_KEYS.FRAMES, updated);
  return updatedItem;
}

export async function deleteFrame(id) {
  const frames = readCollection(STORAGE_KEYS.FRAMES);
  const updated = frames.filter((frame) => String(frame.id) !== String(id));
  writeCollection(STORAGE_KEYS.FRAMES, updated);
  return true;
}

/* =========================================================
   LENS PACKAGES
   ========================================================= */
export async function fetchLensPackages() {
  return readCollection(STORAGE_KEYS.LENS_PACKAGES);
}

/* =========================================================
   USERS, AUTH, BOOKINGS, PRESCRIPTIONS & ORDERS
   ========================================================= */
export async function fetchAllUsers() {
  return readCollection(STORAGE_KEYS.USERS);
}

export async function loginUserApi(email, password) {
  const users = readCollection(STORAGE_KEYS.USERS);
  const normalizedEmail = email.trim().toLowerCase();

  const match = users.find(
    (u) => u.email.trim().toLowerCase() === normalizedEmail && u.password === password
  );

  if (!match) {
    throw new Error('Invalid email or password');
  }
  return match;
}

export async function registerUserApi({ name, email, password, phone }) {
  const users = readCollection(STORAGE_KEYS.USERS);
  const normalizedEmail = email.trim().toLowerCase();

  const exists = users.some((u) => u.email.trim().toLowerCase() === normalizedEmail);
  if (exists) {
    throw new Error('An account with this email already exists');
  }

  const newUser = {
    id: `u-${Date.now()}`,
    name: name.trim(),
    email: email.trim(),
    password,
    phone: phone || '+91 90000 00000',
    role: 'customer',
    savedPrescriptions: [],
    orders: [],
    eyeCheckupSlots: [],
  };

  writeCollection(STORAGE_KEYS.USERS, [...users, newUser]);
  return newUser;
}

export async function syncUserNestedData(userId, partialUserPayload) {
  const users = readCollection(STORAGE_KEYS.USERS);
  let updatedUser = null;

  const updatedUsers = users.map((u) => {
    if (String(u.id) === String(userId)) {
      updatedUser = { ...u, ...partialUserPayload };
      return updatedUser;
    }
    return u;
  });

  if (!updatedUser) {
    throw new Error('Failed to update user account records');
  }

  writeCollection(STORAGE_KEYS.USERS, updatedUsers);
  return updatedUser;
}