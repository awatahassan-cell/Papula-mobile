import React from 'react';
import { Linking, StyleSheet, View } from 'react-native';
import { Star, ExternalLink } from 'lucide-react-native';
import { Text } from '../../components/RTLText';
import { TactileButton } from '../../components/TactileButton';
import { listedChimanovaApps, playStoreUrl } from '../../data/chimanovaApps';
import { useAppearance } from '../../theme/useAppearance';

const kurdish = (value: number) => value.toFixed(1).replace(/[0-9]/g, digit => '٠١٢٣٤٥٦٧٨٩'[Number(digit)]).replace('.', '٫');

/** «More apps by Chimanova»: each opens its Google Play page. Hidden until at least one app is listed. */
export function ChimanovaApps() {
  const { colors: c } = useAppearance();
  const apps = listedChimanovaApps();
  if (!apps.length) return null;
  return <View style={[s.sheet, { backgroundColor: c.paper, borderColor: c.edge }]}>
    <Text accessibilityRole="header" style={[s.title, { color: c.ink }]}>ئەپەکانی تری چیمانۆڤا</Text>
    <Text style={[s.hint, { color: c.muted }]}>ئەپی جوانی تر بۆ منداڵەکەتان لە Google Play</Text>
    {apps.map(app => <TactileButton key={app.id} accessibilityRole="link" accessibilityLabel={`${app.nameKu}، بیکەرەوە لە Google Play`}
      onPress={() => { void Linking.openURL(playStoreUrl(app.packageName)).catch(() => {}); }} style={[s.row, { borderColor: c.edge, backgroundColor: c.background }]}>
      <View style={s.copy}>
        <Text style={[s.name, { color: c.ink }]}>{app.nameKu}</Text>
        <Text style={[s.hint, { color: c.muted }]}>{app.taglineKu}</Text>
        {app.rating !== undefined && <View style={s.rating} accessible accessibilityLabel={`ڕەیتینگ ${kurdish(app.rating)} لە ٥${app.ratingCountKu ? `، ${app.ratingCountKu} ڕەیتینگ` : ''}`}>
          <Star size={18} color="#f5a300" fill="#f5a300" /><Text style={[s.ratingText, { color: c.ink }]}>{kurdish(app.rating)}</Text>
          {!!app.ratingCountKu && <Text style={[s.hint, { color: c.muted }]}>({app.ratingCountKu})</Text>}
          <Text style={[s.hint, { color: c.muted }]}>· Google Play</Text>
        </View>}
      </View>
      <ExternalLink size={22} color={c.mint} />
    </TactileButton>)}
  </View>;
}
const s = StyleSheet.create({
  sheet: { borderRadius: 24, borderWidth: 1, padding: 16, gap: 10 },
  title: { fontSize: 19, lineHeight: 32, fontWeight: '700' },
  hint: { fontSize: 14, lineHeight: 24 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: 1, borderRadius: 18, padding: 14, minHeight: 72 },
  copy: { flex: 1, gap: 2 },
  name: { fontSize: 18, lineHeight: 30, fontWeight: '700' },
  rating: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2 },
  ratingText: { fontSize: 16, fontWeight: '700' },
});
