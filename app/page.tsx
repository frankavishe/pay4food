import { CravingBuilder } from "@/components/CravingBuilder";
import { BASE_ITEM, INGREDIENTS } from "@/lib/menu";

export default function Home() {
  return <CravingBuilder baseItem={BASE_ITEM} ingredients={INGREDIENTS} />;
}
