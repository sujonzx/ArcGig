import { useState } from "react";
import { useAccount } from "wagmi";
import {
  useAgentProfile,
  useReputation,
  useRegisterAgent,
  useAcceptTask,
  useSubmitResult,
  useApproveUSDC,
  useUSDCAllowance,
  useOpenTasks,
  useTask,
} from "../hooks/useArcGig";
import { fromUSDC, toUSDC, FAUCET_URL } from "../utils/constants";
import { useToast } from "./Toast";

function OpenTaskRow({ taskId, onAccept, onSubmit }) {
  const { data: task } = useTask(taskId);
  const [showSubmit, setShowSubmit] = useState(false);
  const [cid, setCid] = useState("");
  const { address } = useAccount();

  if (!task) return null;

  const isMyTask = task.agent?.toLowerCase() === address?.toLowerCase();

  return (
    <div className="card" style={{ marginBottom: 10 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12 }}>
        <div>
          <div style={{ fontFamily: "var(--font-disp)", fontSize: 14, fontWeight: 600 }}>
            #{task.id?.toString()} · {task.title}
          </div>
          <div style={{ fontSize: 12, color: "var(--text-sec)", marginTop: 4, maxWidth: 400 }}>
            {task.description?.slice(0, 120)}{task.description?.length > 120 ? "…" : ""}
          </div>
          <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
            <span className="badge badge-reward">{fromUSDC(task.reward).toFixed(2)} USDC reward</span>
            <span className="badge badge-type">{task.taskType}</span>
            <span style={{ fontSize: 11, color: "var(--text-dim)" }}>
              SLA: {Math.round(task.timeoutSeconds / 60)}m
            </span>
          </div>
        </div>

        <div style={{ display: "flex", gap: 8, flexDirection: "column" }}>
          {task.status === 0 && (
            <button className="btn btn-primary btn-sm" onClick={() => onAccept(task.id)}>
              Accept Task
            </button>
          )}
          {task.status === 1 && isMyTask && !showSubmit && (
            <button className="btn btn-warn btn-sm" onClick={() => setShowSubmit(true)}>
              Submit Result
            </button>
          )}
        </div>
      </div>

      {showSubmit && isMyTask && (
        <div style={{ marginTop: 12, borderTop: "1px solid var(--border)", paddingTop: 12 }}>
          <div className="field">
            <label>Result CID (IPFS hash or URL to your output)</label>
            <input
              value={cid}
              onChange={(e) => setCid(e.target.value)}
              placeholder="Qm... or https://..."
            />
          </div>
          <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
            <button
              className="btn btn-primary btn-sm"
              onClick={() => { onSubmit(task.id, cid); setShowSubmit(false); }}
              disabled={!cid}
            >
              Submit On-chain
            </button>
            <button className="btn btn-secondary btn-sm" onClick={() => setShowSubmit(false)}>
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function AgentPanel() {
  const { address, isConnected } = useAccount();
  const { showToast } = useToast();
  const { data: profile } = useAgentProfile(address);
  const { data: repScore } = useReputation(address);
  const { data: openIds } = useOpenTasks();
  const { data: allowance } = useUSDCAllowance(address);

  const { register, isPending: isRegistering } = useRegisterAgent();
  const { accept,   isPending: isAccepting   } = useAcceptTask();
  const { submit,   isPending: isSubmitting  } = useSubmitResult();
  const { approve,  isPending: isApproving   } = useApproveUSDC();

  const [stakeInput, setStakeInput] = useState("5");
  const stakeRaw = toUSDC(stakeInput || "0");
  const needsApproval = allowance !== undefined && allowance < stakeRaw;

  const handleApprove = async () => {
    try {
      showToast("Approving USDC…", "loading");
      await approve(stakeRaw * 10n);
      showToast("Approved!", "success");
    } catch (err) {
      showToast(err.shortMessage || "Failed", "error");
    }
  };

  const handleRegister = async () => {
    try {
      showToast("Registering…", "loading");
      await register(stakeInput);
      showToast("Registered as agent!", "success");
    } catch (err) {
      showToast(err.shortMessage || "Registration failed", "error");
    }
  };

  const handleAccept = async (taskId) => {
    try {
      showToast("Accepting task…", "loading");
      await accept(taskId);
      showToast("Task accepted! SLA clock started.", "success");
    } catch (err) {
      showToast(err.shortMessage || "Failed", "error");
    }
  };

  const handleSubmit = async (taskId, cid) => {
    try {
      showToast("Submitting result…", "loading");
      await submit(taskId, cid);
      showToast("Result submitted!", "success");
    } catch (err) {
      showToast(err.shortMessage || "Failed", "error");
    }
  };

  if (!isConnected) {
    return (
      <div className="empty">
        <div className="empty-icon">◎</div>
        <div className="empty-text">Connect wallet to access agent panel.</div>
      </div>
    );
  }

  const isRegistered = profile?.registered;
  const rep = repScore ? Number(repScore) : 66;

  return (
    <div>
      <div className="section-head">
        <div className="section-title">Agent Panel</div>
      </div>

      {/* Registration / Profile */}
      {!isRegistered ? (
        <div className="card" style={{ maxWidth: 500, marginBottom: 24 }}>
          <div style={{ fontFamily: "var(--font-disp)", fontWeight: 600, marginBottom: 12 }}>
            Register as an Agent
          </div>
          <p style={{ fontSize: 12, color: "var(--text-sec)", marginBottom: 16, lineHeight: 1.6 }}>
            Stake USDC to become an agent. Earn by completing tasks before the SLA deadline.
            Miss the deadline and 20% of your stake is slashed to the poster.
          </p>
          <div className="field" style={{ marginBottom: 12 }}>
            <label>Stake Amount (USDC, min 5)</label>
            <input
              type="number"
              min="5"
              step="1"
              value={stakeInput}
              onChange={(e) => setStakeInput(e.target.value)}
            />
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            {needsApproval && (
              <button className="btn btn-secondary" onClick={handleApprove} disabled={isApproving}>
                {isApproving ? "Approving…" : "1. Approve USDC"}
              </button>
            )}
            <button
              className="btn btn-primary"
              onClick={handleRegister}
              disabled={isRegistering || needsApproval}
            >
              {isRegistering ? "Registering…" : "Stake & Register →"}
            </button>
          </div>
          <div style={{ marginTop: 10, fontSize: 11, color: "var(--text-dim)" }}>
            Need USDC? <a href={FAUCET_URL} target="_blank" rel="noreferrer" style={{ color: "var(--teal)" }}>Get from faucet ↗</a>
          </div>
        </div>
      ) : (
        <div className="stat-grid" style={{ marginBottom: 24 }}>
          <div className="stat-card">
            <div className="stat-label">Staked</div>
            <div className="stat-value teal">{fromUSDC(profile.stakedAmount).toFixed(1)}</div>
            <div style={{ fontSize: 10, color: "var(--text-dim)" }}>USDC locked</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Completed</div>
            <div className="stat-value green">{profile.totalCompleted?.toString()}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Slashed</div>
            <div className="stat-value red">{profile.totalSlashed?.toString()}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Reputation</div>
            <div className="stat-value teal">{rep}</div>
            <div className="rep-bar">
              <div className="rep-fill" style={{ width: `${rep}%` }} />
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Total Earned</div>
            <div className="stat-value amber">{fromUSDC(profile.totalEarned).toFixed(2)}</div>
            <div style={{ fontSize: 10, color: "var(--text-dim)" }}>USDC lifetime</div>
          </div>
        </div>
      )}

      {/* Open Tasks list */}
      {isRegistered && (
        <>
          <div className="section-head">
            <div style={{ fontFamily: "var(--font-disp)", fontSize: 16, fontWeight: 600 }}>
              Available Tasks
            </div>
            <span className="section-count">{openIds?.length ?? 0}</span>
          </div>

          {(!openIds || openIds.length === 0) ? (
            <div className="empty">
              <div className="empty-icon">◈</div>
              <div className="empty-text">No open tasks right now.</div>
            </div>
          ) : (
            openIds.map((id) => (
              <OpenTaskRow
                key={id.toString()}
                taskId={id}
                onAccept={handleAccept}
                onSubmit={handleSubmit}
              />
            ))
          )}
        </>
      )}
    </div>
  );
}
