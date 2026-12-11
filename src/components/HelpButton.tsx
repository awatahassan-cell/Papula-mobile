import React, { createContext, useCallback, useContext, useId, useMemo, useState } from 'react';
import { StyleSheet } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { CircleHelp } from 'lucide-react-native';
import { TactileButton } from './TactileButton';
import { useAppearance } from '../theme/useAppearance';
import { accentFill } from '../theme/appearance';
import { soundService } from '../services/soundService';
import { useAppStore } from '../store/useAppStore';
import { exerciseHelp } from '../services/exerciseHelp';
import { introductionFor } from '../services/sectionIntroductions';
import { nextLetterWaits } from '../services/lessonPath';

interface Hint { owner: string; route: string; text: string; disabled: boolean; onPlay?: () => void; }
interface HelpContextValue { hint: Hint | null; register: (hint: Hint) => () => void; }
const HelpContext = createContext<HelpContextValue | null>(null);

export function HelpProvider({ children }: { children: React.ReactNode }) {
  const [hint, setHint] = useState<Hint | null>(null);
  const register = useCallback((next: Hint) => {
    setHint(next);
    // A departing screen must not clear the next screen's instructions.
    return () => setHint(current => current?.owner === next.owner ? null : current);
  }, []);
  const value = useMemo(() => ({ hint, register }), [hint, register]);
  return <HelpContext.Provider value={value}>{children}</HelpContext.Provider>;
}

/** Supplies the focused exercise's audio to the single, stationary app button. */
export function HelpHint({ text, disabled = false, onPlay }: { text: string; disabled?: boolean; onPlay?: () => void }) {
  const owner = useId();
  const { route } = useAppStore();
  const register = useContext(HelpContext)?.register;
  useFocusEffect(useCallback(() => register?.({ owner, route, text, disabled, onPlay }), [register, owner, route, text, disabled, onPlay]));
  return null;
}

/**
 * The one voice-help button of the app. It lives in the page header (never floating over content, so it can not hide a
 * button), always in the same place, and reads the focused exercise's instructions aloud.
 */
export function HelpPill({ fallbackText, disabled = false }: { fallbackText?: string; disabled?: boolean }) {
  const { colors, isNight } = useAppearance();
  const { route, currentProfile, isFirstHomeWelcome } = useAppStore();
  const registered = useContext(HelpContext)?.hint;
  const hint = registered?.route === route ? registered : null;
  const text = hint?.text || fallbackText || (route === 'story-reader' ? exerciseHelp.story : introductionFor(route, route === 'home' && nextLetterWaits(currentProfile), route === 'home' && !!isFirstHomeWelcome));
  const unavailable = disabled || !!hint?.disabled || (!text && !hint?.onPlay);
  return <TactileButton testID="voice-help-button" accessibilityRole="button" accessibilityLabel="ڕێنمایی دەنگی ببیستە"
    accessibilityState={{ disabled: unavailable }} disabled={unavailable}
    onPress={() => { if (unavailable) return; if (hint?.onPlay) hint.onPlay(); else if (text) void soundService.speakWord(text); }} style={[styles.button, { backgroundColor: accentFill(colors, isNight), borderBottomColor: colors.mintDark }, unavailable && styles.disabled]}>
    <CircleHelp size={24} color="#ffffff" strokeWidth={2.4} />
  </TactileButton>;
}

const styles = StyleSheet.create({
  button: { width: 44, height: 44, borderRadius: 16, alignItems: 'center', justifyContent: 'center', borderBottomWidth: 4 },
  disabled: { opacity: 0.45 },
});
