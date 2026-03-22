import { FormEvent, useEffect, useState } from "react";
import { pickString } from "../../app/utils";

type VerifyPickupModalProps = {
  pickup: Record<string, unknown> | null;
  loading: boolean;
  onClose: () => void;
  onSubmit: (payload: {
    isConditionOk: boolean;
    inspectionCondition: string;
    outcome: "BUY_FOR_SELF" | "MARKETPLACE" | "RECYCLE";
    finalReward: number;
  }) => Promise<void>;
};

export function VerifyPickupModal({ pickup, loading, onClose, onSubmit }: VerifyPickupModalProps) {
  const [isConditionOk, setIsConditionOk] = useState(true);
  const [inspectionCondition, setInspectionCondition] = useState("GOOD");
  const [outcome, setOutcome] = useState<"BUY_FOR_SELF" | "MARKETPLACE" | "RECYCLE">("BUY_FOR_SELF");
  const [finalReward, setFinalReward] = useState("0");

  useEffect(() => {
    if (pickup) {
      setIsConditionOk(true);
      setInspectionCondition("GOOD");
      setOutcome("BUY_FOR_SELF");
      setFinalReward("0");
    }
  }, [pickup]);

  if (!pickup) {
    return null;
  }

  const pickupId = pickString(pickup.id, pickup._id, pickup.pickupId);
  const device = (pickup.device as Record<string, unknown> | undefined) || {};
  const title = `${pickString(device.brand, pickup.brand)} ${pickString(device.model, pickup.model)}`;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    await onSubmit({
      isConditionOk,
      inspectionCondition,
      outcome,
      finalReward: Number(finalReward) || 0
    });
  };

  return (
    <div className="modal-backdrop">
      <div className="modal-card">
        <div className="section-header">
          <div>
            <h3>Verify Pickup</h3>
            <p>
              {title} · {pickupId}
            </p>
          </div>
          <button className="secondary-button" onClick={onClose}>
            Close
          </button>
        </div>

        <form className="card-stack" onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="condition-ok">Condition OK</label>
            <select
              id="condition-ok"
              value={String(isConditionOk)}
              onChange={(event) => setIsConditionOk(event.target.value === "true")}
            >
              <option value="true">Yes</option>
              <option value="false">No</option>
            </select>
          </div>

          <div className="field">
            <label htmlFor="inspection-condition">Inspection Condition</label>
            <select
              id="inspection-condition"
              value={inspectionCondition}
              onChange={(event) => {
                const nextCondition = event.target.value;
                setInspectionCondition(nextCondition);
                if (nextCondition === "DAMAGED" || nextCondition === "NOT_WORKING") {
                  setIsConditionOk(false);
                  setOutcome("RECYCLE");
                }
              }}
            >
              <option value="EXCELLENT">EXCELLENT</option>
              <option value="GOOD">GOOD</option>
              <option value="FAIR">FAIR</option>
              <option value="DAMAGED">DAMAGED</option>
              <option value="NOT_WORKING">NOT_WORKING</option>
            </select>
          </div>

          <div className="field">
            <label htmlFor="outcome">Outcome</label>
            <select
              id="outcome"
              value={outcome}
              onChange={(event) => setOutcome(event.target.value as "BUY_FOR_SELF" | "MARKETPLACE" | "RECYCLE")}
            >
              <option value="BUY_FOR_SELF">BUY_FOR_SELF</option>
              <option value="MARKETPLACE">MARKETPLACE</option>
              <option value="RECYCLE">RECYCLE</option>
            </select>
          </div>

          <div className="field">
            <label htmlFor="reward">Final Price / Reward</label>
            <input
              id="reward"
              type="number"
              min="0"
              value={finalReward}
              onChange={(event) => setFinalReward(event.target.value)}
              required
            />
          </div>

          <button className="primary-button" type="submit" disabled={loading}>
            {loading ? "Saving..." : "Save Decision"}
          </button>
        </form>
      </div>
    </div>
  );
}
