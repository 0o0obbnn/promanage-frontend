
import { setActivePinia, createPinia } from 'pinia';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { useNotificationStore } from '../notification';
import * as notificationApi from '../../../api/modules/notification';
import { createWebSocketClient } from '../../../utils/websocket-client';

// Mock the API module
vi.mock('../../../api/modules/notification', () => ({
  getNotifications: vi.fn(),
  getUnreadCount: vi.fn(),
  markAsRead: vi.fn(),
  markAllAsRead: vi.fn(),
  deleteNotification: vi.fn(),
  notificationApi: {
    getNotifications: vi.fn(),
    getUnreadCount: vi.fn(),
    markAsRead: vi.fn(),
    markAllAsRead: vi.fn(),
    deleteNotification: vi.fn(),
  },
}));

// Mock the WebSocket client
const mockWsClient = {
  on: vi.fn(),
  connect: vi.fn(),
  disconnect: vi.fn(),
  isConnected: vi.fn(() => true),
};
vi.mock('../../../utils/websocket-client', () => ({
  createWebSocketClient: vi.fn(() => mockWsClient),
  WebSocketMessageType: {
    NOTIFICATION: 'notification',
    TASK_UPDATE: 'task_update',
    DOCUMENT_UPDATE: 'document_update',
    CHANGE_UPDATE: 'change_update',
    COMMENT: 'comment',
    MENTION: 'mention',
  },
}));

vi.mock('../../../services/notificationService', () => ({
  notification: {
    info: vi.fn(),
    warning: vi.fn(),
    success: vi.fn(),
    error: vi.fn()
  }
}));

// Mock browser APIs
const NotificationMock = vi.fn(() => ({
    onclick: vi.fn(),
    close: vi.fn(),
}));
const AudioMock = vi.fn(() => ({
    play: vi.fn(() => Promise.resolve()),
}));
vi.stubGlobal('Notification', NotificationMock);
vi.stubGlobal('Audio', AudioMock);

// Mock Ant Design message
vi.mock('ant-design-vue', () => ({
    message: {
        info: vi.fn(),
        warning: vi.fn(),
    }
}));

