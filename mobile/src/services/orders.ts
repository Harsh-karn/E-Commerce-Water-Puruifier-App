import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  addDoc,
  collection,
  onSnapshot,
  orderBy,
  query,
  where,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from './firebase';
import { Order, ServiceBooking } from '../types/models';

const LOCAL_ORDERS_KEY = 'califnco_local_orders';
const LOCAL_BOOKINGS_KEY = 'califnco_local_bookings';

export async function createOrder(
  orderInput: Omit<Order, 'id'>
): Promise<Order> {
  if (isFirebaseConfigured && db && !orderInput.userId.startsWith('demo-')) {
    const docRef = await addDoc(collection(db, 'orders'), orderInput);
    return { id: docRef.id, ...orderInput };
  }

  const localOrder: Order = {
    id: `ord_${Date.now()}`,
    ...orderInput,
  };
  const existing = JSON.parse(
    (await AsyncStorage.getItem(LOCAL_ORDERS_KEY)) || '[]'
  ) as Order[];
  await AsyncStorage.setItem(
    LOCAL_ORDERS_KEY,
    JSON.stringify([localOrder, ...existing])
  );
  return localOrder;
}

export function subscribeUserOrders(
  userId: string,
  onUpdate: (orders: Order[]) => void
): () => void {
  if (isFirebaseConfigured && db && !userId.startsWith('demo-')) {
    const q = query(
      collection(db, 'orders'),
      where('userId', '==', userId),
      orderBy('createdAt', 'desc')
    );
    return onSnapshot(q, (snap) => {
      onUpdate(
        snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Order, 'id'>) }))
      );
    });
  }

  AsyncStorage.getItem(LOCAL_ORDERS_KEY).then((raw) => {
    const list = raw ? (JSON.parse(raw) as Order[]) : [];
    onUpdate(list.filter((o) => o.userId === userId));
  });
  return () => {};
}

export async function createServiceBooking(
  bookingInput: Omit<ServiceBooking, 'id'>
): Promise<ServiceBooking> {
  if (isFirebaseConfigured && db && !bookingInput.userId.startsWith('demo-')) {
    const docRef = await addDoc(collection(db, 'serviceBookings'), bookingInput);
    return { id: docRef.id, ...bookingInput };
  }

  const localBooking: ServiceBooking = {
    id: `srv_${Date.now()}`,
    ...bookingInput,
  };
  const existing = JSON.parse(
    (await AsyncStorage.getItem(LOCAL_BOOKINGS_KEY)) || '[]'
  ) as ServiceBooking[];
  await AsyncStorage.setItem(
    LOCAL_BOOKINGS_KEY,
    JSON.stringify([localBooking, ...existing])
  );
  return localBooking;
}

export function subscribeUserBookings(
  userId: string,
  onUpdate: (bookings: ServiceBooking[]) => void
): () => void {
  if (isFirebaseConfigured && db && !userId.startsWith('demo-')) {
    const q = query(
      collection(db, 'serviceBookings'),
      where('userId', '==', userId),
      orderBy('createdAt', 'desc')
    );
    return onSnapshot(q, (snap) => {
      onUpdate(
        snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<ServiceBooking, 'id'>),
        }))
      );
    });
  }

  AsyncStorage.getItem(LOCAL_BOOKINGS_KEY).then((raw) => {
    const list = raw ? (JSON.parse(raw) as ServiceBooking[]) : [];
    onUpdate(list.filter((b) => b.userId === userId));
  });
  return () => {};
}
