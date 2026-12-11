/** Ícones de traço fino (família Feather), na mesma linha visual do cliente desktop. */
import Feather from '@expo/vector-icons/Feather';
import React from 'react';
import type { ColorValue } from 'react-native';

export type IconName =
  | 'home' | 'user' | 'sliders' | 'search' | 'plus' | 'map-pin' | 'tag' | 'message-square'
  | 'check' | 'trash-2' | 'camera' | 'image' | 'log-out' | 'lock' | 'mail' | 'x' | 'server'
  | 'bell' | 'send' | 'arrow-left' | 'message-circle';

export function Icon({ name, size = 18, color }: { name: IconName; size?: number; color: ColorValue }) {
  return <Feather name={name} size={size} color={color as string} />;
}
