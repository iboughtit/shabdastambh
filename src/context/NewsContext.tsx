import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  User,
} from 'firebase/auth';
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
  writeBatch,
} from 'firebase/firestore';
import {
  auth,
  BOOTSTRAP_ADMIN_EMAIL,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
  sanitizeId,
  truncateStr,
} from '../firebase';
import {
  INITIAL_ARTICLES,
  INITIAL_BREAKING_ALERTS,
  INITIAL_REELS,
  INITIAL_SETTINGS,
} from '../data/seedContent';
import {
  Article,
  BreakingAlert,
  Reel,
  SiteSettings,
} from '../types';

interface ToastMessage {
  id: number;
  text: string;
  tone: 'info' | 'success' | 'warning';
}

interface NewsContextValue {
  authReady: boolean;
  user: User | null;
  isAdmin: boolean;
  loadingData: boolean;
  articles: Article[];
  reels: Reel[];
  breakingAlerts: BreakingAlert[];
  settings: SiteSettings;
  likedReelIds: Set<string>;
  savedReelIds: Set<string>;
  savedArticleIds: Set<string>;
  toast: ToastMessage | null;
  showToast: (text: string, tone?: 'info' | 'success' | 'warning') => void;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
  syncSeedToCloud: () => Promise<void>;
  saveArticle: (article: Omit<Article, 'authorId' | 'id'> & { id?: string }) => Promise<void>;
  deleteArticle: (id: string) => Promise<void>;
  saveReel: (reel: Omit<Reel, 'authorId' | 'id'> & { id?: string }) => Promise<void>;
  deleteReel: (id: string) => Promise<void>;
  addBreakingAlert: (headline: string, language?: 'en' | 'hi', linkedArticleId?: string) => Promise<void>;
  toggleBreakingAlert: (alert: BreakingAlert) => Promise<void>;
  deleteBreakingAlert: (id: string) => Promise<void>;
  toggleReelLike: (reel: Reel) => Promise<void>;
  toggleReelSave: (reelId: string) => void;
  toggleArticleSave: (articleId: string) => void;
  subscribeNewsletter: (email: string) => Promise<boolean>;
  updateSiteSettings: (next: SiteSettings) => Promise<void>;
}

const NewsContext = createContext<NewsContextValue | null>(null);

function mergeById<T extends { id: string }>(seed: T[], cloud: T[], deletedIds: Set<string>): T[] {
  const map = new Map<string, T>();
  for (const item of cloud) {
    if (!deletedIds.has(item.id)) {
      map.set(item.id, item);
    }
  }
  for (const item of seed) {
    if (!map.has(item.id) && !deletedIds.has(item.id)) {
      map.set(item.id, item);
    }
  }
  return Array.from(map.values());
}

