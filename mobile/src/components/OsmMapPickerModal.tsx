import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { WebView } from 'react-native-webview';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../store/ThemeContext';
import { GeoSuggestion, reverseGeocode, searchAddress } from '../services/geoapify';
import { AppButton } from './ui/AppButton';
import { RADIUS } from '../theme/tokens';

interface OsmMapPickerModalProps {
  visible: boolean;
  initialLat?: number;
  initialLng?: number;
  onSelect: (location: GeoSuggestion) => void;
  onClose: () => void;
}

export function OsmMapPickerModal({
  visible,
  initialLat = 19.076,
  initialLng = 72.8777,
  onSelect,
  onClose,
}: OsmMapPickerModalProps) {
  const { colors } = useTheme();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<GeoSuggestion[]>([]);
  const [searching, setSearching] = useState(false);
  const [pin, setPin] = useState<GeoSuggestion>({
    id: 'init',
    formatted: 'Mumbai, Maharashtra, India (Tap map or search to adjust)',
    city: 'Mumbai',
    state: 'Maharashtra',
    pincode: '400001',
    lat: initialLat,
    lng: initialLng,
  });

  const handleSearch = async (text: string) => {
    setQuery(text);
    if (text.trim().length < 3) {
      setResults([]);
      return;
    }
    setSearching(true);
    const list = await searchAddress(text);
    setResults(list);
    setSearching(false);
  };

  const leafletHtml = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
      <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
      <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
      <style>
        html, body, #map { margin: 0; padding: 0; height: 100%; width: 100%; }
      </style>
    </head>
    <body>
      <div id="map"></div>
      <script>
        var map = L.map('map').setView([${pin.lat}, ${pin.lng}], 14);
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '© OpenStreetMap'
        }).addTo(map);
        var marker = L.marker([${pin.lat}, ${pin.lng}]).addTo(map);
        map.on('click', function(e) {
          marker.setLatLng(e.latlng);
          window.ReactNativeWebView.postMessage(JSON.stringify({
            lat: e.latlng.lat,
            lng: e.latlng.lng
          }));
        });
      </script>
    </body>
    </html>
  `;

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
            <Ionicons name="close" size={22} color={colors.text} />
          </TouchableOpacity>
          <Text style={[styles.title, { color: colors.text }]}>
            Pick Delivery Location (OSM / Geoapify)
          </Text>
        </View>

        <View
          style={[
            styles.searchBox,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Ionicons name="search-outline" size={18} color={colors.textMuted} />
          <TextInput
            placeholder="Search street, area, city or pincode..."
            placeholderTextColor={colors.textMuted}
            value={query}
            onChangeText={handleSearch}
            style={[styles.input, { color: colors.text }]}
          />
          {searching && <ActivityIndicator size="small" color={colors.primary} />}
        </View>

        {results.length > 0 && (
          <View
            style={[
              styles.dropdown,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <FlatList
              data={results}
              keyExtractor={(item) => item.id}
              keyboardShouldPersistTaps="handled"
              renderItem={({ item }) => (
                <TouchableOpacity
                  onPress={() => {
                    setPin(item);
                    setResults([]);
                    setQuery(item.formatted);
                  }}
                  style={[styles.resultRow, { borderBottomColor: colors.border }]}
                >
                  <Ionicons name="location-outline" size={16} color={colors.primary} />
                  <Text
                    numberOfLines={2}
                    style={{ color: colors.text, fontSize: 13, flex: 1 }}
                  >
                    {item.formatted}
                  </Text>
                </TouchableOpacity>
              )}
            />
          </View>
        )}

        <View style={styles.mapWrap}>
          <WebView
            source={{ html: leafletHtml }}
            style={{ flex: 1 }}
            onMessage={async (event) => {
              try {
                const coords = JSON.parse(event.nativeEvent.data);
                const resolved = await reverseGeocode(coords.lat, coords.lng);
                setPin(resolved);
              } catch {
                // Ignore invalid message
              }
            }}
          />
        </View>

        <View
          style={[
            styles.footer,
            { backgroundColor: colors.surface, borderTopColor: colors.border },
          ]}
        >
          <Text style={[styles.pinLabel, { color: colors.primary }]}>
            SELECTED PIN ({pin.lat.toFixed(4)}, {pin.lng.toFixed(4)})
          </Text>
          <Text numberOfLines={2} style={[styles.pinAddress, { color: colors.text }]}>
            {pin.formatted}
          </Text>
          <AppButton
            title="Confirm This Address"
            onPress={() => {
              onSelect(pin);
              onClose();
            }}
          />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 46 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  closeBtn: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 16, fontWeight: '800', flex: 1 },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginHorizontal: 16,
    paddingHorizontal: 12,
    height: 44,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    marginBottom: 10,
  },
  input: { flex: 1, fontSize: 14 },
  dropdown: {
    maxHeight: 180,
    marginHorizontal: 16,
    marginBottom: 8,
    borderRadius: RADIUS.md,
    borderWidth: 1,
  },
  resultRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    borderBottomWidth: 1,
  },
  mapWrap: { flex: 1, overflow: 'hidden' },
  footer: {
    padding: 16,
    paddingBottom: 26,
    borderTopWidth: 1,
    gap: 8,
  },
  pinLabel: { fontSize: 11, fontWeight: '800', letterSpacing: 0.4 },
  pinAddress: { fontSize: 13, lineHeight: 18, marginBottom: 4 },
});
