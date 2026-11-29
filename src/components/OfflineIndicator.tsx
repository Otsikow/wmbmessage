import { useCallback, useEffect, useState } from 'react';
import { Wifi, WifiOff, RefreshCw, X } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { offlineStorage, STORES } from '@/lib/offlineStorage';
import type { UserNote } from '@/hooks/useNotes';

type BackgroundSyncRegistration = ServiceWorkerRegistration & {
  sync: { register: (tag: string) => Promise<void> };
};

const registerBackgroundSync = async () => {
  const supported =
    'serviceWorker' in navigator &&
    'ServiceWorkerRegistration' in window &&
    'sync' in window.ServiceWorkerRegistration.prototype;

  if (!supported) return false;

  const registration = await navigator.serviceWorker.ready as BackgroundSyncRegistration;
  await registration.sync.register('sync-offline-changes');
  return true;
};

export const OfflineIndicator = () => {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [showIndicator, setShowIndicator] = useState(false);
  const [dismissedPendingSync, setDismissedPendingSync] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [pendingNotesCount, setPendingNotesCount] = useState(0);
  const { toast } = useToast();
  const { user } = useAuth();

  const fetchPendingNotes = useCallback(async () => {
    if (!user) {
      setPendingNotesCount(0);
      return;
    }

    try {
      await offlineStorage.init();
      const cachedNotes = await offlineStorage.getByIndex<UserNote>(
        STORES.NOTES,
        'user_id',
        user.id
      );
      setPendingNotesCount(cachedNotes.length);
    } catch (error) {
      console.error('Failed to check pending offline notes:', error);
    }
  }, [user]);

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      setDismissedPendingSync(false);
      setShowIndicator(true);

      void registerBackgroundSync().catch((error) => {
        console.error('Background sync registration failed:', error);
      });

      void fetchPendingNotes();
    };

    const handleOffline = () => {
      setIsOnline(false);
      setDismissedPendingSync(false);
      setShowIndicator(true);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Show one dismissible indicator if starting offline.
    if (!navigator.onLine) {
      setShowIndicator(true);
    }

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [fetchPendingNotes]);

  useEffect(() => {
    if (!isOnline || !showIndicator || pendingNotesCount > 0) return;

    const timeout = window.setTimeout(() => setShowIndicator(false), 4000);
    return () => window.clearTimeout(timeout);
  }, [isOnline, pendingNotesCount, showIndicator]);

  useEffect(() => {
    let isMounted = true;

    const updatePendingNotes = async () => {
      if (!isMounted) return;
      await fetchPendingNotes();
    };

    updatePendingNotes();
    const interval = window.setInterval(updatePendingNotes, 10000);
    window.addEventListener('focus', updatePendingNotes);

    return () => {
      isMounted = false;
      window.clearInterval(interval);
      window.removeEventListener('focus', updatePendingNotes);
    };
  }, [fetchPendingNotes]);

  useEffect(() => {
    if (pendingNotesCount > 0) setDismissedPendingSync(false);
  }, [pendingNotesCount]);

  const handleManualSync = async () => {
    if (!isOnline) {
      toast({
        title: 'Cannot Sync',
        description: 'You are offline. Please check your connection.',
        variant: 'destructive',
      });
      return;
    }

    setIsSyncing(true);
    try {
      const registered = await registerBackgroundSync();
      if (registered) {
        toast({
          title: 'Sync Complete',
          description: 'Your offline changes have been synced.',
        });
      }
    } catch (error) {
      console.error('Manual sync failed:', error);
      toast({
        title: 'Sync Failed',
        description: 'Unable to sync changes. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsSyncing(false);
      await fetchPendingNotes();
    }
  };

  const hasPendingNotes = pendingNotesCount > 0;
  const pendingNotesLabel = `${pendingNotesCount} offline note${pendingNotesCount === 1 ? '' : 's'}`;
  const visible = showIndicator || (isOnline && hasPendingNotes && !dismissedPendingSync);

  if (!visible) return null;

  const dismiss = () => {
    setShowIndicator(false);
    if (hasPendingNotes) setDismissedPendingSync(true);
  };

  return (
    <div className="pointer-events-none fixed inset-x-0 top-[calc(3.5rem+0.5rem+env(safe-area-inset-top))] z-50 flex justify-center px-3 md:top-[4.5rem]">
      <Alert className="pointer-events-auto w-full max-w-md border-border bg-background/95 px-3 py-2.5 text-foreground shadow-lg backdrop-blur">
        <div className="flex items-center gap-2.5">
          {isOnline ? (
            <Wifi className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
          ) : (
            <WifiOff className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
          )}

          <AlertDescription className="min-w-0 flex-1 text-sm font-medium leading-5 text-foreground">
            {isOnline
              ? hasPendingNotes
                ? `${pendingNotesLabel} waiting to sync`
                : 'Back online — all changes saved'
              : `Offline — reading saved content${hasPendingNotes ? ` • ${pendingNotesLabel} waiting to sync` : ''}`}
          </AlertDescription>

          {isOnline && hasPendingNotes && (
            <Button
              size="icon"
              variant="ghost"
              onClick={handleManualSync}
              disabled={isSyncing}
              className="h-11 w-11 shrink-0 sm:h-9 sm:w-9"
              aria-label="Sync offline notes"
            >
              <RefreshCw className={`h-4 w-4 ${isSyncing ? 'animate-spin' : ''}`} aria-hidden="true" />
            </Button>
          )}

          <Button
            size="icon"
            variant="ghost"
            onClick={dismiss}
            className="h-11 w-11 shrink-0 sm:h-9 sm:w-9"
            aria-label="Dismiss connection status"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      </Alert>
    </div>
  );
};
