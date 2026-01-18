import React, { useEffect, useState } from 'react';
import AppNavigator from './src/navigation/AppNavigator';
import { initDB } from './src/models/database/initDB';
import { NavigationContainer } from '@react-navigation/native';
import { linking } from './src/navigation/LinkingConfig';

export default function App() {
  const [dbReady, setDbReady] = useState(false);

  useEffect(() => {
    initDB(() => setDbReady(true));
  }, []);

  if (!dbReady) return null; // or splash

   return (
    <NavigationContainer linking={linking}>
      <AppNavigator />
    </NavigationContainer>
  );
}

