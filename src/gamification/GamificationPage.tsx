import { useEffect, useState } from "react";
import { API_BASE_URL } from "../app/config";
import { extractArray, extractObject, formatNumber, getErrorMessage } from "../app/utils";
import { ImpactCard } from "../components/gamification/ImpactCard";
import { LeaderboardTable } from "../components/gamification/LeaderboardTable";
import { AppShell } from "../components/shared/AppShell";
import { PanelState } from "../components/shared/PanelState";
import { SectionHeader } from "../components/shared/SectionHeader";
import { LoadingSpinner } from "../components/shared/LoadingSpinner";

export function GamificationPage() {
  const [leaderboard, setLeaderboard] = useState<Record<string, unknown>[]>([]);
  const [impact, setImpact] = useState<Record<string, unknown>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadGamification = async () => {
    setLoading(true);
    setError("");

    try {
      const token = localStorage.getItem("token");
      const headers = {
        Authorization: `Bearer ${token || ""}`
      };

      const [leaderboardResponse, impactResponse] = await Promise.all([
        fetch(`${API_BASE_URL}/gamification/leaderboard`, { headers }),
        fetch(`${API_BASE_URL}/gamification/impact`, { headers })
      ]);

      const [leaderboardPayload, impactPayload] = await Promise.all([leaderboardResponse.json(), impactResponse.json()]);

      if (!leaderboardResponse.ok) {
        throw new Error((leaderboardPayload as { message?: string }).message || "Failed to load leaderboard.");
      }

      if (!impactResponse.ok) {
        throw new Error((impactPayload as { message?: string }).message || "Failed to load impact.");
      }

      setLeaderboard(extractArray(leaderboardPayload) as Record<string, unknown>[]);
      setImpact(extractObject<Record<string, unknown>>(impactPayload));
    } catch (loadError) {
      setError(getErrorMessage(loadError));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadGamification();
    const intervalId = window.setInterval(() => {
      void loadGamification();
    }, 20000);

    return () => {
      window.clearInterval(intervalId);
    };
  }, []);

  const impactEntries = Object.entries(impact).filter(([, value]) => typeof value !== "object");

  return (
    <AppShell
      title="Leaderboard"
      subtitle="Live ranking by user points only."
      actions={
        <button className="secondary-button" onClick={() => void loadGamification()} disabled={loading}>
          {loading ? <LoadingSpinner small label="Refreshing leaderboard" /> : null}
          {loading ? "Refreshing" : "Refresh"}
        </button>
      }
    >
      <>
        {error ? <div className="message error">{error}</div> : null}

        <div className="gamification-grid leaderboard-summary-grid">
          {impactEntries.length ? (
            impactEntries
              .filter(([key]) => ["participants", "totalScore", "myScore", "wallet"].includes(key))
              .map(([key, value]) => <ImpactCard key={key} title={key} value={formatNumber(value)} />)
          ) : (
            <PanelState title="No summary yet" description="Leaderboard stats will appear here." loading={loading} />
          )}
        </div>

        <section className="table-card">
          <SectionHeader title="Top Users" description="Ranked only by points earned by users." />
          {loading ? <PanelState title="Loading leaderboard" description="Fetching ranks and point totals." loading /> : <LeaderboardTable entries={leaderboard} />}
        </section>
      </>
    </AppShell>
  );
}
