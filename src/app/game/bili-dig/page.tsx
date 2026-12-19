import { gameShareContent } from '../shareContent';
import StandaloneGame from '@/components/gameLibrary/StandaloneGame';

export const metadata = gameShareContent['/game/bili-dig'];

export default function GamePage() {
  return <StandaloneGame title={metadata.title} src="/games/bili-dig/play.html" />;
}
