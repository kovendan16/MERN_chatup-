import { createSlice } from '@reduxjs/toolkit';

// Get theme from localStorage or system preference
const getInitialTheme = () => {
  if (typeof window !== 'undefined') {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme) {
      return savedTheme;
    }
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  return 'light';
};

const uiSlice = createSlice({
  name: 'ui',
  initialState: {
    theme: getInitialTheme(),
    sidebarOpen: true,
    mobileSidebarOpen: false,
    activeTab: 'chats', // 'chats' | 'groups' | 'calls' | 'contacts' | 'settings'
    showMobileNav: false,
    isMobile: false,
    notifications: [],
    soundEnabled: true,
    desktopNotifications: false,
    language: 'en',
  },
  reducers: {
    toggleTheme: (state) => {
      state.theme = state.theme === 'light' ? 'dark' : 'light';
      localStorage.setItem('theme', state.theme);
      
      // Apply theme to document
      if (state.theme === 'dark') {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    },
    setTheme: (state, action) => {
      state.theme = action.payload;
      localStorage.setItem('theme', state.theme);
      
      if (state.theme === 'dark') {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    },
    toggleSidebar: (state) => {
      state.sidebarOpen = !state.sidebarOpen;
    },
    setSidebarOpen: (state, action) => {
      state.sidebarOpen = action.payload;
    },
    toggleMobileSidebar: (state) => {
      state.mobileSidebarOpen = !state.mobileSidebarOpen;
    },
    setMobileSidebarOpen: (state, action) => {
      state.mobileSidebarOpen = action.payload;
    },
    setActiveTab: (state, action) => {
      state.activeTab = action.payload;
    },
    toggleMobileNav: (state) => {
      state.showMobileNav = !state.showMobileNav;
    },
    setIsMobile: (state, action) => {
      state.isMobile = action.payload;
      if (action.payload) {
        state.sidebarOpen = false;
      }
    },
    addNotification: (state, action) => {
      state.notifications.push({
        id: Date.now(),
        ...action.payload,
        read: false,
        timestamp: new Date().toISOString(),
      });
      // Keep only last 50 notifications
      if (state.notifications.length > 50) {
        state.notifications = state.notifications.slice(-50);
      }
    },
    markNotificationRead: (state, action) => {
      const notification = state.notifications.find(n => n.id === action.payload);
      if (notification) {
        notification.read = true;
      }
    },
    markAllNotificationsRead: (state) => {
      state.notifications.forEach(n => n.read = true);
    },
    removeNotification: (state, action) => {
      state.notifications = state.notifications.filter(n => n.id !== action.payload);
    },
    clearNotifications: (state) => {
      state.notifications = [];
    },
    toggleSound: (state) => {
      state.soundEnabled = !state.soundEnabled;
      localStorage.setItem('soundEnabled', state.soundEnabled);
    },
    toggleDesktopNotifications: (state) => {
      state.desktopNotifications = !state.desktopNotifications;
      localStorage.setItem('desktopNotifications', state.desktopNotifications);
    },
    setLanguage: (state, action) => {
      state.language = action.payload;
      localStorage.setItem('language', action.payload);
    },
    initializeSettings: (state) => {
      // Load settings from localStorage
      const soundEnabled = localStorage.getItem('soundEnabled');
      const desktopNotifications = localStorage.getItem('desktopNotifications');
      const language = localStorage.getItem('language');
      
      if (soundEnabled !== null) {
        state.soundEnabled = soundEnabled === 'true';
      }
      if (desktopNotifications !== null) {
        state.desktopNotifications = desktopNotifications === 'true';
      }
      if (language) {
        state.language = language;
      }
      
      // Apply theme
      if (state.theme === 'dark') {
        document.documentElement.classList.add('dark');
      }
    },
  },
});

export const {
  toggleTheme,
  setTheme,
  toggleSidebar,
  setSidebarOpen,
  toggleMobileSidebar,
  setMobileSidebarOpen,
  setActiveTab,
  toggleMobileNav,
  setIsMobile,
  addNotification,
  markNotificationRead,
  markAllNotificationsRead,
  removeNotification,
  clearNotifications,
  toggleSound,
  toggleDesktopNotifications,
  setLanguage,
  initializeSettings,
} = uiSlice.actions;

export default uiSlice.reducer;
