import type { ComponentProps, ReactNode } from 'react';
import {
  Pressable as RNPressable,
  ScrollView as RNScrollView,
  Text as RNText,
  TextInput as RNTextInput,
  View as RNView
} from 'react-native';
import { SafeAreaView as RNSafeAreaView } from 'react-native-safe-area-context';
import { useCssElement } from 'react-native-css';

type ViewProps = ComponentProps<typeof RNView> & { className?: string };
type TextProps = ComponentProps<typeof RNText> & { className?: string };
type PressableProps = ComponentProps<typeof RNPressable> & { className?: string };
type TextInputProps = ComponentProps<typeof RNTextInput> & { className?: string };
type ScrollViewProps = ComponentProps<typeof RNScrollView> & { className?: string; contentContainerClassName?: string };
type SafeAreaViewProps = ComponentProps<typeof RNSafeAreaView> & { className?: string };

export function View(props: ViewProps): ReactNode {
  return useCssElement(RNView, props, { className: 'style' });
}

export function Text(props: TextProps): ReactNode {
  return useCssElement(RNText, props, { className: 'style' });
}

export function Pressable(props: PressableProps): ReactNode {
  return useCssElement(RNPressable as never, props as never, { className: 'style' } as never) as ReactNode;
}

export function TextInput(props: TextInputProps): ReactNode {
  return useCssElement(RNTextInput, props, { className: 'style' });
}

export function ScrollView(props: ScrollViewProps): ReactNode {
  return useCssElement(RNScrollView as never, props as never, { className: 'style', contentContainerClassName: 'contentContainerStyle' } as never) as ReactNode;
}

export function SafeAreaView(props: SafeAreaViewProps): ReactNode {
  return useCssElement(RNSafeAreaView, props, { className: 'style' });
}
