import { pickNumber, pickString } from "../../app/utils";

type RewardCardProps = {
  reward: Record<string, unknown>;
  busyId: string;
  onRedeem: (rewardId: string) => Promise<void>;
};

export function RewardCard({ reward, busyId, onRedeem }: RewardCardProps) {
  const rewardId = pickString(reward.id, reward._id);

  return (
    <article className="data-card reward-shelf-card">
      <div className="reward-shelf-head">
        <h4>{pickString(reward.title, reward.name)}</h4>
        <p>{pickString(reward.description, "Reward redemption item")}</p>
      </div>

      <div className="inline-metrics reward-shelf-metrics">
        <span className="metric-pill">{pickNumber(reward.pointsRequired, reward.points, reward.cost)} pts</span>
        <span className="metric-pill">{pickString(reward.category, reward.type, "Reward")}</span>
      </div>

      <button className="primary-button" onClick={() => void onRedeem(rewardId)} disabled={busyId === rewardId}>
        {busyId === rewardId ? "Redeeming..." : "Redeem"}
      </button>
    </article>
  );
}
