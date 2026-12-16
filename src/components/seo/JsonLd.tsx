/** Renders schema.org JSON-LD. Pass one or more nodes; they share one @graph. */
export default function JsonLd({ data }: { data: object[] }) {
  const json = JSON.stringify({ "@context": "https://schema.org", "@graph": data });
  return (
    <script
      type="application/ld+json"
      // Escaping "<" means the JSON can never close the script tag early.
      dangerouslySetInnerHTML={{ __html: json.replace(/</g, "\\u003c") }}
    />
  );
}
