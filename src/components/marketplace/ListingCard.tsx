import { formatCurrency, formatDate, labelize, pickNumber, pickString } from "../../app/utils";
import { StatusBadge } from "../shared/StatusBadge";

type ListingCardProps = {
  listing: Record<string, unknown>;
};

export function ListingCard({ listing }: ListingCardProps) {
  const device = (listing.device as Record<string, unknown> | undefined) || {};
  const imageUrl = pickString(listing.deviceImageUrl, device.deviceImageUrl);
  const title = pickString(listing.title, listing.name, listing.brand, device.brand);
  const subtitle = pickString(listing.description, listing.model, device.model, "Verified marketplace device");

  return (
    <article className="data-card marketplace-product-card">
      <div className="marketplace-media">
        {imageUrl ? (
          <img className="marketplace-product-image" src={imageUrl} alt={title || "Marketplace device"} />
        ) : (
          <div className="marketplace-image-fallback">{labelize(pickString(listing.category, device.category, "Device"))}</div>
        )}
        <div className="marketplace-image-overlay">
          <StatusBadge status={pickString(listing.status, "ACTIVE")} />
          <span className="marketplace-price-tag">{formatCurrency(listing.price)}</span>
        </div>
      </div>

      <div className="marketplace-product-body">
        <div className="split-header">
          <div>
            <h4>{title}</h4>
            <p>{subtitle}</p>
          </div>
        </div>

        <div className="marketplace-keyline">
          <span>{labelize(pickString(listing.condition, device.condition, "Verified"))}</span>
          <span>{pickString(listing.city, device.city, listing.location, device.location, "Pickup zone")}</span>
          <span>{pickString(listing.sellerName, "Collector listed")}</span>
        </div>

        <div className="marketplace-product-metrics">
          <div className="metric-item">
            <span>ReCoins</span>
            <strong>{pickNumber(listing.points, listing.rewardPoints)}</strong>
          </div>
          <div className="metric-item">
            <span>Category</span>
            <strong>{labelize(pickString(listing.category, device.category, "-"))}</strong>
          </div>
          <div className="metric-item">
            <span>Vendor</span>
            <strong>{pickString(listing.vendorName, device.vendorName, "-")}</strong>
          </div>
        </div>

        {Array.isArray(listing.reportedIssues) && listing.reportedIssues.length ? (
          <div className="inline-metrics">
            {(listing.reportedIssues as string[]).slice(0, 4).map((issue) => (
              <span className="metric-pill" key={issue}>
                {labelize(issue)}
              </span>
            ))}
          </div>
        ) : null}

        <div className="marketplace-product-footer">
          <div className="marketplace-meta">
            <span>Listed {formatDate(listing.createdAt)}</span>
          </div>
          <div className="button-row marketplace-actions">
            <button className="primary-button" type="button">
              View Item
            </button>
            {pickString(listing.purchaseProofUrl, device.purchaseProofUrl) ? (
              <a className="ghost-button" href={pickString(listing.purchaseProofUrl, device.purchaseProofUrl)} target="_blank" rel="noreferrer">
                Invoice
              </a>
            ) : null}
          </div>
        </div>
      </div>
    </article>
  );
}
