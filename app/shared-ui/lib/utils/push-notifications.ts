/**
 * Push Notification Service
 * 
 * A client-side service for managing push notifications in the SM.OS application.
 * This service handles notification permissions, registration, and triggering.
 * 
 * Features:
 * - Request notification permissions
 * - Register service worker for push notifications
 * - Trigger local notifications
 * - Handle notification clicks and interactions
 */

export interface NotificationOptions {
  title: string;
  body?: string;
  icon?: string;
  badge?: string;
  tag?: string;
  data?: any;
  requireInteraction?: boolean;
  silent?: boolean;
  timestamp?: number;
  actions?: NotificationAction[];
}

export interface NotificationAction {
  action: string;
  title: string;
  icon?: string;
}

export interface PushNotificationServiceConfig {
  vapidPublicKey?: string;
  serviceWorkerPath?: string;
}

class PushNotificationService {
  private isSupported: boolean;
  private permission: NotificationPermission = 'default';
  private config: PushNotificationServiceConfig;

  constructor(config: PushNotificationServiceConfig = {}) {
    this.isSupported = this.checkSupport();
    this.config = {
      serviceWorkerPath: '/sw.js',
      ...config,
    };
  }

  /**
   * Check if push notifications are supported in the current browser
   */
  private checkSupport(): boolean {
    return (
      typeof window !== 'undefined' &&
      'Notification' in window &&
      'serviceWorker' in navigator &&
      'PushManager' in window
    );
  }

  /**
   * Get the current notification permission status
   */
  getPermissionStatus(): NotificationPermission {
    if (!this.isSupported) {
      return 'denied';
    }
    return Notification.permission;
  }

  /**
   * Check if notifications are currently supported and available
   */
  isNotificationSupported(): boolean {
    return this.isSupported;
  }

  /**
   * Check if notifications are currently permitted
   */
  isNotificationPermitted(): boolean {
    return this.getPermissionStatus() === 'granted';
  }

  /**
   * Request notification permission from the user
   */
  async requestPermission(): Promise<NotificationPermission> {
    if (!this.isSupported) {
      throw new Error('Push notifications are not supported in this browser');
    }

    try {
      this.permission = await Notification.requestPermission();
      return this.permission;
    } catch (error) {
      console.error('Error requesting notification permission:', error);
      throw error;
    }
  }

  /**
   * Register the service worker for push notifications
   */
  async registerServiceWorker(): Promise<ServiceWorkerRegistration | null> {
    if (!this.isSupported) {
      throw new Error('Service workers are not supported in this browser');
    }

    try {
      const registration = await navigator.serviceWorker.register(
        this.config.serviceWorkerPath!
      );
      
      console.log('Service worker registered successfully:', registration);
      return registration;
    } catch (error) {
      console.error('Error registering service worker:', error);
      throw error;
    }
  }

  /**
   * Subscribe to push notifications (for future server-side notifications)
   */
  async subscribeToPush(): Promise<PushSubscription | null> {
    if (!this.isSupported || !this.config.vapidPublicKey) {
      console.warn('Push subscription requires VAPID public key');
      return null;
    }

    try {
      const registration = await this.registerServiceWorker();
      if (!registration) {
        throw new Error('Failed to register service worker');
      }

      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: this.urlBase64ToUint8Array(this.config.vapidPublicKey),
      });

      console.log('Push subscription successful:', subscription);
      return subscription;
    } catch (error) {
      console.error('Error subscribing to push notifications:', error);
      throw error;
    }
  }

  /**
   * Show a local notification
   */
  async showNotification(options: NotificationOptions): Promise<Notification | null> {
    if (!this.isSupported) {
      throw new Error('Notifications are not supported in this browser');
    }

    if (!this.isNotificationPermitted()) {
      throw new Error('Notification permission not granted');
    }

    try {
      const notification = new Notification(options.title, {
        body: options.body,
        icon: options.icon || '/icons/icon-192.png',
        badge: options.badge || '/icons/icon-192.png',
        tag: options.tag,
        data: options.data,
        requireInteraction: options.requireInteraction || false,
        silent: options.silent || false,
      });

      // Handle notification click
      notification.onclick = (event) => {
        event.preventDefault();
        window.focus();
        notification.close();
        
        // Emit custom event for notification click handling
        window.dispatchEvent(new CustomEvent('notification-click', {
          detail: { notification, data: options.data }
        }));
      };

      // Auto-close notification after 5 seconds unless requireInteraction is true
      if (!options.requireInteraction) {
        setTimeout(() => {
          notification.close();
        }, 5000);
      }

      return notification;
    } catch (error) {
      console.error('Error showing notification:', error);
      throw error;
    }
  }

  /**
   * Show a test notification
   */
  async showTestNotification(): Promise<Notification | null> {
    return this.showNotification({
      title: 'SM.OS Test Notification',
      body: 'This is a test notification from SM.OS!',
      tag: 'test-notification',
      data: { type: 'test', timestamp: Date.now() },
    });
  }

  /**
   * Close all notifications with a specific tag
   */
  closeNotificationsByTag(tag: string): void {
    if (!this.isSupported) return;
    
    // Note: There's no direct API to close notifications by tag
    // This would typically be handled by the service worker
    console.log(`Requesting to close notifications with tag: ${tag}`);
  }

  /**
   * Convert VAPID public key from base64 to Uint8Array
   */
  private urlBase64ToUint8Array(base64String: string): Uint8Array {
    const padding = '='.repeat((4 - base64String.length % 4) % 4);
    const base64 = (base64String + padding)
      .replace(/-/g, '+')
      .replace(/_/g, '/');

    const rawData = window.atob(base64);
    const outputArray = new Uint8Array(rawData.length);

    for (let i = 0; i < rawData.length; ++i) {
      outputArray[i] = rawData.charCodeAt(i);
    }
    return outputArray;
  }

  /**
   * Initialize the push notification service
   */
  async initialize(): Promise<boolean> {
    if (!this.isSupported) {
      console.warn('Push notifications are not supported in this browser');
      return false;
    }

    try {
      // Register service worker
      await this.registerServiceWorker();
      
      // Check permission status
      this.permission = this.getPermissionStatus();
      
      console.log('Push notification service initialized successfully');
      return true;
    } catch (error) {
      console.error('Error initializing push notification service:', error);
      return false;
    }
  }
}

// Create and export a singleton instance
export const pushNotificationService = new PushNotificationService();

// Export the class for custom instances
export { PushNotificationService };

// Export utility functions
export const requestNotificationPermission = () => pushNotificationService.requestPermission();
export const showNotification = (options: NotificationOptions) => pushNotificationService.showNotification(options);
export const showTestNotification = () => pushNotificationService.showTestNotification();
export const isNotificationSupported = () => pushNotificationService.isNotificationSupported();
export const isNotificationPermitted = () => pushNotificationService.isNotificationPermitted();