describe('Notification Store', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    vi.clearAllMocks();
    localStorage.clear();
    // Reset static properties on mocks
    vi.spyOn(window, 'Notification', 'get').mockReturnValue(Object.assign(NotificationMock, { permission: 'granted', requestPermission: vi.fn() }) as unknown as typeof Notification);
  });

  it('initializes with default values', () => {
    const store = useNotificationStore();
    expect(store.notifications).toEqual([]);
    expect(store.unreadCount).toBe(0);
    expect(store.isConnected).toBe(false);
    expect(store.audioEnabled).toBe(true); // Default
    expect(store.desktopNotificationEnabled).toBe(true); // Default based on granted permission
  });

  describe('WebSocket actions', () => {
    it('connects to WebSocket but isConnected remains false until onConnect fires', () => {
      const store = useNotificationStore();
      store.connectWebSocket('fake-token');
      expect(createWebSocketClient).toHaveBeenCalled();
      expect(mockWsClient.connect).toHaveBeenCalled();
      // Should be false before connection establishes
      expect(store.isConnected).toBe(false);

      // Simulate connection open
      const callArgs = vi.mocked(createWebSocketClient).mock.calls[0][0] as any;
      callArgs.onConnect?.();
      
      expect(store.isConnected).toBe(true);
    });

    it('disconnects from WebSocket and updates isConnected on disconnect', () => {
      const store = useNotificationStore();
      store.connectWebSocket('fake-token'); 
      const callArgs = vi.mocked(createWebSocketClient).mock.calls[0][0] as any;
      callArgs.onConnect?.(); // Simulate connect
      expect(store.isConnected).toBe(true);
      
      store.disconnectWebSocket();
      expect(mockWsClient.disconnect).toHaveBeenCalled();
      
      // Simulate connection close callback if applicable, 
      // but disconnectWebSocket might manually set it to false or we wait for onDisconnect.
      // Let's assume onDisconnect is fired, or disconnect manually sets it to false.
      callArgs.onDisconnect?.();
      expect(store.isConnected).toBe(false);
      expect(store.wsClient).toBeNull();
    });
  });

  describe('Notification handling', () => {
    it('adds a new notification and updates state', () => {
      const store = useNotificationStore();
      store.desktopNotificationEnabled = true; // Ensure desktop notifications are on
      store.audioEnabled = true; // Ensure audio is on

      const newNotification = { id: 1, title: 'New', isRead: false };
      store.addNotification(newNotification as any);

      expect(store.notifications).toEqual([newNotification]);
      expect(store.unreadCount).toBe(1);
      expect(NotificationMock).toHaveBeenCalledWith('New', expect.any(Object));
      expect(AudioMock).toHaveBeenCalled();
    });
  });

  describe('API actions', () => {
    const mockNotifs = { list: [{ id: 1, title: 'Test' }], total: 1, page: 1, pageSize: 20, totalPages: 1 };
    const mockCount = { total: 5 };

    it('fetches notifications', async () => {
      const store = useNotificationStore();
      vi.mocked(notificationApi.notificationApi.getNotifications).mockResolvedValue(mockNotifs as any);
      vi.mocked(notificationApi.notificationApi.getUnreadCount).mockResolvedValue(mockCount as any);
      await store.fetchNotifications();
      expect(notificationApi.notificationApi.getNotifications).toHaveBeenCalled();
      expect(store.notifications).toEqual(mockNotifs.list);
    });

    it('fetches unread count', async () => {
      const store = useNotificationStore();
      vi.mocked(notificationApi.notificationApi.getUnreadCount).mockResolvedValue(mockCount as any);
      await store.fetchUnreadCount();
      expect(notificationApi.notificationApi.getUnreadCount).toHaveBeenCalled();
      expect(store.unreadCount).toBe(5);
    });

    it('marks a notification as read', async () => {
      const store = useNotificationStore();
      store.notifications = [{ id: 1, title: 'Unread', isRead: false }] as any;
      store.unreadCount = 1;
      vi.mocked(notificationApi.notificationApi.markAsRead).mockResolvedValue(undefined);

      await store.markAsRead(1);

      expect(notificationApi.notificationApi.markAsRead).toHaveBeenCalledWith(1);
      expect(store.notifications[0].isRead).toBe(true);
      expect(store.unreadCount).toBe(0);
    });

    it('marks all notifications as read', async () => {
        const store = useNotificationStore();
        store.notifications = [{ id: 1, isRead: false }, { id: 2, isRead: false }] as any;
        store.unreadCount = 2;
        vi.mocked(notificationApi.notificationApi.markAllAsRead).mockResolvedValue(undefined);

        await store.markAllAsRead();

        expect(notificationApi.notificationApi.markAllAsRead).toHaveBeenCalled();
        expect(store.notifications.every((n: any) => n.isRead)).toBe(true);
        expect(store.unreadCount).toBe(0);
    });

    it('deletes a notification', async () => {
        const store = useNotificationStore();
        store.notifications = [{ id: 1, isRead: false }, { id: 2, isRead: true }] as any;
        store.unreadCount = 1;
        vi.mocked(notificationApi.notificationApi.deleteNotification).mockResolvedValue(undefined);

        await store.deleteNotification(1);

        expect(notificationApi.notificationApi.deleteNotification).toHaveBeenCalledWith(1);
        expect(store.notifications.length).toBe(1);
        expect(store.notifications[0].id).toBe(2);
        expect(store.unreadCount).toBe(0);
    });
  });

  describe('User preferences', () => {
    it('toggles audio and saves to localStorage', () => {
        const store = useNotificationStore();
        const initialValue = store.audioEnabled;
        store.toggleAudio();
        expect(store.audioEnabled).toBe(!initialValue);
        expect(localStorage.setItem).toHaveBeenCalledWith('notification-audio-enabled', String(!initialValue));
    });

    it('requests permission when enabling desktop notifications', async () => {
        vi.spyOn(window, 'Notification', 'get').mockReturnValue(Object.assign(NotificationMock, { permission: 'default', requestPermission: vi.fn() }) as unknown as typeof Notification);
        const store = useNotificationStore();
        store.desktopNotificationEnabled = false;

        vi.mocked(Notification).requestPermission = vi.fn().mockResolvedValue('granted');

        await store.toggleDesktopNotification();

        expect(Notification.requestPermission).toHaveBeenCalled();
        expect(store.desktopNotificationEnabled).toBe(true);
    });
  });
});
