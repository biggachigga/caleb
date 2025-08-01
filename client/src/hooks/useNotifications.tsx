import { useState, useEffect } from 'react';
import { toast } from './use-toast';

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  timestamp: Date;
  read: boolean;
  category: 'system' | 'weather' | 'crop' | 'marketplace' | 'financial';
  actionUrl?: string;
}

export function useNotifications() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  // Load notifications from localStorage
  useEffect(() => {
    const stored = localStorage.getItem('agrointel-notifications');
    if (stored) {
      const parsedNotifications = JSON.parse(stored).map((n: any) => ({
        ...n,
        timestamp: new Date(n.timestamp)
      }));
      setNotifications(parsedNotifications);
      setUnreadCount(parsedNotifications.filter((n: Notification) => !n.read).length);
    }
  }, []);

  // Save notifications to localStorage
  const saveNotifications = (newNotifications: Notification[]) => {
    localStorage.setItem('agrointel-notifications', JSON.stringify(newNotifications));
    setNotifications(newNotifications);
    setUnreadCount(newNotifications.filter(n => !n.read).length);
  };

  const addNotification = (notification: Omit<Notification, 'id' | 'timestamp' | 'read'>) => {
    const newNotification: Notification = {
      ...notification,
      id: Date.now().toString(),
      timestamp: new Date(),
      read: false
    };

    const updatedNotifications = [newNotification, ...notifications.slice(0, 99)]; // Keep last 100
    saveNotifications(updatedNotifications);

    // Show toast for important notifications
    if (notification.type === 'error' || notification.type === 'warning') {
      toast({
        title: notification.title,
        description: notification.message,
        variant: notification.type === 'error' ? 'destructive' : 'default',
      });
    }
  };

  const markAsRead = (id: string) => {
    const updatedNotifications = notifications.map(n => 
      n.id === id ? { ...n, read: true } : n
    );
    saveNotifications(updatedNotifications);
  };

  const markAllAsRead = () => {
    const updatedNotifications = notifications.map(n => ({ ...n, read: true }));
    saveNotifications(updatedNotifications);
  };

  const deleteNotification = (id: string) => {
    const updatedNotifications = notifications.filter(n => n.id !== id);
    saveNotifications(updatedNotifications);
  };

  const clearAll = () => {
    saveNotifications([]);
  };

  // Auto-generate relevant notifications
  const generateWeatherAlert = (location: string, alertType: string) => {
    addNotification({
      title: 'Weather Alert',
      message: `${alertType} warning for ${location}. Check your crops and equipment.`,
      type: 'warning',
      category: 'weather',
      actionUrl: '/weather-analysis'
    });
  };

  const generateCropReminder = (cropType: string, action: string) => {
    addNotification({
      title: 'Crop Care Reminder',
      message: `Time to ${action} your ${cropType}. Check the AI advisor for detailed guidance.`,
      type: 'info',
      category: 'crop',
      actionUrl: '/crop-advisor'
    });
  };

  const generateMarketplaceUpdate = (itemType: string) => {
    addNotification({
      title: 'New Marketplace Listing',
      message: `New ${itemType} available in your area. Check it out!`,
      type: 'info',
      category: 'marketplace',
      actionUrl: '/marketplace'
    });
  };

  return {
    notifications,
    unreadCount,
    addNotification,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    clearAll,
    generateWeatherAlert,
    generateCropReminder,
    generateMarketplaceUpdate
  };
}