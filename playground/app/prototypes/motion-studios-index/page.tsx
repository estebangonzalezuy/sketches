import { prototypeMetadata } from "@/lib/prototype-page";
import meta from "./metadata.json";
import { StudiosIndex } from "./studios-index";

export const metadata = prototypeMetadata(meta);

export default function Page() {
  return <StudiosIndex />;
}
