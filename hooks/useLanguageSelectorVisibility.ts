import { useEffect, useState } from 'react';
import { fetchLanguageSelectorVisibility } from '../services/firebase/languageSelectorConfig';

export function useLanguageSelectorVisibility(): boolean {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let mounted = true;
    void fetchLanguageSelectorVisibility().then(isVisible => {
      if (mounted) setVisible(isVisible);
    });

    return () => {
      mounted = false;
    };
  }, []);

  return visible;
}
