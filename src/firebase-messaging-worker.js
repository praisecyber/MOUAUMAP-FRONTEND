import { initializeApp } from 'firebase/app';
import { getMessaging, onBackgroundMessage } from 'firebase/messaging/sw';

const encodedConfig = new URL(self.location.href).searchParams.get('firebaseConfig');

if (encodedConfig) {
  const config = JSON.parse(atob(encodedConfig));
  const messaging = getMessaging(initializeApp(config));

  onBackgroundMessage(messaging, payload => {
    const title = payload.notification?.title || 'MOUAU Campus Map';
    const options = {
      body: payload.notification?.body || '',
      icon: 'app-assets/app-icon-192.png',
      data: payload.data || {}
    };
    self.registration.showNotification(title, options);
  });
}
