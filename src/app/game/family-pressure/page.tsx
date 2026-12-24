import { gameShareContent } from "../shareContent";
import MarriagePressureGame from "@/components/marriagePressureGame/MarriagePressureGame";

export const metadata = gameShareContent["/game/family-pressure"];

export default function FamilyPressurePage() {
  return <MarriagePressureGame />;
}
