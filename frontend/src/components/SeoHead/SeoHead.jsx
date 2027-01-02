export default function SeoHead({ brand, hero }) {
  const title = [brand.name, hero?.eyebrow].filter(Boolean).join(' · ') || 'Portfolio';
  const description = hero?.brandSubheadline || brand.tagline;
  const logo = brand.logo?.url;
  const sameAsLinks = Array.isArray(brand.socialLinks)
    ? brand.socialLinks.map((item) => item?.url?.trim()).filter(Boolean)
    : [brand.socials?.instagram, brand.socials?.tiktok, brand.socials?.linktree].filter(Boolean);

  const person = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: brand.name,
    jobTitle: hero?.eyebrow,
    email: brand.email,
    sameAs: sameAsLinks,
  };

  return (
    <>
      <title>{title}</title>
      <meta property="og:type" content="website" />
      <meta property="og:title" content={title} />
      {description && <meta name="description" content={description} />}
      {description && <meta property="og:description" content={description} />}
      {logo && <link rel="icon" href={logo} />}
      {logo && <meta property="og:image" content={logo} />}
      {brand.name && <script type="application/ld+json">{JSON.stringify(person)}</script>}
    </>
  );
}
