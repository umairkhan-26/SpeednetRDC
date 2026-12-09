import { BrandMark } from "./BrandLogos";

/** The WhatsApp logo (Simple Icons), in the current text colour unless a colour is given. */
export default function WhatsAppIcon({ className, color }: { className?: string; color?: string }) {
  return <BrandMark name="whatsapp" color={color} className={className} />;
}
