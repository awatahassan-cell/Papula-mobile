import React, { useState } from 'react';
import { View, StyleSheet, Platform, Alert } from 'react-native';
import { Mic, Star, RotateCcw, Check } from 'lucide-react-native';
import { TactileButton as TouchableOpacity } from '../../components/TactileButton';
import { Text } from '../../components/RTLText';
import { scoreReading, wordsOf, type ReadResult } from '../../services/readAloud';
import { soundService } from '../../services/soundService';

// The recogniser is a native module: Expo Go / old builds do not have it, so load it softly
// and show nothing when it is missing (the rest of the reader keeps working).
let speech: typeof import('expo-speech-recognition') | null = null;
try { speech = require('expo-speech-recognition'); } catch { speech = null; }

type Props = { text: string; resetKey: string; onResult?: (result: ReadResult) => void };

const Inner: React.FC<Props> = ({ text, resetKey, onResult }) => {
  const { ExpoSpeechRecognitionModule, useSpeechRecognitionEvent } = speech!;
  const [listening, setListening] = useState(false);
  const [result, setResult] = useState<ReadResult | null>(null);
  const [seenKey, setSeenKey] = useState(resetKey);
  if (seenKey !== resetKey) { setSeenKey(resetKey); setResult(null); setListening(false); }

  useSpeechRecognitionEvent('result', event => {
    if (!event.isFinal) return;
    const scored = scoreReading(text, event.results.map(r => r.transcript));
    setResult(scored); onResult?.(scored);
    if (scored.verdict !== 'again') void soundService.playPop();
  });
  useSpeechRecognitionEvent('end', () => setListening(false));
  useSpeechRecognitionEvent('error', event => {
    setListening(false);
    if (event.error === 'not-allowed') Alert.alert('', 'مایکرۆفۆن ڕێگەپێدراو نییە.');
    else if (event.error !== 'aborted') setResult({ words: wordsOf(text).map(word => ({ word, heard: false })), ratio: 0, verdict: 'again' });
  });

  const toggle = async () => {
    if (listening) { try { ExpoSpeechRecognitionModule.stop(); } catch {} return; }
    if (Platform.OS !== 'web') {
      const { granted } = await ExpoSpeechRecognitionModule.requestPermissionsAsync();
      if (!granted) { Alert.alert('', 'مایکرۆفۆن ڕێگەپێدراو نییە.'); return; }
    }
    setResult(null); setListening(true);
    // Sorani has no Android recogniser; Iraqi Arabic shares the sounds. The page words bias it.
    ExpoSpeechRecognitionModule.start({ lang: 'ar-IQ', interimResults: false, maxAlternatives: 5, contextualStrings: wordsOf(text), requiresOnDeviceRecognition: false });
  };

  const verdict = result?.verdict;
  return <View style={s.wrap}>
    <TouchableOpacity accessibilityRole="button" accessibilityLabel={listening ? 'وەستان' : 'من دەیخوێنمەوە'} onPress={toggle} style={[s.mic, listening && s.micOn]}>
      {verdict === 'great' ? <Star size={30} color="#fff" fill="#fff" /> : verdict === 'good' ? <Check size={30} color="#fff" /> : verdict === 'again' ? <RotateCcw size={28} color="#fff" /> : <Mic size={30} color="#fff" />}
    </TouchableOpacity>
    {result && <View style={s.words}>{result.words.map((w, i) => <Text key={i} style={[s.word, w.heard && s.heard]}>{w.word}</Text>)}</View>}
  </View>;
};

export const ReadAloudButton: React.FC<Props> = props => speech ? <Inner {...props} /> : null;

const s = StyleSheet.create({
  wrap: { alignItems: 'center', gap: 12, paddingVertical: 8 },
  mic: { width: 72, height: 72, borderRadius: 36, backgroundColor: '#7357e8', borderBottomWidth: 5, borderBottomColor: '#4a35b3', alignItems: 'center', justifyContent: 'center' },
  micOn: { backgroundColor: '#e8575f', borderBottomColor: '#b3353d' },
  words: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, justifyContent: 'center' },
  word: { fontSize: 18, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12, backgroundColor: '#eef0f3', color: '#657d79', overflow: 'hidden' },
  heard: { backgroundColor: '#dff5e8', color: '#176445' },
});
