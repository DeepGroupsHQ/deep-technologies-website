import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { db, handleFirestoreError, OperationType } from './firebase';

const ID_PATTERN = /^[a-zA-Z0-9_\-]+$/;

function assertValidId(value: string, label: string): string {
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > 128 || !ID_PATTERN.test(trimmed)) {
    throw new Error(`Invalid ${label} identifier.`);
  }
  return trimmed;
}

function clampString(value: string, maxLen: number): string {
  return value.trim().slice(0, maxLen);
}

export interface SavedCaseStudyRecord {
  caseStudyId: string;
  ownerId: string;
  title: string;
  category: 'web' | 'application' | 'automation';
  notes: string;
  createdAt?: { seconds: number; nanoseconds: number } | null;
  updatedAt?: { seconds: number; nanoseconds: number } | null;
}

export interface UserEnquiryRecord {
  id: string;
  ownerId: string;
  referenceId: string;
  serviceName: string;
  budget: string;
  status: 'submitted';
  createdAt?: { seconds: number; nanoseconds: number } | null;
}

/**
 * Ensures the owning user's private profile doc exists so Master Gate checks
 * on subcollections (savedCaseStudies, enquiries) succeed cleanly.
 */
export async function syncUserProfile(user: User): Promise<void> {
  if (!user.emailVerified || !user.email) return;
  const uid = assertValidId(user.uid, 'user');
  const path = `users/${uid}`;
  const ref = doc(db, 'users', uid);

  try {
    const existingSnap = await getDoc(ref);
    const displayName = clampString(user.displayName || user.email.split('@')[0] || '', 120);
    const email = clampString(user.email, 254);

    if (!existingSnap.exists()) {
      await setDoc(ref, {
        uid,
        displayName,
        email,
        role: 'member',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      const prev = existingSnap.data();
      if (prev.displayName !== displayName || prev.email !== email) {
        await updateDoc(ref, {
          displayName,
          email,
          updatedAt: serverTimestamp(),
        });
      }
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function listSavedCaseStudies(uid: string): Promise<SavedCaseStudyRecord[]> {
  const safeUid = assertValidId(uid, 'user');
  const path = `users/${safeUid}/savedCaseStudies`;
  try {
    const q = query(
      collection(db, 'users', safeUid, 'savedCaseStudies'),
      where('ownerId', '==', safeUid),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as SavedCaseStudyRecord);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveCaseStudy(
  user: User,
  input: {
    caseStudyId: string;
    title: string;
    category: 'web' | 'application' | 'automation';
    notes?: string;
  }
): Promise<void> {
  if (!user.emailVerified) {
    throw new Error('Please verify your email address (or sign in with Google) to save case studies.');
  }
  const safeUid = assertValidId(user.uid, 'user');
  const safeCaseStudyId = assertValidId(input.caseStudyId, 'case study');
  const path = `users/${safeUid}/savedCaseStudies/${safeCaseStudyId}`;

  // Guarantee parent profile document exists before subcollection write.
  await syncUserProfile(user);

  const ref = doc(db, 'users', safeUid, 'savedCaseStudies', safeCaseStudyId);
  const title = clampString(input.title, 160);
  const notes = clampString(input.notes || '', 500);

  try {
    const existingSnap = await getDoc(ref);
    if (!existingSnap.exists()) {
      await setDoc(ref, {
        caseStudyId: safeCaseStudyId,
        ownerId: safeUid,
        title,
        category: input.category,
        notes,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        title,
        category: input.category,
        notes,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function removeSavedCaseStudy(user: User, caseStudyId: string): Promise<void> {
  if (!user.emailVerified) {
    throw new Error('Please verify your email address to remove saved case studies.');
  }
  const safeUid = assertValidId(user.uid, 'user');
  const safeCaseStudyId = assertValidId(caseStudyId, 'case study');
  const path = `users/${safeUid}/savedCaseStudies/${safeCaseStudyId}`;
  try {
    await deleteDoc(doc(db, 'users', safeUid, 'savedCaseStudies', safeCaseStudyId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function recordUserEnquiry(
  user: User,
  input: { referenceId: string; service: string; budget: string }
): Promise<void> {
  if (!user.emailVerified) return;
  const safeUid = assertValidId(user.uid, 'user');
  const safeRefId = clampString(input.referenceId.replace(/[^a-zA-Z0-9_\-]/g, ''), 64);
  if (safeRefId.length < 3) return;
  const path = `users/${safeUid}/enquiries/${safeRefId}`;

  await syncUserProfile(user);

  try {
    await setDoc(doc(db, 'users', safeUid, 'enquiries', safeRefId), {
      ownerId: safeUid,
      referenceId: safeRefId,
      serviceName: clampString(input.service, 120),
      budget: clampString(input.budget, 100),
      status: 'submitted',
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function listUserEnquiries(uid: string): Promise<UserEnquiryRecord[]> {
  const safeUid = assertValidId(uid, 'user');
  const path = `users/${safeUid}/enquiries`;
  try {
    const q = query(
      collection(db, 'users', safeUid, 'enquiries'),
      where('ownerId', '==', safeUid),
      limit(25)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<UserEnquiryRecord, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}
