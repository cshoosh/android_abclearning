import React from 'react';
import { StyleSheet, Text as NativeText, TextProps as NativeTextProps } from 'react-native';
import { isRTL, localizeDigits, translateText, type AppLanguage } from '../localization';
import { useAppStore } from '../store/useAppStore';
import { renderVisualText } from './visualAssets';

type AppTextProps = NativeTextProps & { translate?: boolean };

function translateChildren(children: React.ReactNode, language: AppLanguage, fontSize: number): React.ReactNode {
  if (typeof children === 'string') return renderVisualText(translateText(children, language), fontSize);
  if (typeof children === 'number') return localizeDigits(String(children), language);
  if (Array.isArray(children)) {
    if (children.every(child => typeof child === 'string' || typeof child === 'number')) {
      return translateText(children.map(String).join(''), language);
    }
    return children.map((child, index) => <React.Fragment key={index}>{translateChildren(child, language, fontSize)}</React.Fragment>);
  }
  return children;
}

function localizeNumericChildren(children: React.ReactNode, language: AppLanguage, fontSize: number): React.ReactNode {
  if (typeof children === 'string' || typeof children === 'number') return renderVisualText(localizeDigits(String(children), language), fontSize);
  if (Array.isArray(children)) return children.map((child, index) => <React.Fragment key={index}>{localizeNumericChildren(child, language, fontSize)}</React.Fragment>);
  return children;
}

export function Text({ children, style, accessibilityLabel, translate = true, ...props }: AppTextProps) {
  const language = useAppStore(state => state.language);
  const rtl = isRTL(language);
  const translatedLabel = accessibilityLabel
    ? translate ? translateText(accessibilityLabel, language) : localizeDigits(accessibilityLabel, language)
    : accessibilityLabel;
  const fontSize = StyleSheet.flatten(style)?.fontSize ?? 16;

  return (
    <NativeText
      {...props}
      accessibilityLabel={translatedLabel}
      style={[{ writingDirection: rtl ? 'rtl' : 'ltr', textAlign: rtl ? 'right' : 'left' }, style]}
    >
      {translate ? translateChildren(children, language, fontSize) : localizeNumericChildren(children, language, fontSize)}
    </NativeText>
  );
}
