import { formatNumber, pickNumber, pickString } from "../../app/utils";
import { PanelState } from "../shared/PanelState";

type LeaderboardTableProps = {
  entries: Record<string, unknown>[];
};

export function LeaderboardTable({ entries }: LeaderboardTableProps) {
  if (!entries.length) {
    return <PanelState title="No leaderboard data" description="`GET /api/gamification/leaderboard` returned an empty collection." />;
  }

  return (
    <div className="table-wrap">
      <table className="leaderboard-table">
        <thead>
          <tr>
            <th>Rank</th>
            <th>User</th>
            <th>Points</th>
            <th>ReCoins</th>
          </tr>
        </thead>
        <tbody>
          {entries.map((entry, index) => (
            <tr key={String(entry.id || entry._id || index)}>
              <td>
                <span className="rank-pill">#{pickNumber(entry.rank, index + 1)}</span>
              </td>
              <td>
                <div className="leaderboard-user">
                  <strong>{pickString(entry.name, entry.username, entry.email)}</strong>
                  <span>{pickString(entry.email)}</span>
                </div>
              </td>
              <td>{formatNumber(pickNumber(entry.points, entry.score))}</td>
              <td>{formatNumber(pickNumber(entry.recoins, 0))}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
