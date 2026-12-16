import { prototypeMetadata } from "@/lib/prototype-page";
import meta from "./metadata.json";
import { BeatMark } from "./beat-mark";

export const metadata = prototypeMetadata(meta);

export default function Page() {
  return <BeatMark />;
}
