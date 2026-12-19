import { gameShareContent } from '../shareContent';
import StandaloneGame from '@/components/gameLibrary/StandaloneGame';

export const metadata = gameShareContent['/game/extra-seat-echo'];

export default function GamePage() {
  return <StandaloneGame title={metadata.title} src="/games/extra-seat-echo/play.html" />;
}
