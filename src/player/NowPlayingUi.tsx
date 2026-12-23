import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';

type NowPlayingUiValue = {
  visible: boolean;
  open: () => void;
  close: () => void;
};

const NowPlayingUiContext = createContext<NowPlayingUiValue | null>(null);

export function NowPlayingUiProvider({ children }: { children: ReactNode }) {
  const [visible, setVisible] = useState(false);
  const value = useMemo(
    () => ({
      visible,
      open: () => setVisible(true),
      close: () => setVisible(false),
    }),
    [visible],
  );
  return <NowPlayingUiContext.Provider value={value}>{children}</NowPlayingUiContext.Provider>;
}

export function useNowPlayingUi(): NowPlayingUiValue {
  const value = useContext(NowPlayingUiContext);
  if (!value) {
    throw new Error('useNowPlayingUi must be used within NowPlayingUiProvider');
  }
  return value;
}
