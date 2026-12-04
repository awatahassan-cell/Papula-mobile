import React from 'react';
import { Linking, StyleSheet, View } from 'react-native';
import { ExternalLink, Star } from 'lucide-react-native';
import { Text } from '../../components/RTLText';
import { TactileButton } from '../../components/TactileButton';
import { CHIMANOVA_APPS, CHIMANOVA_CREDIT_KU, PAPULA_PACKAGE, openUrlFor, publisherUrl, ratingUrl } from '../../data/chimanovaApps';
import { useAppearance } from '../../theme/useAppearance';

const open = (url: string) => { void Linking.openURL(url).catch(() => {}); };

/** Parent area: rate Papula on Google Play, and the other apps by Chimanova (all links go to Google Play). */
export function ChimanovaApps() {
  const { colors: c } = useAppearance();
  return <View style={[s.sheet, { backgroundColor: c.paper, borderColor: c.edge }]}>
    <TactileButton accessibilityRole="link" accessibilityLabel="ڕەیتینگ بدە بە پەپوولە لە Google Play" onPress={() => open(ratingUrl(PAPULA_PACKAGE))}
      style={[s.rate, { backgroundColor: '#fff6d6', borderColor: '#f5c542' }]}>
      <Star size={26} color="#f5a300" fill="#f5a300" />
      <View style={s.copy}>
        <Text style={[s.name, { color: '#4a3500' }]}>ڕەیتینگ بدە بە پەپوولە</Text>
        <Text style={[s.hint, { color: '#6b5200' }]}>ڕەیتینگی تۆ لە Google Play یارمەتیمان دەدات</Text>
      </View>
      <ExternalLink size={22} color="#8a6700" />
    </TactileButton>
    <Text accessibilityRole="header" style={[s.title, { color: c.ink }]}>ئەپەکانی تری چیمانۆڤا</Text>
    <Text style={[s.hint, { color: c.muted }]}>{CHIMANOVA_CREDIT_KU}</Text>
    {CHIMANOVA_APPS.map(app => <TactileButton key={app.id} accessibilityRole="link" accessibilityLabel={`${app.nameKu}، بیکەرەوە لە Google Play`}
      onPress={() => open(openUrlFor(app))} style={[s.row, { borderColor: c.edge, backgroundColor: c.background }]}>
      <View style={s.copy}>
        <Text style={[s.name, { color: c.ink }]}>{app.nameKu}</Text>
        <Text style={[s.hint, { color: c.muted }]}>{app.taglineKu}</Text>
      </View>
      <ExternalLink size={22} color={c.mint} />
    </TactileButton>)}
    <TactileButton accessibilityRole="link" accessibilityLabel="هەموو ئەپەکانی چیمانۆڤا لە Google Play" onPress={() => open(publisherUrl())} style={[s.all, { borderColor: c.mint }]}>
      <Text style={[s.allText, { color: c.mint }]}>هەموو ئەپەکانی چیمانۆڤا لە Google Play</Text>
    </TactileButton>
  </View>;
}
const s = StyleSheet.create({
  sheet: { borderRadius: 24, borderWidth: 1, padding: 16, gap: 10 },
  title: { fontSize: 19, lineHeight: 32, fontWeight: '700', marginTop: 6 },
  hint: { fontSize: 14, lineHeight: 24 },
  rate: { flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: 2, borderRadius: 18, padding: 14, minHeight: 72 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: 1, borderRadius: 18, padding: 14, minHeight: 64 },
  copy: { flex: 1, gap: 2 },
  name: { fontSize: 18, lineHeight: 30, fontWeight: '700' },
  all: { borderWidth: 2, borderRadius: 18, minHeight: 52, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 12 },
  allText: { fontSize: 16, fontWeight: '700', textAlign: 'center' },
});
