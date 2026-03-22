import { FormEvent, useEffect, useState } from "react";
import { API_BASE_URL } from "../app/config";
import { extractArray, formatNumber, getErrorMessage } from "../app/utils";
import { ListingCard } from "../components/marketplace/ListingCard";
import { RewardCard } from "../components/marketplace/RewardCard";
import { AppShell } from "../components/shared/AppShell";
import { LoadingSpinner } from "../components/shared/LoadingSpinner";
import { PanelState } from "../components/shared/PanelState";
import { SectionHeader } from "../components/shared/SectionHeader";

export function MarketplacePage() {
  const [listings, setListings] = useState<Record<string, unknown>[]>([]);
  const [rewards, setRewards] = useState<Record<string, unknown>[]>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("0");
  const [points, setPoints] = useState("0");
  const [loading, setLoading] = useState(true);
  const [createLoading, setCreateLoading] = useState(false);
  const [redeemBusyId, setRedeemBusyId] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadMarketplace = async () => {
    setLoading(true);
    setError("");

    try {
      const token = localStorage.getItem("token");
      const headers = {
        Authorization: `Bearer ${token || ""}`
      };

      const [listingsResponse, rewardsResponse] = await Promise.all([
        fetch(`${API_BASE_URL}/marketplace/listings`, { headers }),
        fetch(`${API_BASE_URL}/marketplace/rewards`, { headers })
      ]);

      const [listingsPayload, rewardsPayload] = await Promise.all([listingsResponse.json(), rewardsResponse.json()]);

      if (!listingsResponse.ok) {
        throw new Error((listingsPayload as { message?: string }).message || "Failed to load listings.");
      }

      if (!rewardsResponse.ok) {
        throw new Error((rewardsPayload as { message?: string }).message || "Failed to load rewards.");
      }

      setListings(extractArray(listingsPayload) as Record<string, unknown>[]);
      setRewards(extractArray(rewardsPayload) as Record<string, unknown>[]);
    } catch (loadError) {
      setError(getErrorMessage(loadError));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadMarketplace();
  }, []);

  const handleCreateListing = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setCreateLoading(true);
    setError("");
    setSuccess("");

    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`${API_BASE_URL}/marketplace/listings`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token || ""}`
        },
        body: JSON.stringify({
          title,
          description,
          price: Number(price) || 0,
          points: Number(points) || 0
        })
      });

      const payload = await response.json();

      if (!response.ok) {
        throw new Error((payload as { message?: string }).message || "Failed to create listing.");
      }

      setSuccess("Marketplace listing created.");
      setTitle("");
      setDescription("");
      setPrice("0");
      setPoints("0");
      await loadMarketplace();
    } catch (createError) {
      setError(getErrorMessage(createError));
    } finally {
      setCreateLoading(false);
    }
  };

  const handleRedeem = async (rewardId: string) => {
    setRedeemBusyId(rewardId);
    setError("");
    setSuccess("");

    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`${API_BASE_URL}/marketplace/redeem`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token || ""}`
        },
        body: JSON.stringify({ rewardId })
      });

      const payload = await response.json();

      if (!response.ok) {
        throw new Error((payload as { message?: string }).message || "Failed to redeem reward.");
      }

      setSuccess(`Reward ${rewardId} redeemed.`);
      await loadMarketplace();
    } catch (redeemError) {
      setError(getErrorMessage(redeemError));
    } finally {
      setRedeemBusyId("");
    }
  };

  return (
    <AppShell
      title="Marketplace"
      subtitle="A live resale floor for verified devices and reward drops."
      actions={
        <button className="secondary-button" onClick={() => void loadMarketplace()} disabled={loading}>
          {loading ? <LoadingSpinner small label="Refreshing marketplace" /> : null}
          {loading ? "Refreshing" : "Refresh"}
        </button>
      }
    >
      <>
        {error ? <div className="message error">{error}</div> : null}
        {success ? <div className="message success">{success}</div> : null}

        <section className="panel marketplace-hero">
          <div className="marketplace-hero-copy">
            <span className="eyebrow">Resale Floor</span>
            <h3>Verified devices, ready for the next owner</h3>
            <p>Every item here comes directly from collector verification and keeps its image, pricing, and invoice trail.</p>
          </div>
          <div className="marketplace-hero-stats">
            <div className="metric-item">
              <span>Listed Devices</span>
              <strong>{formatNumber(listings.length)}</strong>
            </div>
            <div className="metric-item">
              <span>Reward Drops</span>
              <strong>{formatNumber(rewards.length)}</strong>
            </div>
          </div>
        </section>

        <div className="market-grid marketplace-layout">
          <section className="form-card marketplace-creator">
            <SectionHeader title="List an Item" description="Manual listings can still be added here." />
            <form className="card-stack" onSubmit={handleCreateListing}>
              <div className="field">
                <label htmlFor="listing-title">Title</label>
                <input id="listing-title" value={title} onChange={(event) => setTitle(event.target.value)} required />
              </div>
              <div className="field">
                <label htmlFor="listing-description">Description</label>
                <textarea id="listing-description" value={description} onChange={(event) => setDescription(event.target.value)} />
              </div>
              <div className="field-grid two">
                <div className="field">
                  <label htmlFor="listing-price">Price</label>
                  <input
                    id="listing-price"
                    type="number"
                    min="0"
                    value={price}
                    onChange={(event) => setPrice(event.target.value)}
                  />
                </div>
                <div className="field">
                  <label htmlFor="listing-points">Points</label>
                  <input
                    id="listing-points"
                    type="number"
                    min="0"
                    value={points}
                    onChange={(event) => setPoints(event.target.value)}
                  />
                </div>
              </div>
              <button className="primary-button" type="submit" disabled={createLoading}>
                {createLoading ? <LoadingSpinner small label="Creating listing" /> : null}
                {createLoading ? "Creating" : "Create Listing"}
              </button>
            </form>
          </section>

          <section className="panel marketplace-rewards">
            <SectionHeader title="Reward Shelf" description="Quick redemptions with ReCoins." />
            {loading ? (
              <PanelState title="Loading rewards" description="Waiting for reward items from the backend." loading />
            ) : rewards.length ? (
              <div className="reward-shelf-grid">
                {rewards.map((reward) => (
                  <RewardCard key={String(reward.id || reward._id)} reward={reward} busyId={redeemBusyId} onRedeem={handleRedeem} />
                ))}
              </div>
            ) : (
              <PanelState title="No rewards" description="The rewards collection is currently empty." />
            )}
          </section>
        </div>

        <section className="panel marketplace-showcase">
          <SectionHeader title="Available Devices" description="Collector-listed devices with live backend details." />
          {loading ? (
            <PanelState title="Loading listings" description="Waiting for the marketplace feed." loading />
          ) : listings.length ? (
            <div className="marketplace-product-grid">
              {listings.map((listing) => (
                <ListingCard key={String(listing.id || listing._id)} listing={listing} />
              ))}
            </div>
          ) : (
            <PanelState title="No listings found" description="Marketplace-ready devices will appear here automatically." />
          )}
        </section>
      </>
    </AppShell>
  );
}
