import { gameShareContent } from '../shareContent';
import StandaloneGame from '@/components/gameLibrary/StandaloneGame';

export const metadata = gameShareContent['/game/oshi'];

export default function GamePage() {
  return <StandaloneGame title={metadata.title} src="/games/oshi/play.html" />;
}