export const NewsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loadingData, setLoadingData] = useState(true);

  const [cloudArticles, setCloudArticles] = useState<Article[]>([]);
  const [localArticles, setLocalArticles] = useState<Article[]>([]);
  const [deletedArticleIds, setDeletedArticleIds] = useState<Set<string>>(() => new Set());

  const [cloudReels, setCloudReels] = useState<Reel[]>([]);
  const [localReels, setLocalReels] = useState<Reel[]>([]);
  const [deletedReelIds, setDeletedReelIds] = useState<Set<string>>(() => new Set());

  const [cloudBreaking, setCloudBreaking] = useState<BreakingAlert[]>([]);
  const [localBreaking, setLocalBreaking] = useState<BreakingAlert[]>([]);
  const [deletedBreakingIds, setDeletedBreakingIds] = useState<Set<string>>(() => new Set());

  const [settings, setSettings] = useState<SiteSettings>(INITIAL_SETTINGS);
  const [likedReelIds, setLikedReelIds] = useState<Set<string>>(() => new Set());
  const [savedReelIds, setSavedReelIds] = useState<Set<string>>(() => new Set());
  const [savedArticleIds, setSavedArticleIds] = useState<Set<string>>(() => new Set());
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const showToast = useCallback((text: string, tone: 'info' | 'success' | 'warning' = 'info') => {
    const id = Date.now();
    setToast({ id, text, tone });
    window.setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, 3600);
  }, []);

  // Auth listener & Admin RBAC resolution
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (!nextUser) {
        setIsAdmin(false);
        setAuthReady(true);
        return;
      }

      const isBootstrap =
        Boolean(nextUser.emailVerified) &&
        nextUser.email?.toLowerCase() === BOOTSTRAP_ADMIN_EMAIL.toLowerCase();

      if (isBootstrap) {
        setIsAdmin(true);
        setAuthReady(true);
        return;
      }

      try {
        const adminSnap = await getDoc(doc(db, 'admins', nextUser.uid));
        setIsAdmin(Boolean(nextUser.emailVerified) && adminSnap.exists());
      } catch {
        setIsAdmin(false);
      } finally {
        setAuthReady(true);
      }
    });
    return unsubscribe;
  }, []);

  // Load Firestore data once auth readiness is known
  const fetchCloudData = useCallback(async (adminAccess: boolean, uid?: string) => {
    setLoadingData(true);
    try {
      const articlesQ = adminAccess
        ? query(collection(db, 'articles'), limit(50))
        : query(collection(db, 'articles'), where('status', '==', 'Published'), limit(50));

      const reelsQ = adminAccess
        ? query(collection(db, 'reels'), limit(50))
        : query(collection(db, 'reels'), where('status', '==', 'Published'), limit(50));

      const breakingQ = adminAccess
        ? query(collection(db, 'breaking_alerts'), limit(25))
        : query(collection(db, 'breaking_alerts'), where('active', '==', true), limit(25));

      const [articlesSnap, reelsSnap, breakingSnap, settingsSnap] = await Promise.all([
        getDocs(articlesQ).catch((err) => {
          handleFirestoreError(err, OperationType.LIST, 'articles');
        }),
        getDocs(reelsQ).catch((err) => {
          handleFirestoreError(err, OperationType.LIST, 'reels');
        }),
        getDocs(breakingQ).catch((err) => {
          handleFirestoreError(err, OperationType.LIST, 'breaking_alerts');
        }),
        getDoc(doc(db, 'settings', 'global')).catch(() => null),
      ]);

      if (articlesSnap) {
        const parsed: Article[] = articlesSnap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<Article, 'id'>),
          isCloudSynced: true,
        }));
        setCloudArticles(parsed);
      }

      if (reelsSnap) {
        const parsedReels: Reel[] = reelsSnap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<Reel, 'id'>),
          isCloudSynced: true,
        }));
        setCloudReels(parsedReels);

        if (uid && parsedReels.length > 0) {
          const liked = new Set<string>();
          await Promise.all(
            parsedReels.slice(0, 12).map(async (r) => {
              try {
                const likeSnap = await getDoc(doc(db, 'reels', r.id, 'likes', uid));
                if (likeSnap.exists()) liked.add(r.id);
              } catch {
                // Ignore individual like check failure
              }
            })
          );
          setLikedReelIds(liked);
        }
      }

      if (breakingSnap) {
        const parsedBreaking: BreakingAlert[] = breakingSnap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<BreakingAlert, 'id'>),
          isCloudSynced: true,
        }));
        setCloudBreaking(parsedBreaking);
      }

      if (settingsSnap && settingsSnap.exists()) {
        const sData = settingsSnap.data();
        setSettings({
          publicationName: sData.publicationName || INITIAL_SETTINGS.publicationName,
          tagline: sData.tagline || INITIAL_SETTINGS.tagline,
          deskEmail: sData.deskEmail || INITIAL_SETTINGS.deskEmail,
          instagramHandle: sData.instagramHandle || INITIAL_SETTINGS.instagramHandle,
          autoplayReels:
            typeof sData.autoplayReels === 'boolean'
              ? sData.autoplayReels
              : INITIAL_SETTINGS.autoplayReels,
        });
      }
    } catch (err) {
      console.error('Failed to load Firestore catalog:', err);
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    if (!authReady) return;
    void fetchCloudData(isAdmin, user?.uid);
  }, [authReady, isAdmin, user?.uid, fetchCloudData]);

  const articles = useMemo(() => {
    const mergedCloudAndLocal = mergeById(cloudArticles, localArticles, deletedArticleIds);
    return mergeById(INITIAL_ARTICLES, mergedCloudAndLocal, deletedArticleIds);
  }, [cloudArticles, localArticles, deletedArticleIds]);

  const reels = useMemo(() => {
    const mergedCloudAndLocal = mergeById(cloudReels, localReels, deletedReelIds);
    return mergeById(INITIAL_REELS, mergedCloudAndLocal, deletedReelIds);
  }, [cloudReels, localReels, deletedReelIds]);

  const breakingAlerts = useMemo(() => {
    const mergedCloudAndLocal = mergeById(cloudBreaking, localBreaking, deletedBreakingIds);
    return mergeById(INITIAL_BREAKING_ALERTS, mergedCloudAndLocal, deletedBreakingIds);
  }, [cloudBreaking, localBreaking, deletedBreakingIds]);

  const signInWithGoogle = useCallback(async () => {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      showToast(`Signed in as ${result.user.displayName || result.user.email}`, 'success');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Sign-in cancelled';
      showToast(`Google sign-in failed: ${msg}`, 'warning');
    }
  }, [showToast]);

  const signOutUser = useCallback(async () => {
    await signOut(auth);
    showToast('Signed out of Newsroom account', 'info');
  }, [showToast]);

  const syncSeedToCloud = useCallback(async () => {
    if (!user || !isAdmin) {
      showToast('Sign in with your Newsroom Admin Google account to sync cloud catalog.', 'warning');
      return;
    }
    try {
      const batch = writeBatch(db);
      for (const art of INITIAL_ARTICLES.slice(0, 6)) {
        const ref = doc(db, 'articles', sanitizeId(art.id));
        batch.set(ref, {
          title: truncateStr(art.title, 240),
          excerpt: truncateStr(art.excerpt, 600),
          body: truncateStr(art.body, 12000),
          category: art.category,
          author: truncateStr(art.author, 100),
          placement: art.placement,
          status: art.status,
          language: art.language,
          imageUrl: truncateStr(art.imageUrl, 1000),
          readTime: truncateStr(art.readTime, 40),
          publishedLabel: truncateStr(art.publishedLabel, 60),
          authorId: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      for (const r of INITIAL_REELS.slice(0, 3)) {
        const ref = doc(db, 'reels', sanitizeId(r.id));
        batch.set(ref, {
          title: truncateStr(r.title, 240),
          description: truncateStr(r.description, 500),
          category: r.category,
          format: r.format,
          duration: truncateStr(r.duration, 20),
          posterUrl: truncateStr(r.posterUrl, 1000),
          reporter: truncateStr(r.reporter, 100),
          language: r.language,
          status: r.status,
          likesCount: r.likesCount,
          linkedArticleId: sanitizeId(r.linkedArticleId),
          authorId: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      for (const b of INITIAL_BREAKING_ALERTS.slice(0, 2)) {
        const ref = doc(db, 'breaking_alerts', sanitizeId(b.id));
        batch.set(ref, {
          headline: truncateStr(b.headline, 240),
          language: b.language,
          active: b.active,
          linkedArticleId: sanitizeId(b.linkedArticleId),
          authorId: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
      await fetchCloudData(true, user.uid);
      showToast('Synced core articles, reels, and breaking alerts to Firestore.', 'success');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'articles');
    }
  }, [user, isAdmin, fetchCloudData, showToast]);

  const saveArticle = useCallback(
    async (input: Omit<Article, 'authorId' | 'id'> & { id?: string }) => {
      const id = sanitizeId(input.id || `art_${Date.now()}`);
      const payloadBase = {
        title: truncateStr(input.title, 240),
        excerpt: truncateStr(input.excerpt, 600),
        body: truncateStr(input.body || input.excerpt || input.title, 12000),
        category: input.category,
        author: truncateStr(input.author || 'SHABDastambh Desk', 100),
        placement: input.placement,
        status: input.status,
        language: input.language,
        imageUrl: truncateStr(input.imageUrl, 1000),
        readTime: truncateStr(input.readTime || '3 MIN READ', 40),
        publishedLabel: truncateStr(input.publishedLabel || 'Just now', 60),
      };

      if (user && isAdmin) {
        const ref = doc(db, 'articles', id);
        try {
          const existingSnap = await getDoc(ref);
          if (existingSnap.exists()) {
            await updateDoc(ref, {
              ...payloadBase,
              updatedAt: serverTimestamp(),
            });
          } else {
            await setDoc(ref, {
              ...payloadBase,
              authorId: user.uid,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
          const savedItem: Article = {
            id,
            ...payloadBase,
            authorId: existingSnap.exists() ? existingSnap.data().authorId : user.uid,
            isCloudSynced: true,
          };
          setCloudArticles((prev) => [savedItem, ...prev.filter((a) => a.id !== id)]);
          setLocalArticles((prev) => prev.filter((a) => a.id !== id));
          showToast(`Saved "${payloadBase.title.slice(0, 42)}..." to Firestore`, 'success');
          return;
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, `articles/${id}`);
        }
      }

      const previewItem: Article = {
        id,
        ...payloadBase,
        authorId: user?.uid || 'local_preview',
        isCloudSynced: false,
      };
      setLocalArticles((prev) => [previewItem, ...prev.filter((a) => a.id !== id)]);
      showToast('Saved in session preview — sign in as Admin to sync to cloud.', 'info');
    },
    [user, isAdmin, showToast]
  );

  const deleteArticle = useCallback(
    async (id: string) => {
      if (user && isAdmin) {
        const ref = doc(db, 'articles', sanitizeId(id));
        try {
          const snap = await getDoc(ref);
          if (snap.exists()) {
            await deleteDoc(ref);
          }
          setCloudArticles((prev) => prev.filter((a) => a.id !== id));
        } catch (err) {
          handleFirestoreError(err, OperationType.DELETE, `articles/${id}`);
        }
      }
      setLocalArticles((prev) => prev.filter((a) => a.id !== id));
      setDeletedArticleIds((prev) => new Set(prev).add(id));
      showToast('Article removed from newsroom queue.', 'info');
    },
    [user, isAdmin, showToast]
  );

  const saveReel = useCallback(
    async (input: Omit<Reel, 'authorId' | 'id'> & { id?: string }) => {
      const id = sanitizeId(input.id || `reel_${Date.now()}`);
      const payloadBase = {
        title: truncateStr(input.title, 240),
        description: truncateStr(input.description, 500),
        category: input.category,
        format: input.format,
        duration: truncateStr(input.duration || '0:55', 20),
        posterUrl: truncateStr(input.posterUrl, 1000),
        reporter: truncateStr(input.reporter || 'SHABDastambh Desk', 100),
        language: input.language,
        status: input.status,
        likesCount: Math.max(0, Math.floor(input.likesCount || 0)),
        linkedArticleId: input.linkedArticleId ? sanitizeId(input.linkedArticleId) : '',
      };

      if (user && isAdmin) {
        const ref = doc(db, 'reels', id);
        try {
          const existingSnap = await getDoc(ref);
          if (existingSnap.exists()) {
            await updateDoc(ref, {
              ...payloadBase,
              updatedAt: serverTimestamp(),
            });
          } else {
            await setDoc(ref, {
              ...payloadBase,
              authorId: user.uid,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
          const savedReel: Reel = {
            id,
            ...payloadBase,
            authorId: existingSnap.exists() ? existingSnap.data().authorId : user.uid,
            isCloudSynced: true,
          };
          setCloudReels((prev) => [savedReel, ...prev.filter((r) => r.id !== id)]);
          setLocalReels((prev) => prev.filter((r) => r.id !== id));
          showToast(`Published "${payloadBase.title.slice(0, 42)}..." to Firestore`, 'success');
          return;
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, `reels/${id}`);
        }
      }

      const previewReel: Reel = {
        id,
        ...payloadBase,
        authorId: user?.uid || 'local_preview',
        isCloudSynced: false,
      };
      setLocalReels((prev) => [previewReel, ...prev.filter((r) => r.id !== id)]);
      showToast('Reel saved in session preview — sign in as Admin to sync to cloud.', 'info');
    },
    [user, isAdmin, showToast]
  );

  const deleteReel = useCallback(
    async (id: string) => {
      if (user && isAdmin) {
        const ref = doc(db, 'reels', sanitizeId(id));
        try {
          const snap = await getDoc(ref);
          if (snap.exists()) {
            await deleteDoc(ref);
          }
          setCloudReels((prev) => prev.filter((r) => r.id !== id));
        } catch (err) {
          handleFirestoreError(err, OperationType.DELETE, `reels/${id}`);
        }
      }
      setLocalReels((prev) => prev.filter((r) => r.id !== id));
      setDeletedReelIds((prev) => new Set(prev).add(id));
      showToast('Video reel removed.', 'info');
    },
    [user, isAdmin, showToast]
  );

  const addBreakingAlert = useCallback(
    async (headline: string, language?: 'en' | 'hi', linkedArticleId = 'art-konkan-rail') => {
      const trimmed = truncateStr(headline, 240);
      if (trimmed.length < 5) {
        showToast('Breaking headline must be at least 5 characters.', 'warning');
        return;
      }
      const detectedLang: 'en' | 'hi' =
        language || (/[\u0900-\u097F]/.test(trimmed) ? 'hi' : 'en');
      const id = sanitizeId(`brk_${Date.now()}`);
      const base = {
        headline: trimmed,
        language: detectedLang,
        active: true,
        linkedArticleId: sanitizeId(linkedArticleId),
      };

      if (user && isAdmin) {
        try {
          await setDoc(doc(db, 'breaking_alerts', id), {
            ...base,
            authorId: user.uid,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          setCloudBreaking((prev) => [
            { id, ...base, authorId: user.uid, isCloudSynced: true },
            ...prev,
          ]);
          showToast('Breaking news ticker updated live in Firestore!', 'success');
          return;
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, `breaking_alerts/${id}`);
        }
      }

      setLocalBreaking((prev) => [
        { id, ...base, authorId: user?.uid || 'local_preview', isCloudSynced: false },
        ...prev,
      ]);
      showToast('Added breaking headline in preview — sign in as Admin to persist.', 'info');
    },
    [user, isAdmin, showToast]
  );

  const toggleBreakingAlert = useCallback(
    async (alert: BreakingAlert) => {
      const nextActive = !alert.active;
      if (user && isAdmin && alert.isCloudSynced) {
        try {
          await updateDoc(doc(db, 'breaking_alerts', sanitizeId(alert.id)), {
            active: nextActive,
            updatedAt: serverTimestamp(),
          });
          setCloudBreaking((prev) =>
            prev.map((b) => (b.id === alert.id ? { ...b, active: nextActive } : b))
          );
          showToast(nextActive ? 'Breaking alert activated' : 'Breaking alert paused', 'info');
          return;
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, `breaking_alerts/${alert.id}`);
        }
      }

      setLocalBreaking((prev) => {
        const exists = prev.some((b) => b.id === alert.id);
        if (exists) {
          return prev.map((b) => (b.id === alert.id ? { ...b, active: nextActive } : b));
        }
        return [{ ...alert, active: nextActive }, ...prev];
      });
      showToast(nextActive ? 'Breaking alert activated' : 'Breaking alert paused', 'info');
    },
    [user, isAdmin, showToast]
  );

  const deleteBreakingAlert = useCallback(
    async (id: string) => {
      if (user && isAdmin) {
        const ref = doc(db, 'breaking_alerts', sanitizeId(id));
        try {
          const snap = await getDoc(ref);
          if (snap.exists()) {
            await deleteDoc(ref);
          }
          setCloudBreaking((prev) => prev.filter((b) => b.id !== id));
        } catch (err) {
          handleFirestoreError(err, OperationType.DELETE, `breaking_alerts/${id}`);
        }
      }
      setLocalBreaking((prev) => prev.filter((b) => b.id !== id));
      setDeletedBreakingIds((prev) => new Set(prev).add(id));
      showToast('Breaking alert removed.', 'info');
    },
    [user, isAdmin, showToast]
  );

  const toggleReelLike = useCallback(
    async (reel: Reel) => {
      const alreadyLiked = likedReelIds.has(reel.id);
      const delta = alreadyLiked ? -1 : 1;
      const nextCount = Math.max(0, reel.likesCount + delta);

      // Optimistic local state update
      setLikedReelIds((prev) => {
        const next = new Set(prev);
        if (alreadyLiked) next.delete(reel.id);
        else next.add(reel.id);
        return next;
      });

      if (user && user.emailVerified && reel.isCloudSynced) {
        try {
          const batch = writeBatch(db);
          const reelRef = doc(db, 'reels', sanitizeId(reel.id));
          const likeRef = doc(db, 'reels', sanitizeId(reel.id), 'likes', user.uid);
          if (alreadyLiked) {
            batch.delete(likeRef);
          } else {
            batch.set(likeRef, {
              userId: user.uid,
              createdAt: serverTimestamp(),
            });
          }
          batch.update(reelRef, {
            likesCount: nextCount,
            updatedAt: serverTimestamp(),
          });
          await batch.commit();
          setCloudReels((prev) =>
            prev.map((r) => (r.id === reel.id ? { ...r, likesCount: nextCount } : r))
          );
          return;
        } catch (err) {
          console.error('Atomic like sync error:', err);
        }
      }

      setLocalReels((prev) => {
        const exists = prev.some((r) => r.id === reel.id);
        if (exists) {
          return prev.map((r) => (r.id === reel.id ? { ...r, likesCount: nextCount } : r));
        }
        return [{ ...reel, likesCount: nextCount }, ...prev];
      });
    },
    [likedReelIds, user]
  );

  const toggleReelSave = useCallback(
    (reelId: string) => {
      setSavedReelIds((prev) => {
        const next = new Set(prev);
        if (next.has(reelId)) {
          next.delete(reelId);
          showToast('Removed reel from saved list', 'info');
        } else {
          next.add(reelId);
          showToast('Saved reel for later viewing', 'success');
        }
        return next;
      });
    },
    [showToast]
  );

  const toggleArticleSave = useCallback(
    (articleId: string) => {
      setSavedArticleIds((prev) => {
        const next = new Set(prev);
        if (next.has(articleId)) {
          next.delete(articleId);
          showToast('Removed article bookmark', 'info');
        } else {
          next.add(articleId);
          showToast('Bookmarked article', 'success');
        }
        return next;
      });
    },
    [showToast]
  );

  const subscribeNewsletter = useCallback(
    async (email: string): Promise<boolean> => {
      const cleaned = truncateStr(email, 200);
      if (!cleaned || !cleaned.includes('@') || cleaned.length < 5) {
        showToast('Please enter a valid email address.', 'warning');
        return false;
      }

      if (user && user.emailVerified) {
        try {
          await setDoc(doc(db, 'newsletter_subscribers', user.uid), {
            email: cleaned,
            userId: user.uid,
            createdAt: serverTimestamp(),
          });
          showToast('Subscribed to the 7 AM Morning Briefing (synced to cloud).', 'success');
          return true;
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, `newsletter_subscribers/${user.uid}`);
        }
      }

      showToast(`Subscribed ${cleaned} to the 7 AM Morning Briefing.`, 'success');
      return true;
    },
    [user, showToast]
  );

  const updateSiteSettings = useCallback(
    async (next: SiteSettings) => {
      const sanitized: SiteSettings = {
        publicationName: truncateStr(next.publicationName, 100) || INITIAL_SETTINGS.publicationName,
        tagline: truncateStr(next.tagline, 200),
        deskEmail: truncateStr(next.deskEmail, 120) || INITIAL_SETTINGS.deskEmail,
        instagramHandle: truncateStr(next.instagramHandle, 80) || INITIAL_SETTINGS.instagramHandle,
        autoplayReels: Boolean(next.autoplayReels),
      };
      setSettings(sanitized);

      if (user && isAdmin) {
        try {
          await setDoc(doc(db, 'settings', 'global'), {
            ...sanitized,
            updatedAt: serverTimestamp(),
          });
          showToast('Site settings saved to Firestore.', 'success');
          return;
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, 'settings/global');
        }
      }
      showToast('Site settings updated for this session.', 'info');
    },
    [user, isAdmin, showToast]
  );

  return (
    <NewsContext.Provider
      value={{
        authReady,
        user,
        isAdmin,
        loadingData,
        articles,
        reels,
        breakingAlerts,
        settings,
        likedReelIds,
        savedReelIds,
        savedArticleIds,
        toast,
        showToast,
        signInWithGoogle,
        signOutUser,
        syncSeedToCloud,
        saveArticle,
        deleteArticle,
        saveReel,
        deleteReel,
        addBreakingAlert,
        toggleBreakingAlert,
        deleteBreakingAlert,
        toggleReelLike,
        toggleReelSave,
        toggleArticleSave,
        subscribeNewsletter,
        updateSiteSettings,
      }}
    >
      {children}
    </NewsContext.Provider>
  );
};

export function useNews(): NewsContextValue {
  const ctx = useContext(NewsContext);
  if (!ctx) {
    throw new Error('useNews must be used inside NewsProvider');
  }
  return ctx;
}
