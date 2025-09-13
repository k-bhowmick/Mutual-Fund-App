import React, { useState, useEffect, useRef } from 'react';
import type { User } from 'firebase/auth';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { collection, getDocs, addDoc, deleteDoc, doc, updateDoc } from 'firebase/firestore';
import { auth, db } from './firebaseConfig';
import { Dashboard } from './components/Dashboard';
import { Header } from './components/Header';
import { Notification } from './components/Notification';
import { HistoryModal } from './components/HistoryModal';
import { Auth } from './components/Auth';
import { fetchAllFunds, fetchFundDetails, fetchLatestNavs } from './services/navService';
import type { TrackedFund, FundInfo, NotificationState, StoredFund, FundStatus } from './types';
import { LoadingIcon } from './components/icons';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [allFunds, setAllFunds] = useState<FundInfo[]>([]);
  const [trackedFunds, setTrackedFunds] = useState<TrackedFund[]>([]);
  const [notification, setNotification] = useState<NotificationState | null>(null);
  const [isNavLoading, setIsNavLoading] = useState(false);
  const [isFundListLoading, setIsFundListLoading] = useState(true);
  const [isAddingFund, setIsAddingFund] = useState(false);
  const [refreshInterval, setRefreshInterval] = useState<number>(30000);
  const [viewingHistoryFor, setViewingHistoryFor] = useState<TrackedFund | null>(null);
  const updateNavsCallback = useRef<(() => void) | undefined>(undefined);

  // --- Firebase Auth and Data Loading ---
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      setIsAuthLoading(false);
      
      if (currentUser) {
        // User is logged in, load their data
        setIsFundListLoading(true);
        try {
          const funds = await fetchAllFunds();
          setAllFunds(funds);

          const savedInterval = localStorage.getItem('refreshInterval');
          if (savedInterval) setRefreshInterval(Number(savedInterval));

          const watchlistCol = collection(db, 'users', currentUser.uid, 'watchlist');
          const querySnapshot = await getDocs(watchlistCol);
          const storedFunds: {docId: string, data: StoredFund}[] = querySnapshot.docs.map(doc => ({ docId: doc.id, data: doc.data() as StoredFund }));

          if (storedFunds.length > 0) {
            const placeholderFunds: TrackedFund[] = storedFunds.map(sf => ({
              docId: sf.docId,
              code: sf.data.code,
              name: `Loading Fund #${sf.data.code}...`,
              history: [],
              currentNav: 0,
              targetNav: sf.data.targetNav,
              status: 'IDLE',
              loadingStatus: 'loading',
            }));
            setTrackedFunds(placeholderFunds);

            storedFunds.forEach(async (sf) => {
              try {
                const details = await fetchFundDetails(sf.data.code);
                const currentNav = details.history[0]?.nav ?? 0;
                const targetNav = sf.data.targetNav;
                const status: FundStatus = targetNav !== undefined && currentNav <= targetNav ? 'HIT' : targetNav !== undefined ? 'TRACKING' : 'IDLE';

                setTrackedFunds(prev => prev.map(f => f.code === sf.data.code 
                  ? { ...details, docId: sf.docId, currentNav, targetNav, status, loadingStatus: 'loaded' } 
                  : f
                ));
              } catch (error) {
                console.error(`Failed to hydrate fund ${sf.data.code}:`, error);
                setNotification({ message: `Could not load details for fund #${sf.data.code}.`, type: 'error' });
                setTrackedFunds(prev => prev.map(f => f.code === sf.data.code 
                  ? { ...f, name: `Failed to load Fund #${sf.data.code}`, loadingStatus: 'error' } 
                  : f
                ));
              }
            });
          }
        } catch (error) {
          setNotification({
            message: error instanceof Error ? error.message : 'An unknown error occurred.',
            type: 'error',
          });
        } finally {
          setIsFundListLoading(false);
        }
      } else {
        // User is logged out, clear data
        setTrackedFunds([]);
        setAllFunds([]);
        setIsFundListLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    updateNavsCallback.current = async () => {
        const currentTrackedFunds = (await new Promise<TrackedFund[]>(resolve => setTrackedFunds(prev => { resolve(prev); return prev; })));
        const fundsToUpdate = currentTrackedFunds.filter(f => f.loadingStatus === 'loaded');
        if (fundsToUpdate.length === 0 || isNavLoading || !user) return;

        setIsNavLoading(true);
        const fundCodes = fundsToUpdate.map(f => f.code);
        try {
            const latestNavs = await fetchLatestNavs(fundCodes);
            let notificationShown = false;
            setTrackedFunds(prevFunds => 
                prevFunds.map(fund => {
                    const newNav = latestNavs[fund.code];
                    if (newNav !== undefined) {
                        const oldStatus = fund.status;
                        const newStatus: FundStatus = fund.targetNav !== undefined && newNav <= fund.targetNav ? 'HIT' : fund.targetNav !== undefined ? 'TRACKING' : 'IDLE';

                        if (newStatus === 'HIT' && oldStatus !== 'HIT' && !notificationShown) {
                            setNotification({
                                message: `${fund.name} has reached your target NAV of ${fund.targetNav}!`,
                                type: 'success',
                            });
                            notificationShown = true;
                        }
                        return { ...fund, currentNav: newNav, status: newStatus };
                    }
                    return fund;
                })
            );
        } catch (error) {
            setNotification({
                message: error instanceof Error ? error.message : "Failed to update NAVs.",
                type: 'error',
            });
        } finally {
            setIsNavLoading(false);
        }
    };
  }, [isNavLoading, user]);

  useEffect(() => {
    if (user && !isFundListLoading && refreshInterval > 0 && trackedFunds.some(f => f.loadingStatus === 'loaded')) {
        const tick = () => {
            if (updateNavsCallback.current) {
                updateNavsCallback.current();
            }
        };
        tick(); 
        const intervalId = setInterval(tick, refreshInterval);
        return () => clearInterval(intervalId);
    }
  }, [user, isFundListLoading, refreshInterval, trackedFunds]);

  const addFund = async (fundInfo: FundInfo) => {
    if (!user || trackedFunds.some(f => f.code === fundInfo.schemeCode) || isAddingFund) return;
    
    setIsAddingFund(true);
    try {
      const fundDetails = await fetchFundDetails(fundInfo.schemeCode);
      
      const newFundData: StoredFund = { code: fundInfo.schemeCode };
      const watchlistCol = collection(db, 'users', user.uid, 'watchlist');
      const docRef = await addDoc(watchlistCol, newFundData);

      const newTrackedFund: TrackedFund = {
        ...fundDetails,
        docId: docRef.id,
        currentNav: fundDetails.history[0].nav,
        status: 'IDLE',
        loadingStatus: 'loaded',
      };
      setTrackedFunds(prev => [...prev, newTrackedFund]);
    } catch (error) {
        setNotification({
            message: error instanceof Error ? error.message : `Could not add fund: ${fundInfo.schemeName}`,
            type: 'error',
        });
    } finally {
        setIsAddingFund(false);
    }
  };

  const removeFund = async (docId: string) => {
    if (!user) return;
    try {
      const fundDoc = doc(db, 'users', user.uid, 'watchlist', docId);
      await deleteDoc(fundDoc);
      setTrackedFunds(prev => prev.filter(f => f.docId !== docId));
    } catch (error) {
      setNotification({ message: 'Failed to remove fund from watchlist.', type: 'error' });
    }
  };

  const setTargetNav = async (docId: string, target: number | undefined) => {
    if (!user) return;
    const fundToUpdate = trackedFunds.find(f => f.docId === docId);
    if (!fundToUpdate) return;

    try {
      const fundRef = doc(db, 'users', user.uid, 'watchlist', docId);
      await updateDoc(fundRef, { targetNav: target ?? null }); // Use null for deletion in Firestore

      setTrackedFunds(prev => prev.map(f => {
        if (f.docId === docId) {
          const newStatus: FundStatus = target !== undefined && f.currentNav <= target ? 'HIT' : target !== undefined ? 'TRACKING' : 'IDLE';
          return { ...f, targetNav: target, status: newStatus };
        }
        return f;
      }));
    } catch (error) {
      setNotification({ message: 'Failed to update target NAV.', type: 'error' });
    }
  };
  
  const handleIntervalChange = (interval: number) => {
      setRefreshInterval(interval);
      localStorage.setItem('refreshInterval', String(interval));
  }

  const handleManualRefresh = () => {
    if (updateNavsCallback.current) {
        updateNavsCallback.current();
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      setNotification({ message: 'Failed to log out.', type: 'error' });
    }
  }

  if (isAuthLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingIcon className="h-12 w-12 animate-spin text-indigo-500" />
      </div>
    );
  }

  if (!user) {
    return <Auth setNotification={setNotification} />;
  }

  return (
    <div className="min-h-screen text-slate-800 dark:text-slate-200">
      <Header 
        userEmail={user.email}
        onLogout={handleLogout}
        refreshInterval={refreshInterval}
        onIntervalChange={handleIntervalChange}
        onManualRefresh={handleManualRefresh}
        isRefreshing={isNavLoading}
      />
      <main className="container mx-auto p-4 md:p-8">
        <Dashboard
          funds={trackedFunds}
          allFunds={allFunds}
          onAddFund={addFund}
          onRemoveFund={removeFund}
          onSetTargetNav={setTargetNav}
          onViewHistory={setViewingHistoryFor}
          isLoading={isNavLoading}
          isFundListLoading={isFundListLoading}
          isAddingFund={isAddingFund}
        />
      </main>
      <HistoryModal 
        fund={viewingHistoryFor}
        onClose={() => setViewingHistoryFor(null)}
      />
      {notification && (
        <Notification
          message={notification.message}
          type={notification.type}
          onClose={() => setNotification(null)}
        />
      )}
    </div>
  );
};

export default App;