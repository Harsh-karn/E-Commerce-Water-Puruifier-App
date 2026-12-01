import React from 'react';
import { Modal, View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { WebView } from 'react-native-webview';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../store/ThemeContext';
import { AppButton } from './ui/AppButton';
import { GlassCard } from './ui/GlassCard';
import { Badge } from './ui/Badge';

interface RazorpayCheckoutModalProps {
  visible: boolean;
  amountInr: number;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  description: string;
  onSuccess: (paymentId: string) => void;
  onClose: () => void;
}

const RAZORPAY_KEY = process.env.EXPO_PUBLIC_RAZORPAY_KEY_ID || '';

export function RazorpayCheckoutModal({
  visible,
  amountInr,
  customerName,
  customerEmail,
  customerPhone,
  description,
  onSuccess,
  onClose,
}: RazorpayCheckoutModalProps) {
  const { colors } = useTheme();
  const hasRealTestKey =
    Boolean(RAZORPAY_KEY) &&
    RAZORPAY_KEY.startsWith('rzp_test_') &&
    !RAZORPAY_KEY.includes('xxxx');

  const amountPaise = Math.max(100, Math.round(amountInr * 100));

  const checkoutHtml = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <script src="https://checkout.razorpay.com/v1/checkout.js"></script>
      <style>
        body {
          background: #07090E;
          color: #F8FAFC;
          font-family: -apple-system, BlinkMacSystemFont, sans-serif;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          height: 100vh;
          margin: 0;
        }
        button {
          background: #06B6D4;
          color: #041016;
          border: none;
          padding: 14px 24px;
          border-radius: 12px;
          font-weight: 700;
          font-size: 16px;
        }
      </style>
    </head>
    <body>
      <p>Launching Razorpay Test Checkout...</p>
      <button onclick="openRzp()">Pay ₹${amountInr.toLocaleString('en-IN')}</button>
      <script>
        function openRzp() {
          var options = {
            key: "${RAZORPAY_KEY}",
            amount: ${amountPaise},
            currency: "INR",
            name: "Califnco Aqua",
            description: ${JSON.stringify(description)},
            prefill: {
              name: ${JSON.stringify(customerName)},
              email: ${JSON.stringify(customerEmail)},
              contact: ${JSON.stringify(customerPhone)}
            },
            theme: { color: "#06B6D4" },
            handler: function (response) {
              window.ReactNativeWebView.postMessage(JSON.stringify({
                status: "success",
                paymentId: response.razorpay_payment_id
              }));
            },
            modal: {
              ondismiss: function () {
                window.ReactNativeWebView.postMessage(JSON.stringify({ status: "dismissed" }));
              }
            }
          };
          var rzp1 = new Razorpay(options);
          rzp1.on("payment.failed", function (resp) {
            window.ReactNativeWebView.postMessage(JSON.stringify({
              status: "failed",
              error: resp.error && resp.error.description
            }));
          });
          rzp1.open();
        }
        window.onload = function() { setTimeout(openRzp, 400); };
      </script>
    </body>
    </html>
  `;

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={[styles.header, { borderBottomColor: colors.border }]}>
          <Text style={[styles.headerTitle, { color: colors.text }]}>
            Razorpay Test Mode
          </Text>
          <TouchableOpacity onPress={onClose}>
            <Ionicons name="close" size={24} color={colors.text} />
          </TouchableOpacity>
        </View>

        {hasRealTestKey ? (
          <WebView
            source={{ html: checkoutHtml }}
            style={{ flex: 1 }}
            onMessage={(event) => {
              try {
                const payload = JSON.parse(event.nativeEvent.data);
                if (payload.status === 'success' && payload.paymentId) {
                  onSuccess(payload.paymentId);
                } else if (payload.status === 'dismissed') {
                  onClose();
                }
              } catch {
                // Ignore
              }
            }}
          />
        ) : (
          <View style={styles.sandboxWrap}>
            <GlassCard style={{ gap: 14, padding: 20 }}>
              <Badge label="Razorpay Test Simulator" tone="primary" />
              <Text style={[styles.simTitle, { color: colors.text }]}>
                Pay ₹{amountInr.toLocaleString('en-IN')}
              </Text>
              <Text style={[styles.simSub, { color: colors.textSecondary }]}>
                Set EXPO_PUBLIC_RAZORPAY_KEY_ID=rzp_test_... in mobile/.env to launch
                the live Razorpay WebView Gateway, or complete an instant test payment
                below:
              </Text>
              <AppButton
                title="Authorize Test Payment (Success)"
                onPress={() => onSuccess(`pay_test_${Date.now()}`)}
                icon={<Ionicons name="shield-checkmark" size={18} color={colors.primaryText} />}
              />
              <AppButton title="Cancel" variant="outline" onPress={onClose} />
            </GlassCard>
          </View>
        )}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 46 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  headerTitle: { fontSize: 17, fontWeight: '800' },
  sandboxWrap: { flex: 1, justifyContent: 'center', padding: 20 },
  simTitle: { fontSize: 28, fontWeight: '800' },
  simSub: { fontSize: 13, lineHeight: 20 },
});
