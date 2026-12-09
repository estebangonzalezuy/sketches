import { prototypeMetadata } from "@/lib/prototype-page";
import meta from "./metadata.json";
import { Edition } from "./edition";

export const metadata = prototypeMetadata(meta);

export default function Page() {
  return <Edition />;
}
