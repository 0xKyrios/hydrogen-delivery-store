type ProductDescriptionProps = {
  descriptionHtml: string | null | undefined;
  className?: string;
};

export function ProductDescription({
  descriptionHtml,
  className = '',
}: ProductDescriptionProps) {
  // Skip if no rich description
  if (!descriptionHtml?.trim()) {
    return null;
  }

  return (
    <div className={className}>
      <div className="space-y-6">
        <div
          dangerouslySetInnerHTML={{__html: descriptionHtml}}
          className="product-description max-w-none"
        />
      </div>
    </div>
  );
}
