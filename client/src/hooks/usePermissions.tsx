import { useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';

type AppPermissionStatus = 'granted' | 'denied' | 'prompt' | 'unknown';

interface AppPermissionState {
  camera: AppPermissionStatus;
  notifications: AppPermissionStatus;
  location: AppPermissionStatus;
  microphone: AppPermissionStatus;
}

interface PermissionRequest {
  type: 'camera' | 'notifications' | 'location' | 'microphone';
  reason: string;
  feature: string;
}

export function usePermissions() {
  const [permissions, setPermissions] = useState<AppPermissionState>({
    camera: 'unknown',
    notifications: 'unknown',
    location: 'unknown',
    microphone: 'unknown'
  });
  
  const [showPermissionModal, setShowPermissionModal] = useState(false);
  const [currentRequest, setCurrentRequest] = useState<PermissionRequest | null>(null);
  const { toast } = useToast();

  // Check current permissions on mount
  useEffect(() => {
    checkAllPermissions();
  }, []);

  const checkAllPermissions = async () => {
    const newPermissions: AppPermissionState = {
      camera: 'unknown',
      notifications: 'unknown',
      location: 'unknown',
      microphone: 'unknown'
    };

    // Check notifications
    if ('Notification' in window) {
      newPermissions.notifications = Notification.permission === 'default' ? 'prompt' : 
                                    Notification.permission === 'granted' ? 'granted' : 'denied';
    }

    // Check navigator permissions
    if ('permissions' in navigator) {
      try {
        const cameraResult = await navigator.permissions.query({ name: 'camera' as PermissionName });
        newPermissions.camera = cameraResult.state as AppPermissionStatus;

        const locationResult = await navigator.permissions.query({ name: 'geolocation' as PermissionName });
        newPermissions.location = locationResult.state as AppPermissionStatus;

        const microphoneResult = await navigator.permissions.query({ name: 'microphone' as PermissionName });
        newPermissions.microphone = microphoneResult.state as AppPermissionStatus;
      } catch (error) {
        console.log('Permission check failed:', error);
      }
    }

    setPermissions(newPermissions);
  };

  const requestPermission = async (type: PermissionRequest['type'], reason: string, feature: string) => {
    setCurrentRequest({ type, reason, feature });

    // Check if permission already granted
    if (permissions[type] === 'granted') {
      return true;
    }

    // Show permission modal first
    setShowPermissionModal(true);
    
    return new Promise<boolean>((resolve) => {
      // Store resolve function to call from modal
      (window as any).__permissionResolve = resolve;
    });
  };

  const handlePermissionRequest = async (allow: boolean) => {
    if (!currentRequest) return;
    
    setShowPermissionModal(false);
    const resolve = (window as any).__permissionResolve;

    if (!allow) {
      toast({
        title: 'Permission Denied',
        description: `${currentRequest.feature} won't work without ${currentRequest.type} access.`,
        variant: 'destructive',
      });
      resolve(false);
      setCurrentRequest(null);
      return;
    }

    try {
      let granted = false;

      switch (currentRequest.type) {
        case 'camera':
          try {
            const stream = await navigator.mediaDevices.getUserMedia({ video: true });
            stream.getTracks().forEach(track => track.stop()); // Stop immediately
            granted = true;
          } catch (error) {
            granted = false;
          }
          break;

        case 'microphone':
          try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            stream.getTracks().forEach(track => track.stop()); // Stop immediately
            granted = true;
          } catch (error) {
            granted = false;
          }
          break;

        case 'notifications':
          if ('Notification' in window) {
            const result = await Notification.requestPermission();
            granted = result === 'granted';
          }
          break;

        case 'location':
          try {
            await new Promise<void>((resolve, reject) => {
              navigator.geolocation.getCurrentPosition(
                () => resolve(),
                () => reject(),
                { timeout: 5000 }
              );
            });
            granted = true;
          } catch (error) {
            granted = false;
          }
          break;
      }

      if (granted) {
        toast({
          title: 'Permission Granted',
          description: `${currentRequest.feature} is now ready to use!`,
        });
      } else {
        toast({
          title: 'Permission Blocked',
          description: `Please enable ${currentRequest.type} access in your browser settings.`,
          variant: 'destructive',
        });
      }

      // Update permissions state
      await checkAllPermissions();
      resolve(granted);
      
    } catch (error) {
      toast({
        title: 'Permission Error',
        description: `Failed to request ${currentRequest.type} permission.`,
        variant: 'destructive',
      });
      resolve(false);
    }

    setCurrentRequest(null);
  };

  // Convenience methods for common use cases
  const requestCameraPermission = (feature: string = 'Camera feature') => 
    requestPermission('camera', 'Take photos and detect plant issues', feature);

  const requestNotificationPermission = (feature: string = 'Notifications') => 
    requestPermission('notifications', 'Send you important farming alerts and reminders', feature);

  const requestLocationPermission = (feature: string = 'Location services') => 
    requestPermission('location', 'Show nearby weather and marketplace items', feature);

  const requestMicrophonePermission = (feature: string = 'Voice feature') => 
    requestPermission('microphone', 'Voice commands and audio recording', feature);

  const hasPermission = (type: keyof AppPermissionState) => {
    return permissions[type] === 'granted';
  };

  const PermissionModal = () => {
    if (!showPermissionModal || !currentRequest) return null;

    const getIcon = () => {
      switch (currentRequest.type) {
        case 'camera': return '📸';
        case 'notifications': return '🔔';
        case 'location': return '📍';
        case 'microphone': return '🎤';
        default: return '🔐';
      }
    };

    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-xl max-w-md w-full mx-4 shadow-2xl">
          <div className="p-6">
            <div className="text-center mb-6">
              <div className="text-4xl mb-4">{getIcon()}</div>
              <h3 className="text-xl font-bold text-gray-800 mb-2">
                Allow {currentRequest.feature}?
              </h3>
              <p className="text-gray-600 text-sm leading-relaxed">
                AgroIntel needs {currentRequest.type} access to {currentRequest.reason}.
              </p>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
              <div className="flex items-start gap-3">
                <div className="text-blue-600 text-sm">ℹ️</div>
                <div className="text-blue-800 text-sm">
                  <strong>Your privacy matters:</strong> We only use {currentRequest.type} when you actively use this feature. 
                  Data stays on your device and is never shared without permission.
                </div>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => handlePermissionRequest(false)}
                className="flex-1 px-4 py-3 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg font-medium transition-colors"
              >
                Don't Allow
              </button>
              <button
                onClick={() => handlePermissionRequest(true)}
                className="flex-1 px-4 py-3 text-white bg-green-600 hover:bg-green-700 rounded-lg font-medium transition-colors"
              >
                Allow
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return {
    permissions,
    requestCameraPermission,
    requestNotificationPermission,
    requestLocationPermission,
    requestMicrophonePermission,
    hasPermission,
    checkAllPermissions,
    PermissionModal,
    showPermissionModal
  };
}