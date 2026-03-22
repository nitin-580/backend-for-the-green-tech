import { FormEvent, useEffect, useState } from "react";
import { API_BASE_URL } from "../app/config";
import { extractArray, extractObject, formatCurrency, formatMetricValue, formatNumber, getErrorMessage, labelize, pickString } from "../app/utils";
import { AppShell } from "../components/shared/AppShell";
import { PanelState } from "../components/shared/PanelState";
import { SectionHeader } from "../components/shared/SectionHeader";

export function ProfilePage() {
  const [profile, setProfile] = useState<Record<string, unknown>>({});
  const [wallet, setWallet] = useState<Record<string, unknown>[]>([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [cardToken, setCardToken] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadProfile = async () => {
    setLoading(true);
    setError("");

    try {
      const token = localStorage.getItem("token");
      const headers = {
        Authorization: `Bearer ${token || ""}`
      };

      const [profileResponse, walletResponse] = await Promise.all([
        fetch(`${API_BASE_URL}/user/profile`, { headers }),
        fetch(`${API_BASE_URL}/user/wallet`, { headers })
      ]);

      const [profilePayload, walletPayload] = await Promise.all([profileResponse.json(), walletResponse.json()]);

      if (!profileResponse.ok) {
        throw new Error((profilePayload as { message?: string }).message || "Failed to load profile.");
      }

      if (!walletResponse.ok) {
        throw new Error((walletPayload as { message?: string }).message || "Failed to load wallet.");
      }

      const nextProfile = extractObject<Record<string, unknown>>(profilePayload);
      setProfile(nextProfile);
      setWallet(extractArray(walletPayload) as Record<string, unknown>[]);
      setName(pickString(nextProfile.name, ""));
      setEmail(pickString(nextProfile.email, ""));
      setPhone(pickString(nextProfile.phone, ""));
      setAddress(pickString(nextProfile.address, ""));
      setCardToken(pickString(nextProfile.cardToken, ""));
    } catch (loadError) {
      setError(getErrorMessage(loadError));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadProfile();
  }, []);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`${API_BASE_URL}/user/profile`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token || ""}`
        },
        body: JSON.stringify({
          name,
          email,
          phone,
          address,
          cardToken
        })
      });

      const payload = await response.json();

      if (!response.ok) {
        throw new Error((payload as { message?: string }).message || "Failed to update profile.");
      }

      setSuccess("Profile updated successfully.");
      await loadProfile();
    } catch (saveError) {
      setError(getErrorMessage(saveError));
    } finally {
      setSaving(false);
    }
  };

  const walletEntries = wallet.length
    ? wallet
    : Object.entries(profile)
        .filter(([key]) => key.toLowerCase().includes("wallet") || key.toLowerCase().includes("balance"))
        .map(([key, value]) => ({ title: key, value }));

  return (
    <AppShell
      title="Profile"
      subtitle="User profile editing and wallet visibility from the user endpoints."
      actions={
        <button className="secondary-button" onClick={() => void loadProfile()} disabled={loading}>
          {loading ? "Refreshing..." : "Refresh"}
        </button>
      }
    >
      <>
        {error ? <div className="message error">{error}</div> : null}
        {success ? <div className="message success">{success}</div> : null}

        <div className="profile-grid">
          <section className="form-card">
            <SectionHeader title="Edit Profile" description="Updates `PUT /api/user/profile` directly from this form." />
            <form className="card-stack" onSubmit={handleSubmit}>
              <div className="field">
                <label htmlFor="profile-name">Name</label>
                <input id="profile-name" value={name} onChange={(event) => setName(event.target.value)} />
              </div>
              <div className="field-grid two">
                <div className="field">
                  <label htmlFor="profile-email">Email</label>
                  <input id="profile-email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} />
                </div>
                <div className="field">
                  <label htmlFor="profile-phone">Phone</label>
                  <input id="profile-phone" value={phone} onChange={(event) => setPhone(event.target.value)} />
                </div>
              </div>
              <div className="field">
                <label htmlFor="profile-address">Address</label>
                <textarea id="profile-address" value={address} onChange={(event) => setAddress(event.target.value)} />
              </div>
              <div className="field">
                <label htmlFor="profile-card-token">Reward Card Token</label>
                <input
                  id="profile-card-token"
                  value={cardToken}
                  onChange={(event) => setCardToken(event.target.value)}
                  placeholder="tok_hdfc_1234"
                />
                <p className="field-help">Used by the mock banking API to settle ReCoins after collector verification.</p>
              </div>
              <button className="primary-button" type="submit" disabled={saving}>
                {saving ? "Saving..." : "Save Profile"}
              </button>
            </form>
          </section>

          <section className="wallet-card">
            <SectionHeader title="Wallet" description="Loaded from `GET /api/user/wallet` with ReCoins and collector earnings." />
            {loading ? (
              <PanelState title="Loading wallet" description="Waiting for wallet metrics from the backend." />
            ) : walletEntries.length ? (
              <div className="card-stack">
                {walletEntries.map((entry, index) => {
                  const record = entry as Record<string, unknown>;
                  return (
                    <div className="metric-item" key={String(record.id || record._id || index)}>
                      <span>{labelize(record.title || record.type || `wallet_${index + 1}`)}</span>
                      <strong>
                        {String(record.title || "").includes("earnings")
                          ? formatCurrency(record.value ?? record.amount)
                          : typeof record.value === "number" || typeof record.value === "string"
                            ? String(record.value).includes("₹") || String(record.value).includes("$")
                              ? String(record.value)
                              : formatMetricValue(record.value)
                            : formatCurrency(record.amount)}
                      </strong>
                    </div>
                  );
                })}
              </div>
            ) : (
              <PanelState title="Wallet unavailable" description="Wallet fields will render here as soon as the endpoint returns them." />
            )}
          </section>
        </div>

        <section className="panel">
          <SectionHeader title="Profile Snapshot" description="Current live profile payload." />
          <pre className="json-block">{JSON.stringify(profile, null, 2)}</pre>
        </section>
      </>
    </AppShell>
  );
}
