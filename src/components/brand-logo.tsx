import Image from "next/image";

export function BrandLogo() {
  return <Image src="/elora-logo.png" alt="Élora" width={1536} height={1024} className="brand-logo" priority />;
}
