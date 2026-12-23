import { useRouter } from 'expo-router';

import { useLibrary } from '../library/LibraryContext';
import { ImportScreen } from '../screens/ImportScreen';

export default function ImportRoute() {
  const router = useRouter();
  const { completeOnboarding } = useLibrary();

  return (
    <ImportScreen
      variant="add"
      onSkip={() => router.back()}
      onContinue={() => {
        completeOnboarding();
        router.replace('/(tabs)');
      }}
    />
  );
}
