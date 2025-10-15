import React, { useEffect, useRef, useState } from 'react';
import { Text, StyleSheet } from 'react-native';

interface Props {
  message: string;
  type: 'error' | 'success';
}

export default function FeedbackMessage({ message, type }: Props) {
  const [visible, setVisible] = useState(true);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    const baseTime = 3000;
    const extraTime = message.length > 40 ? 2000 : message.length > 25 ? 1000 : 0;
    const timeout = baseTime + extraTime;

    timeoutRef.current = setTimeout(() => {
      setVisible(false);
      timeoutRef.current = null;
    }, timeout);

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [message]);

  if (!visible || !message) return null;

  return (
    <Text style={[styles.message, type === 'error' ? styles.error : styles.success]}>
      {message}
    </Text>
  );
}

const styles = StyleSheet.create({
  message: {
    textAlign: 'center',
    marginBottom: 10,
    fontSize: 14,
  },
  error: {
    color: 'red',
  },
  success: {
    color: 'green',
  },
});
