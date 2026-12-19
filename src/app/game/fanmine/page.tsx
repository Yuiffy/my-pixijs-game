import { gameShareContent } from '../shareContent';
import StandaloneGame from '@/components/gameLibrary/StandaloneGame';

export const metadata = gameShareContent['/game/fanmine'];

export default function GamePage() {
  return <StandaloneGame title={metadata.title} src="/games/fanmine/play.html" />;
}
