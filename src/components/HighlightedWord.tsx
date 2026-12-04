import React from 'react';
import { Platform, TextProps } from 'react-native';
import { Text, InlineText } from './RTLText';
import { androidLetterHighlightRuns, LETTER_HIGHLIGHT_COLOR, LETTER_HIGHLIGHT_NIGHT_COLOR } from '../services/letterHighlight';
import { useAppearance } from '../theme/useAppearance';

/** Keep a word in one text layout; only the target's foreground color changes. */
export function HighlightedWord({ word, glyph, ...props }: Omit<TextProps, 'children'> & { word: string; glyph: string }) {
  const { isNight } = useAppearance();
  const targetStyle = { color: isNight ? LETTER_HIGHLIGHT_NIGHT_COLOR : LETTER_HIGHLIGHT_COLOR };
  return <Text {...props} accessibilityLabel={word}>
    {androidLetterHighlightRuns(word, glyph).map((run, index) => {
      const text = Platform.OS === 'android' ? run.displayText : run.text;
      return run.target ? <InlineText key={index} style={targetStyle}>{text}</InlineText> : text;
    })}
  </Text>;
}
