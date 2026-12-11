import { prototypeMetadata } from "@/lib/prototype-page";
import meta from "./metadata.json";
import { MotionCurves } from "./motion-curves";

export const metadata = prototypeMetadata(meta);

export default function Page() {
  return <MotionCurves />;
}
