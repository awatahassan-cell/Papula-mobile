import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { BackButton } from '../../components/BackButton';
import { HelpHint } from '../../components/HelpButton';
import { Text } from '../../components/RTLText';
import { TactileButton as TouchableOpacity } from '../../components/TactileButton';
import { useThemeStyles } from '../../theme/useAppearance';
import { mockLetters } from '../../data/mockLetters';
import { exerciseHelp } from '../../services/exerciseHelp';
import { growChoices, growWords, grownWord } from '../../services/wordGrow';
import { soundService } from '../../services/soundService';
import { useAppStore } from '../../store/useAppStore';
import { learningStyles as baseLearningStyles } from './learningStyles';
import { useGameScroll } from './useGameScroll';

/** «Letter by letter»: add the letters of the word one by one; the word grows on the screen and is read when it is whole. */
export const WordGrow: React.FC<{ onExit: () => void }> = ({ onExit }) => {
  const s = useThemeStyles(baseLearningStyles);
  const { currentProfile, recordPracticeResult, finishLearningGame } = useAppStore();
  const [queue] = useState(() => growWords(currentProfile));
  const [round, setRound] = useState(0), [step, setStep] = useState(0), [wrong, setWrong] = useState<string | null>(null), [misses, setMisses] = useState(0), [finished, setFinished] = useState(false);
  const helped = useRef(false), locked = useRef(false), token = useRef(0);
  const word = queue[round];
  const whole = !!word && step === word.units.length;
  const choices = useMemo(() => word && !whole ? growChoices(currentProfile, word, step) : [], [word, step, whole]); // eslint-disable-line react-hooks/exhaustive-deps
  const scroll = useGameScroll(round * 20 + step, whole);

  // Each word starts with the task (first word only), then the word itself.
  useEffect(() => {
    if (!word || finished) return;
    const active = ++token.current;
    const sayWord = () => { if (active === token.current) void soundService.speakWord(word.word); };
    if (round === 0 && soundService.canSpeak(exerciseHelp.grow)) void soundService.speakWord(exerciseHelp.grow, { onEnd: sayWord, onError: sayWord }); else sayWord();
  }, [round, word, finished]);
  useEffect(() => () => { token.current++; void soundService.stopSpeaking(); }, []);

  const pick = (glyph: string) => {
    if (!word || locked.current || whole) return;
    if (glyph !== word.units[step]) {
      setWrong(glyph); setMisses(n => n + 1); helped.current = true;
      soundService.playEncouragingTryAgain();
      return;
    }
    setWrong(null); setMisses(0);
    const letter = mockLetters.find(item => item.glyph === glyph || (glyph === 'ه' && item.glyph === 'ھ'));
    void soundService.speakWord(glyph, { letterName: letter?.name });
    const next = step + 1;
    setStep(next);
    if (next === word.units.length) {
      locked.current = true;
      recordPracticeResult(word.letterIds, true, word.id, 'word', helped.current);
      soundService.playCorrect();
      const sayAll = () => { void soundService.speakWord(word.word); };
      setTimeout(sayAll, 900);
    }
  };
  const advance = () => {
    void soundService.stopSpeaking();
    if (round + 1 === queue.length) { finishLearningGame('word'); setFinished(true); return; }
    locked.current = false; helped.current = false; setRound(round + 1); setStep(0); setWrong(null); setMisses(0);
  };

  if (!word) return <View style={s.container}><Text style={s.text}>وشەکان ئامادە نین</Text><BackButton fullWidth onPress={onExit}>گەڕانەوە</BackButton></View>;
  if (finished) return <ScrollView contentContainerStyle={s.container}>
    <View style={[s.card, { backgroundColor: '#ecfdf5', borderColor: '#34d399', borderBottomColor: '#059669', paddingVertical: 24 }]}>
      <Text style={s.emoji}>🦋 🌟</Text><Text style={s.title}>ئافەرین! وشەکانت بنیاد نا</Text>
      <Text style={[s.glyph, { fontSize: 28 }]}>{queue.map(item => item.word).join(' ، ')}</Text>
    </View>
    <BackButton fullWidth onPress={onExit}>گەڕانەوە بۆ یارییەکان</BackButton>
  </ScrollView>;

  return <ScrollView ref={scroll} contentContainerStyle={s.container}><HelpHint text={exerciseHelp.grow} />
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#ffffff', borderRadius: 24, borderWidth: 3, borderBottomWidth: 6, borderColor: '#86efac', borderBottomColor: '#16a34a', paddingHorizontal: 14, paddingVertical: 10 }}>
      <Text style={[s.title, { flex: 1, textAlign: 'right', fontSize: 19 }]}>پیت بە پیت</Text>
      <View style={{ backgroundColor: '#dcfce7', borderRadius: 16, borderWidth: 2, borderColor: '#86efac', paddingHorizontal: 10, paddingVertical: 4 }}><Text style={[s.text, { color: '#14532d', fontFamily: 'IBMPlexSansArabic_700Bold' }]}>{round + 1} / {queue.length}</Text></View>
    </View>
    <View style={s.card}>
      <View style={{ backgroundColor: '#ffffff', borderRadius: 28, borderWidth: 4, borderColor: '#bbf7d0', padding: 14, minWidth: 116, alignItems: 'center' }}><Text style={[s.emoji, { fontSize: 68 }]}>{word.imageEmoji}</Text></View>
      <TouchableOpacity accessibilityRole="button" accessibilityLabel="وشەکە ببیستە" style={s.secondary} onPress={() => void soundService.speakWord(word.word)}><Text style={s.text}>🔊 وشەکە ببیستە</Text></TouchableOpacity>
      <View accessible accessibilityLiveRegion="polite" accessibilityLabel={grownWord(word, step) || 'هێشتا پیتێک دانەنراوە'}
        style={{ backgroundColor: '#ffffff', borderRadius: 22, borderWidth: 3, borderBottomWidth: 6, borderColor: whole ? '#34d399' : '#86efac', borderBottomColor: whole ? '#059669' : '#16a34a', paddingHorizontal: 22, paddingVertical: 8, minWidth: 220, alignItems: 'center', gap: 6 }}>
        <Text style={[s.glyph, { fontSize: Math.max(34, 56 - word.units.length * 3), minHeight: 72, writingDirection: 'rtl', color: whole ? '#065f46' : '#1e1b4b' }]}>{grownWord(word, step) || '…'}</Text>
        <View style={{ flexDirection: 'row', gap: 6 }}>{word.units.map((_, i) => <View key={i} style={{ width: 22, height: 8, borderRadius: 4, backgroundColor: i < step ? '#22c55e' : '#d1d5db' }} />)}</View>
      </View>
      {!whole && <Text style={s.text}>پیتی دواتر کامەیە؟</Text>}
      {!whole && <View style={s.row}>{choices.map(glyph => <TouchableOpacity key={glyph} accessibilityRole="button" accessibilityLabel={`پیتی ${glyph}`}
        style={[s.tile, { minWidth: 92, minHeight: 92 }, wrong === glyph && s.retry, misses >= 2 && glyph === word.units[step] && s.correct]} onPress={() => pick(glyph)}>
        <Text style={[s.glyph, { fontSize: 44 }]}>{glyph}</Text></TouchableOpacity>)}</View>}
      {whole && <Text style={[s.text, { fontFamily: 'IBMPlexSansArabic_700Bold', color: '#047857' }]}>{`ئافەرین! وشەی «${word.word}»ت بنیاد نا`}</Text>}
    </View>
    {whole && <TouchableOpacity accessibilityRole="button" style={[s.button, { backgroundColor: '#34d399', borderColor: '#a7f3d0', borderBottomColor: '#047857' }]} onPress={advance}><Text style={[s.buttonText, { color: '#064e3b' }]}>{round + 1 === queue.length ? 'تەواو بکە' : 'وشەی دواتر'}</Text></TouchableOpacity>}
    <BackButton fullWidth onPress={onExit}>گەڕانەوە</BackButton>
  </ScrollView>;
};
