import { io, Socket } from 'socket.io-client';

// Event Data Types
export interface TaskTransferEvent {
    from: string;
    transform: boolean;
    because: string;
    taskId: number;
    beforeStatusId: number;
    toStatusId: number;
    taskTypeId: number;
}

// Socket Event Names
export enum SocketEventName {
  ConnectError = 'connect_error',
  TaskTransfer = 'task/transform',
}

// Event Listener Types
export type EventListener<T = any> = (data: T) => void;
export type EventListenerMap = {
  [SocketEventName.ConnectError]: EventListener<Error>;
  [SocketEventName.TaskTransfer]: EventListener<TaskTransferEvent>;
};

// Configuration Interface
export interface NotificationSocketConfig {
  baseUrl: string;
  connectionTimeout?: number;
  socketTimeout?: number;
  getToken: () => string | null;
}

export class NotificationSocket {
  private socket: Socket | null = null;
  private config: NotificationSocketConfig;
  private eventListeners: Map<string, Set<EventListener>> = new Map();
  private connectionTimeout: NodeJS.Timeout | null = null;
  private isConnecting = false;

  constructor(config: NotificationSocketConfig) {
    this.config = {
      connectionTimeout: 10000,
      socketTimeout: 8000,
      ...config
    };
  }

  // Event Listener Management
  public addEventListener<T extends keyof EventListenerMap>(
    eventName: T,
    listener: EventListenerMap[T]
  ): void {
    const listeners = this.eventListeners.get(eventName) || new Set();
    listeners.add(listener as EventListener);
    this.eventListeners.set(eventName, listeners);
  }

  public removeEventListener<T extends keyof EventListenerMap>(
    eventName: T,
    listener: EventListenerMap[T]
  ): void {
    const listeners = this.eventListeners.get(eventName);
    if (listeners) {
      listeners.delete(listener as EventListener);
      if (listeners.size === 0) {
        this.eventListeners.delete(eventName);
      }
    }
  }

  public removeAllEventListeners(eventName?: keyof EventListenerMap): void {
    if (eventName) {
      this.eventListeners.delete(eventName);
    } else {
      this.eventListeners.clear();
    }
  }

  // Emit events to listeners
  private emit<T extends keyof EventListenerMap>(
    eventName: T,
    data: Parameters<EventListenerMap[T]>[0]
  ): void {
    const listeners = this.eventListeners.get(eventName);
    if (listeners) {
      listeners.forEach(listener => {
        try {
          listener(data);
        } catch (error) {
          console.error(`Error in event listener for ${eventName}:`, error);
        }
      });
    }
  }

  // Connection Management
  public async connect(): Promise<Socket | undefined> {
    if (this.isConnecting) {
      return this.waitForConnection();
    }

    if (this.socket && this.socket.connected) {
      return this.socket;
    }

    this.isConnecting = true;

    return new Promise<Socket | undefined>((resolve) => {
      const token = this.config.getToken();
      if (!token) {
        console.warn('No token available, cannot connect to socket');
        this.isConnecting = false;
        return resolve(undefined);
      }

      // Clean up existing socket
      if (this.socket) {
        this.socket.disconnect();
        this.socket = null;
      }

      // Set connection timeout
      this.connectionTimeout = setTimeout(() => {
        console.warn('Socket connection timeout, continuing without socket');
        this.isConnecting = false;
        resolve(undefined);
      }, this.config.connectionTimeout);

      // Create new socket connection
      this.socket = io(`${this.config.baseUrl}/client-notification`, {
        forceNew: true,
        timeout: this.config.socketTimeout,
        extraHeaders: {
          authorization: `Bearer ${token}`,
        },
      });

      this.setupSocketListeners();

      this.socket.on('connect', () => {
        console.log('Socket connected:', this.socket?.id);
        this.clearConnectionTimeout();
        this.isConnecting = false;
        resolve(this.socket!);
      });

      this.socket.on('connect_error', (error: Error) => {
        console.error('Socket connection error:', error);
        this.clearConnectionTimeout();
        this.isConnecting = false;
        this.emit(SocketEventName.ConnectError, error);
        resolve(undefined);
      });
    });
  }

  private async waitForConnection(): Promise<Socket | undefined> {
    return new Promise((resolve) => {
      const checkConnection = () => {
        if (!this.isConnecting) {
          resolve(this.socket && this.socket.connected ? this.socket : undefined);
        } else {
          setTimeout(checkConnection, 100);
        }
      };
      checkConnection();
    });
  }

  private setupSocketListeners(): void {
    if (!this.socket) return;

    this.socket.on(SocketEventName.TaskTransfer, (data: TaskTransferEvent) => {
      this.emit(SocketEventName.TaskTransfer, data);
    });
  }

  private clearConnectionTimeout(): void {
    if (this.connectionTimeout) {
      clearTimeout(this.connectionTimeout);
      this.connectionTimeout = null;
    }
  }

  // Public methods
  public disconnect(): void {
    this.clearConnectionTimeout();
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
    this.isConnecting = false;
  }

  public isConnected(): boolean {
    return this.socket ? this.socket.connected : false;
  }

  public getSocketId(): string | undefined {
    return this.socket?.id;
  }

  // Cleanup
  public destroy(): void {
    this.disconnect();
    this.removeAllEventListeners();
  }
}

// Factory function for easy instantiation with IAM-like token management
export function createNotificationSocket(): NotificationSocket {
  // Use window object to store global instance
  if (typeof window !== 'undefined') {
    // Check if instance already exists on window
    if ((window as any).__globalNotificationSocket) {
      return (window as any).__globalNotificationSocket;
    }

    // Create new instance and store on window
    const instance = new NotificationSocket({
      baseUrl: process.env.NEXT_PUBLIC_SERVER_SOCKET_BASE_PATH || '',
      getToken: (): string | null => {
        const tokenKey = process.env.NEXT_PUBLIC_AUTH_TOKEN_SAVE_KEY || 'auth_token';
        const token = localStorage.getItem(tokenKey);
        return token && token !== '' ? token : null;
      },
    });

    (window as any).__globalNotificationSocket = instance;
    return instance;
  }

  // Fallback for server-side rendering (return new instance each time)
  return new NotificationSocket({
    baseUrl: process.env.NEXT_PUBLIC_SERVER_SOCKET_BASE_PATH || '',
    getToken: (): string | null => null, // No token access on server
  });
}

// Helper function to get the global instance (same as createNotificationSocket)
export function getGlobalNotificationSocket(): NotificationSocket {
  return createNotificationSocket();
}

// Helper function to reset the global instance (useful for testing or logout)
export function resetGlobalNotificationSocket(): void {
  if (typeof window !== 'undefined' && (window as any).__globalNotificationSocket) {
    (window as any).__globalNotificationSocket.destroy();
    delete (window as any).__globalNotificationSocket;
  }
}