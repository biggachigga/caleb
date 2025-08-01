import { useState, useEffect } from 'react';
import { toast } from './use-toast';

export interface SyncData {
  userPreferences: any;
  cropData: any[];
  expenseData: any[];
  notifications: any[];
  settings: any;
  lastSync: Date;
}

export function useDataSync() {
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSync, setLastSync] = useState<Date | null>(null);
  const [autoSync, setAutoSync] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem('agrointel-sync-settings');
    if (stored) {
      const settings = JSON.parse(stored);
      setAutoSync(settings.autoSync);
      if (settings.lastSync) {
        setLastSync(new Date(settings.lastSync));
      }
    }

    // Auto-sync every 5 minutes if enabled
    if (autoSync) {
      const interval = setInterval(() => {
        syncData();
      }, 5 * 60 * 1000);

      return () => clearInterval(interval);
    }
  }, [autoSync]);

  const collectLocalData = (): SyncData => {
    return {
      userPreferences: JSON.parse(localStorage.getItem('agrointel-user-preferences') || '{}'),
      cropData: JSON.parse(localStorage.getItem('agrointel-crop-data') || '[]'),
      expenseData: JSON.parse(localStorage.getItem('agrointel-expense-data') || '[]'),
      notifications: JSON.parse(localStorage.getItem('agrointel-notifications') || '[]'),
      settings: JSON.parse(localStorage.getItem('agrointel-settings') || '{}'),
      lastSync: new Date()
    };
  };

  const syncData = async () => {
    if (isSyncing) return;
    
    setIsSyncing(true);
    try {
      const localData = collectLocalData();
      
      // In a real app, this would sync with a backend
      // For now, we'll just store to a special backup key
      localStorage.setItem('agrointel-backup', JSON.stringify(localData));
      
      setLastSync(new Date());
      
      // Save sync settings
      localStorage.setItem('agrointel-sync-settings', JSON.stringify({
        autoSync,
        lastSync: new Date()
      }));

      toast({
        title: 'Data Synced',
        description: 'Your data has been backed up successfully.',
      });
    } catch (error) {
      toast({
        title: 'Sync Failed',
        description: 'Unable to sync data. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsSyncing(false);
    }
  };

  const restoreFromBackup = async () => {
    try {
      const backup = localStorage.getItem('agrointel-backup');
      if (!backup) {
        toast({
          title: 'No Backup Found',
          description: 'No backup data available to restore.',
          variant: 'destructive',
        });
        return;
      }

      const syncData: SyncData = JSON.parse(backup);
      
      // Restore all data
      localStorage.setItem('agrointel-user-preferences', JSON.stringify(syncData.userPreferences));
      localStorage.setItem('agrointel-crop-data', JSON.stringify(syncData.cropData));
      localStorage.setItem('agrointel-expense-data', JSON.stringify(syncData.expenseData));
      localStorage.setItem('agrointel-notifications', JSON.stringify(syncData.notifications));
      localStorage.setItem('agrointel-settings', JSON.stringify(syncData.settings));

      toast({
        title: 'Data Restored',
        description: 'Your data has been restored from backup.',
      });

      // Reload the page to reflect changes
      window.location.reload();
    } catch (error) {
      toast({
        title: 'Restore Failed',
        description: 'Unable to restore data from backup.',
        variant: 'destructive',
      });
    }
  };

  const exportData = () => {
    const data = collectLocalData();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `agrointel-backup-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    toast({
      title: 'Data Exported',
      description: 'Your data has been downloaded as a backup file.',
    });
  };

  const importData = (file: File) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const data = JSON.parse(e.target?.result as string);
          
          // Validate data structure
          if (!data.userPreferences && !data.cropData && !data.expenseData) {
            throw new Error('Invalid backup file format');
          }

          // Restore data
          if (data.userPreferences) localStorage.setItem('agrointel-user-preferences', JSON.stringify(data.userPreferences));
          if (data.cropData) localStorage.setItem('agrointel-crop-data', JSON.stringify(data.cropData));
          if (data.expenseData) localStorage.setItem('agrointel-expense-data', JSON.stringify(data.expenseData));
          if (data.notifications) localStorage.setItem('agrointel-notifications', JSON.stringify(data.notifications));
          if (data.settings) localStorage.setItem('agrointel-settings', JSON.stringify(data.settings));

          toast({
            title: 'Data Imported',
            description: 'Your backup has been imported successfully.',
          });

          resolve(data);
          
          // Reload to reflect changes
          setTimeout(() => window.location.reload(), 1000);
        } catch (error) {
          toast({
            title: 'Import Failed',
            description: 'Invalid backup file or corrupted data.',
            variant: 'destructive',
          });
          reject(error);
        }
      };
      reader.readAsText(file);
    });
  };

  const toggleAutoSync = () => {
    const newAutoSync = !autoSync;
    setAutoSync(newAutoSync);
    localStorage.setItem('agrointel-sync-settings', JSON.stringify({
      autoSync: newAutoSync,
      lastSync: lastSync
    }));
  };

  return {
    isSyncing,
    lastSync,
    autoSync,
    syncData,
    restoreFromBackup,
    exportData,
    importData,
    toggleAutoSync
  };
}