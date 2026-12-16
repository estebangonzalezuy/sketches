import { prototypeMetadata } from "@/lib/prototype-page";
import meta from "./metadata.json";
import { FiveSeconds } from "./five-seconds";

export const metadata = prototypeMetadata(meta);

export default function Page() {
  return <FiveSeconds />;
}
