import React from 'react';
import { Redirect } from 'expo-router';

export default function PickingTab() {
  return <Redirect href="/(tabs)/dashboard" />;
}
