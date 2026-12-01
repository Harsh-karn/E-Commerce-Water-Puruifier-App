import { addDoc, collection, doc, updateDoc } from 'firebase/firestore';
import { db, isFirebaseConfigured } from './firebase';
import { DealerStatus, Order, OrderStatus, ServiceBooking, ServiceStatus } from '@/types/models';

async function sendAlertRecord(params: {
  userId: string;
  email: string;
  name: string;
  phone: string;
  title: string;
  body: string;
  type: 'order' | 'dealer' | 'service';
  relatedId: string;
}) {
  if (isFirebaseConfigured && db && !params.userId.startsWith('demo-')) {
    await addDoc(collection(db, 'notifications'), {
      userId: params.userId,
      title: params.title,
      body: params.body,
      type: params.type,
      relatedId: params.relatedId,
      read: false,
      createdAt: new Date().toISOString(),
    }).catch(() => {});
  }

  // Trigger EmailJS + TextBee via Next.js API route (best effort)
  await fetch('/api/notify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  }).catch(() => {});
}

export async function updateOrderStatus(order: Order, nextStatus: OrderStatus) {
  if (!isFirebaseConfigured || !db) return;
  const now = new Date().toISOString();
  await updateDoc(doc(db, 'orders', order.id), {
    orderStatus: nextStatus,
    updatedAt: now,
  });

  await sendAlertRecord({
    userId: order.userId,
    email: order.userEmail,
    name: order.userName,
    phone: order.userPhone,
    title: `Order ${order.orderNumber} → ${nextStatus.toUpperCase()}`,
    body: `Your Califnco order status has been updated to "${nextStatus}".`,
    type: 'order',
    relatedId: order.id,
  });
}

export async function updateDealerStatus(params: {
  uid: string;
  name: string;
  email: string;
  phone: string;
  nextStatus: DealerStatus;
}) {
  if (!isFirebaseConfigured || !db) return;
  await updateDoc(doc(db, 'users', params.uid), {
    dealerStatus: params.nextStatus,
    updatedAt: new Date().toISOString(),
  });

  await sendAlertRecord({
    userId: params.uid,
    email: params.email,
    name: params.name,
    phone: params.phone,
    title:
      params.nextStatus === 'approved'
        ? 'Dealer Wholesale Access Approved'
        : 'Dealer Application Update',
    body:
      params.nextStatus === 'approved'
        ? 'Your Califnco Dealer account is approved! Wholesale prices & MOQ bulk ordering are now unlocked.'
        : 'Your dealer application status was updated to rejected.',
    type: 'dealer',
    relatedId: params.uid,
  });
}

export async function updateServiceBooking(
  booking: ServiceBooking,
  nextStatus: ServiceStatus,
  technicianName?: string,
  technicianNote?: string
) {
  if (!isFirebaseConfigured || !db) return;
  await updateDoc(doc(db, 'serviceBookings', booking.id), {
    status: nextStatus,
    ...(technicianName !== undefined ? { technicianName } : {}),
    ...(technicianNote !== undefined ? { technicianNote } : {}),
    updatedAt: new Date().toISOString(),
  });

  await sendAlertRecord({
    userId: booking.userId,
    email: booking.email,
    name: booking.customerName,
    phone: booking.phone,
    title: `Service ${booking.bookingNumber} → ${nextStatus.toUpperCase()}`,
    body: technicianName
      ? `Technician ${technicianName} assigned (${nextStatus}).`
      : `Your RO service booking status is now ${nextStatus}.`,
    type: 'service',
    relatedId: booking.id,
  });
}
