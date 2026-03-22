import { useEffect, useState } from "react";
import { API_BASE_URL } from "../app/config";
import { extractArray, extractObject, formatCurrency, formatDate, formatNumber, getErrorMessage, pickString } from "../app/utils";
import { StatCard } from "../components/dashboard/StatCard";
import { ListingCard } from "../components/marketplace/ListingCard";
import { AppShell } from "../components/shared/AppShell";
import { LoadingSpinner } from "../components/shared/LoadingSpinner";
import { PanelState } from "../components/shared/PanelState";
import { SectionHeader } from "../components/shared/SectionHeader";
import { StatusBadge } from "../components/shared/StatusBadge";

export function AdminDashboardPage() {
  const [dashboard, setDashboard] = useState<Record<string, unknown>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadAdminDashboard = async () => {
    setLoading(true);
    setError("");

    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`${API_BASE_URL}/admin/dashboard`, {
        headers: {
          Authorization: `Bearer ${token || ""}`
        }
      });

      const payload = await response.json();

      if (!response.ok) {
        throw new Error((payload as { message?: string }).message || "Failed to load admin dashboard.");
      }

      setDashboard(extractObject<Record<string, unknown>>(payload));
    } catch (loadError) {
      setError(getErrorMessage(loadError));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadAdminDashboard();
    const intervalId = window.setInterval(() => {
      void loadAdminDashboard();
    }, 20000);

    return () => {
      window.clearInterval(intervalId);
    };
  }, []);

  const users = extractArray(dashboard.users) as Record<string, unknown>[];
  const devices = extractArray(dashboard.devices) as Record<string, unknown>[];
  const recycledDevices = extractArray(dashboard.recycledDevices) as Record<string, unknown>[];
  const transactions = extractArray(dashboard.transactions) as Record<string, unknown>[];
  const invoices = extractArray(dashboard.invoices) as Record<string, unknown>[];
  const listings = extractArray(dashboard.listings) as Record<string, unknown>[];
  const sustainabilityReport = extractObject<Record<string, unknown>>(dashboard.sustainabilityReport);
  const sustainabilitySummary = extractObject<Record<string, unknown>>(sustainabilityReport.summary);
  const sustainabilityDevices = extractArray(sustainabilityReport.devices) as Record<string, unknown>[];
  const sustainabilityReportError = pickString(dashboard.sustainabilityReportError);

  return (
    <AppShell
      title="Admin Dashboard"
      subtitle="Full platform visibility across users, devices, transactions, invoices, recycling, marketplace, and carbon savings."
      actions={
        <button className="secondary-button" onClick={() => void loadAdminDashboard()} disabled={loading}>
          {loading ? <LoadingSpinner small label="Refreshing admin dashboard" /> : null}
          {loading ? "Refreshing" : "Refresh"}
        </button>
      }
    >
      <>
        {error ? <div className="message error">{error}</div> : null}

        <div className="stats-grid">
          <StatCard title="Users" value={formatNumber(dashboard.totalUsers)} meta="Platform accounts" />
          <StatCard title="Devices" value={formatNumber(dashboard.totalDevices)} meta="All submissions" />
          <StatCard title="Transactions" value={formatNumber(dashboard.totalTransactions)} meta="Collector task events" />
          <StatCard title="Revenue" value={formatCurrency(dashboard.revenue)} meta="Platform commission" />
        </div>

        <div className="stats-grid">
          <StatCard title="ReCoins Issued" value={formatNumber(dashboard.totalRecoinsIssued)} meta="Settled user points" />
          <StatCard title="Verified" value={formatNumber(dashboard.totalVerifiedTasks)} meta="Completed verifications" />
          <StatCard title="Marketplace" value={formatNumber(dashboard.totalMarketplaceListings)} meta="Live and archived listings" />
          <StatCard title="Recycled" value={formatNumber(dashboard.totalRecycledDevices)} meta="Recycled devices" />
        </div>

        <section className="panel">
          <SectionHeader title="Sustainability Report" description="Generated only from the batch analysis API using past platform devices." />
          {sustainabilityReportError ? <div className="message error">{sustainabilityReportError}</div> : null}
          {loading ? (
            <PanelState title="Generating sustainability report" description="Calculating carbon savings and material recovery." loading />
          ) : sustainabilitySummary && Object.keys(sustainabilitySummary).length ? (
            <>
              <div className="stats-grid">
                <StatCard title="Carbon Saved" value={`${formatNumber(sustainabilitySummary.carbon_avoided_kg)} kg`} meta="Avoided emissions" />
                <StatCard title="Total Weight" value={`${formatNumber(sustainabilitySummary.total_weight_kg)} kg`} meta="Accountable material" />
                <StatCard title="Refurbished" value={`${formatNumber(sustainabilitySummary.refurbishment_weight_kg)} kg`} meta="Refurbishment channel" />
                <StatCard title="Recycled" value={`${formatNumber(sustainabilitySummary.recycling_weight_kg)} kg`} meta="Recycling channel" />
              </div>

              <div className="stats-grid">
                <StatCard title="Gold" value={`${formatNumber(sustainabilitySummary.total_gold_g)} g`} meta="Recovered estimate" />
                <StatCard title="Copper" value={`${formatNumber(sustainabilitySummary.total_copper_kg)} kg`} meta="Recovered estimate" />
                <StatCard title="Lithium" value={`${formatNumber(sustainabilitySummary.total_lithium_kg)} kg`} meta="Recovered estimate" />
                <StatCard title="Devices Analyzed" value={formatNumber(sustainabilitySummary.total_devices)} meta={pickString(sustainabilitySummary.reporting_period, "Current period")} />
              </div>

              <div className="inline-metrics">
                <span className="metric-pill">Producer {pickString(sustainabilitySummary.producer_name, "Device Punar.io")}</span>
                <span className="metric-pill">Period {pickString(sustainabilitySummary.reporting_period, "-")}</span>
                <span className="metric-pill">Generated {formatDate(sustainabilitySummary.generated_at)}</span>
              </div>

              <section className="panel">
                <SectionHeader title="Analyzed Devices" description="Device-by-device sustainability contribution." />
                {sustainabilityDevices.length ? (
                  <div className="table-wrap">
                    <table>
                      <thead>
                        <tr>
                          <th>Device</th>
                          <th>State</th>
                          <th>Channel</th>
                          <th>Weight</th>
                          <th>Carbon Saved</th>
                          <th>Gold</th>
                          <th>Copper</th>
                        </tr>
                      </thead>
                      <tbody>
                        {sustainabilityDevices.map((device) => (
                          <tr key={String(device.device_id || device.id || device._id)}>
                            <td>
                              {pickString(device.brand)} {pickString(device.model)}
                            </td>
                            <td>{pickString(device.collection_state, "-")}</td>
                            <td>{pickString(device.channelization_type, "-")}</td>
                            <td>{formatNumber(device.accountable_weight_kg)} kg</td>
                            <td>{formatNumber(device.carbon_avoided_kg)} kg</td>
                            <td>{formatNumber(device.estimated_gold_g)} g</td>
                            <td>{formatNumber(device.estimated_copper_kg)} kg</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <PanelState title="No analyzed devices yet" description="Finalized devices will appear here once reported." />
                )}
              </section>
            </>
          ) : (
            <PanelState title="No sustainability report yet" description="Finalize a few devices to generate the carbon dashboard." />
          )}
        </section>

        <section className="panel">
          <SectionHeader title="Transactions" description="Verification decisions, collector commission, and reward settlement." />
          {loading ? (
            <PanelState title="Loading transactions" description="Syncing platform transaction history." loading />
          ) : transactions.length ? (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Status</th>
                    <th>Device</th>
                    <th>Owner</th>
                    <th>Collector</th>
                    <th>Outcome</th>
                    <th>Amount</th>
                    <th>Commission</th>
                    <th>ReCoins</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map((transaction) => {
                    const device = (transaction.device as Record<string, unknown> | undefined) || {};
                    const owner = (transaction.owner as Record<string, unknown> | undefined) || {};
                    const collector = (transaction.collector as Record<string, unknown> | undefined) || {};

                    return (
                      <tr key={String(transaction.id || transaction._id)}>
                        <td>
                          <StatusBadge status={pickString(transaction.status, "PENDING")} />
                        </td>
                        <td>
                          {pickString(device.brand)} {pickString(device.model)}
                        </td>
                        <td>{pickString(owner.name, owner.email, "-")}</td>
                        <td>{pickString(collector.name, collector.email, "-")}</td>
                        <td>{pickString(transaction.outcome, "-")}</td>
                        <td>{formatCurrency(transaction.finalReward)}</td>
                        <td>{formatCurrency(transaction.platformCommission)}</td>
                        <td>{formatNumber(transaction.rewardPoints)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <PanelState title="No transactions yet" description="Collector activity will appear here." />
          )}
        </section>

        <div className="page-grid">
          <div className="span-6">
            <section className="panel">
              <SectionHeader title="Users" description="Registered accounts on the platform." />
              {loading ? (
                <PanelState title="Loading users" description="Fetching user accounts." loading />
              ) : users.length ? (
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Role</th>
                        <th>ReCoins</th>
                        <th>Earnings</th>
                      </tr>
                    </thead>
                    <tbody>
                      {users.map((user) => (
                        <tr key={String(user._id || user.id)}>
                          <td>{pickString(user.name, "-")}</td>
                          <td>{pickString(user.email, "-")}</td>
                          <td>{pickString(user.role, "-")}</td>
                          <td>{formatNumber(user.wallet)}</td>
                          <td>{formatCurrency(user.earnings)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <PanelState title="No users found" description="New accounts will appear here." />
              )}
            </section>
          </div>

          <div className="span-6">
            <section className="panel">
              <SectionHeader title="Invoices" description="Uploaded purchase proofs and OCR bill details." />
              {loading ? (
                <PanelState title="Loading invoices" description="Fetching invoice documents." loading />
              ) : invoices.length ? (
                <div className="compact-cards-grid">
                  {invoices.map((invoice) => {
                    const device = (invoice.device as Record<string, unknown> | undefined) || {};
                    return (
                      <article className="data-card compact-card" key={String(invoice.id || invoice._id)}>
                        <div className="split-header">
                          <div>
                            <h4>
                              {pickString(device.brand)} {pickString(device.model)}
                            </h4>
                            <p>{pickString(invoice.vendorName, "Vendor pending")}</p>
                          </div>
                          <StatusBadge status={pickString(invoice.status, "PENDING")} />
                        </div>
                        <div className="metric-list">
                          <div className="metric-item">
                            <span>Owner</span>
                            <strong>{pickString(invoice.ownerName, "-")}</strong>
                          </div>
                          <div className="metric-item">
                            <span>Bill</span>
                            <strong>{pickString(invoice.billNumber, "-")}</strong>
                          </div>
                          <div className="metric-item">
                            <span>Total</span>
                            <strong>{formatCurrency(invoice.total)}</strong>
                          </div>
                          <div className="metric-item">
                            <span>Date</span>
                            <strong>{formatDate(invoice.billDate || invoice.createdAt)}</strong>
                          </div>
                        </div>
                        {pickString(invoice.purchaseProofUrl) ? (
                          <a className="ghost-button" href={pickString(invoice.purchaseProofUrl)} target="_blank" rel="noreferrer">
                            Open Invoice
                          </a>
                        ) : null}
                      </article>
                    );
                  })}
                </div>
              ) : (
                <PanelState title="No invoices yet" description="Purchase proofs will appear here." />
              )}
            </section>
          </div>

          <div className="span-8">
            <section className="panel">
              <SectionHeader title="Devices" description="Full submission feed across the platform." />
              {loading ? (
                <PanelState title="Loading devices" description="Fetching device registry." loading />
              ) : devices.length ? (
                <div className="compact-cards-grid">
                  {devices.slice(0, 12).map((device) => (
                    <article className="data-card compact-card" key={String(device.id || device._id)}>
                      <div className="split-header">
                        <div>
                          <h4>
                            {pickString(device.brand)} {pickString(device.model)}
                          </h4>
                          <p>{pickString(device.vendorName, pickString(device.city, "No city"))}</p>
                        </div>
                        <StatusBadge status={pickString(device.status, "PENDING")} />
                      </div>
                      {pickString(device.deviceImageUrl) ? (
                        <img className="device-preview compact-preview" src={pickString(device.deviceImageUrl)} alt={pickString(device.model, "Device")} />
                      ) : null}
                      <div className="inline-metrics">
                        <span className="metric-pill">Owner {pickString((device.userId as Record<string, unknown> | undefined)?.name, "-")}</span>
                        <span className="metric-pill">Collector {pickString((device.collectorId as Record<string, unknown> | undefined)?.name, "-")}</span>
                        <span className="metric-pill">Reward {formatCurrency(device.reward)}</span>
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <PanelState title="No devices found" description="Device submissions will appear here." />
              )}
            </section>
          </div>

          <div className="span-4">
            <section className="panel">
              <SectionHeader title="Recycled" description="Devices routed into recycling." />
              {loading ? (
                <PanelState title="Loading recycled devices" description="Fetching recycle feed." loading />
              ) : recycledDevices.length ? (
                <div className="card-stack">
                  {recycledDevices.map((device) => (
                    <article className="data-card compact-card" key={String(device.id || device._id)}>
                      <div className="split-header">
                        <div>
                          <h4>
                            {pickString(device.brand)} {pickString(device.model)}
                          </h4>
                          <p>{pickString(device.recyclerName, device.location, "Recycled")}</p>
                        </div>
                        <StatusBadge status={pickString(device.status, "RECYCLED")} />
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <PanelState title="No recycled devices" description="Recycled devices will appear here." />
              )}
            </section>
          </div>
        </div>

        <section className="panel">
          <SectionHeader title="Marketplace Listings" description="Listings created from collector marketplace verification or manual creation." />
          {loading ? (
            <PanelState title="Loading listings" description="Fetching marketplace listings." loading />
          ) : listings.length ? (
            <div className="cards-grid">
              {listings.map((listing) => (
                <ListingCard key={String(listing.id || listing._id)} listing={listing} />
              ))}
            </div>
          ) : (
            <PanelState title="No listings found" description="Marketplace-ready devices will appear here." />
          )}
        </section>
      </>
    </AppShell>
  );
}
