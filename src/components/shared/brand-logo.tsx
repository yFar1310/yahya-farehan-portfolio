import Image from "next/image";
import { organizationLogos, type OrganizationLogoId, technologyLogoFor } from "@/data/brands";
import { assetPath } from "@/lib/asset-path";

/** Adjacent text supplies the organization name; the mark is a visual reinforcement. */
export function OrganizationLogo({ id, compact = false }: { id: OrganizationLogoId; compact?: boolean }) {
  const logo = organizationLogos[id];
  const darkSrc = "darkSrc" in logo ? logo.darkSrc : undefined;
  return <div className={`organization-logo brand-${id} brand-plate-${logo.plate}${compact ? " brand-compact" : ""}`} aria-hidden="true">
    <Image src={assetPath(logo.src)} alt="" width={Math.round(logo.width)} height={Math.round(logo.height)} className={darkSrc ? "brand-image brand-image-light" : "brand-image"} />
    {darkSrc && <Image src={assetPath(darkSrc)} alt="" width={Math.round(logo.width)} height={Math.round(logo.height)} className="brand-image brand-image-dark" />}
  </div>;
}

export function TechnologyLabel({ name }: { name: string }) {
  const logo = technologyLogoFor(name);
  const slug = logo?.name.toLowerCase().replace(/[^a-z0-9]/g, "");
  const wordmark = logo?.wordmark;
  const suffix = logo?.name === "Cloudflare" && name !== "Cloudflare" ? name.replace(/^Cloudflare\s*/, "") : undefined;
  const content = <>
    {logo && <Image src={assetPath(logo.src)} alt="" width={logo.width} height={logo.height} className={`technology-logo${logo.darkSrc ? " brand-image-light" : ""}`} />}
    {logo?.darkSrc && <Image src={assetPath(logo.darkSrc)} alt="" width={logo.width} height={logo.height} className="technology-logo brand-image-dark" />}
    {wordmark && suffix && <span className="sr-only">Cloudflare </span>}<span className={wordmark && !suffix ? "sr-only" : undefined}>{suffix ?? name}</span>
  </>;
  const className = `technology-label technology-${slug ?? "text"}${wordmark ? " technology-wordmark" : ""}`;
  if (logo?.href) return <a className={className} href={logo.href} target="_blank" rel="noopener noreferrer" aria-label={name}>{content}</a>;
  return <span className={className}>{content}</span>;
}
