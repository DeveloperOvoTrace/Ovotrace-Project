import { ReactNode, useEffect, useState } from 'react';
import { Redirect } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getProfile } from '../services/auth';

interface Props {
  allowed: Array<'admin' | 'productor' | 'cliente'>;
  children: ReactNode;
}

export default function ProtectedRoute({ allowed, children }: Props) {
  const [status, setStatus] = useState<'loading' | 'allowed' | 'denied'>('loading');

  useEffect(() => {
    (async () => {
      const token = await AsyncStorage.getItem('token');
      if (!token) {
        setStatus('denied');
        return;
      }
      try {
        const profile = await getProfile();
        if (allowed.includes(profile.role)) {
          setStatus('allowed');
        } else {
          setStatus('denied');
        }
      } catch (e) {
        setStatus('denied');
      }
    })();
  }, [allowed]);

  if (status === 'loading') return null;
  if (status === 'denied') return <Redirect href="/auth/login" />;

  return <>{children}</>;
}