import { gameShareContent } from '../shareContent';
import StandaloneGame from '@/components/gameLibrary/StandaloneGame';

export const metadata = gameShareContent['/game/suirun'];

export default function GamePage() {
  return <StandaloneGame title={metadata.title} src="/games/suirun/play.html" />;
}
