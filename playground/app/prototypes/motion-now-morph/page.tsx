import { prototypeMetadata } from "@/lib/prototype-page";
import meta from "./metadata.json";
import { MotionNow } from "./motion-now";

export const metadata = prototypeMetadata(meta);

export default function Page() {
  return <MotionNow />;
}
