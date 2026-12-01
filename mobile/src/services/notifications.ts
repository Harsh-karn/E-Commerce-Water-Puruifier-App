import { Platform } from 'react-native';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import {
  addDoc,
  collection,
  doc,
  onSnapshot,
  orderBy,
  query,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from './firebase';
import { AppNotification } from '../types/models';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export async function registerForPushNotificationsAsync(
  userId?: string
): Promise<string | null> {
  if (Platform.OS === 'web') return null;

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('califnco-orders', {
      name: 'Califnco Orders & Service Alerts',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#06B6D4',
    });
  }

  if (!Device.isDevice) {
    return null;
  }

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;
  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }
  if (finalStatus !== 'granted') {
    return null;
  }

  try {
    const tokenResp = await Notifications.getDevicePushTokenAsync();
    const token = String(tokenResp.data || '');
    if (token && userId && isFirebaseConfigured && db && !userId.startsWith('demo-')) {
      await updateDoc(doc(db, 'users', userId), { fcmToken: token });
    }
    return token;
  } catch {
    return null;
  }
}

export async function triggerLocalPushAlert(title: string, body: string) {
  if (Platform.OS === 'web') return;
  try {
    await Notifications.scheduleNotificationAsync({
      content: { title, body, sound: true },
      trigger: null,
    });
  } catch {
    // Ignore in unsupported environments
  }
}

export async function sendEmailViaEmailJS(params: {
  toEmail: string;
  toName: string;
  subject: string;
  message: string;
}): Promise<boolean> {
  const serviceId = process.env.EXPO_PUBLIC_EMAILJS_SERVICE_ID || '';
  const templateId = process.env.EXPO_PUBLIC_EMAILJS_TEMPLATE_ID || '';
  const publicKey = process.env.EXPO_PUBLIC_EMAILJS_PUBLIC_KEY || '';
  if (!serviceId || !templateId || !publicKey) return false;

  try {
    const res = await fetch('https://api.emailjs.com/api/v1/email/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        service_id: serviceId,
        template_id: templateId,
        user_id: publicKey,
        template_params: {
          to_email: params.toEmail,
          to_name: params.toName,
          subject: params.subject,
          message: params.message,
        },
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function sendSmsViaTextBee(params: {
  phone: string;
  message: string;
}): Promise<boolean> {
  const apiKey = process.env.EXPO_PUBLIC_TEXTBEE_API_KEY || '';
  const deviceId = process.env.EXPO_PUBLIC_TEXTBEE_DEVICE_ID || '';
  if (!apiKey || !deviceId || !params.phone) return false;

  try {
    const res = await fetch(
      `https://api.textbee.dev/api/v1/gateway/devices/${deviceId}/sendSMS`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': apiKey,
        },
        body: JSON.stringify({
          recipients: [params.phone],
          message: params.message,
        }),
      }
    );
    return res.ok;
  } catch {
    return false;
  }
}

export async function dispatchCustomerNotifications(params: {
  userId: string;
  email: string;
  name: string;
  phone: string;
  title: string;
  body: string;
  type: AppNotification['type'];
  relatedId?: string;
}) {
  await triggerLocalPushAlert(params.title, params.body);

  if (isFirebaseConfigured && db && !params.userId.startsWith('demo-')) {
    await addDoc(collection(db, 'notifications'), {
      userId: params.userId,
      title: params.title,
      body: params.body,
      type: params.type,
      relatedId: params.relatedId || '',
      read: false,
      createdAt: new Date().toISOString(),
    }).catch(() => {});
  }

  await Promise.allSettled([
    sendEmailViaEmailJS({
      toEmail: params.email,
      toName: params.name,
      subject: params.title,
      message: params.body,
    }),
    sendSmsViaTextBee({
      phone: params.phone,
      message: `${params.title}: ${params.body}`,
    }),
  ]);
}

export function subscribeUserNotifications(
  userId: string,
  onUpdate: (items: AppNotification[]) => void
): () => void {
  if (!isFirebaseConfigured || !db || userId.startsWith('demo-')) {
    onUpdate([]);
    return () => {};
  }

  const q = query(
    collection(db, 'notifications'),
    where('userId', '==', userId),
    orderBy('createdAt', 'desc')
  );
  return onSnapshot(q, (snap) => {
    onUpdate(
      snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<AppNotification, 'id'>),
      }))
    );
  });
}

export async function markNotificationRead(id: string) {
  if (!isFirebaseConfigured || !db) return;
  await updateDoc(doc(db, 'notifications', id), { read: true }).catch(() => {});
}
