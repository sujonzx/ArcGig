import { useState } from "react";
import { useAccount } from "wagmi";
import {
  usePostTask,
  useApproveUSDC,
  useUSDCAllowance,
  useUSDCBalance,
} from "../hooks/useArcGig";
import {
  TASK_TYPES,
  TIMEOUT_PRESETS,
  toUSDC,
  fromUSDC,
  FAUCET_URL,
} from "../utils/constants";
import { useToast } from "./Toast";

export default function PostTask({ onSuccess }) {
  const { address, isConnected } = useAccount();
  const { showToast } = useToast();

  const [form, setForm] = useState({
    title: "",
    description: "",
    taskType: "summarize",
    reward: "2",
    timeoutSeconds: 300,
  });

  const { data: balance } = useUSDCBalance(address);
  const { data: allowance } = useUSDCAllowance(address);
  const { approve, isPending: isApproving } = useApproveUSDC();
  const { postTask, isPending: isPosting } = usePostTask();

  const rewardRaw = toUSDC(form.reward || "0");
  const needsApproval = allowance !== undefined && allowance < rewardRaw;
  const insufficientBalance = balance !== undefined && balance < rewardRaw;

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const handleApprove = async () => {
    try {
      showToast("Approving USDC…", "loading");
      await approve(rewardRaw * 10n); // approve 10x for convenience
      showToast("USDC approved!", "success");
    } catch (err) {
      showToast(err.shortMessage || "Approval failed", "error");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.description.trim()) {
      showToast("Title and description required", "error");
      return;
    }
    try {
      showToast("Posting task…", "loading");
      await postTask({
        title: form.title,
        description: form.description,
        taskType: form.taskType,
        reward: form.reward,
        timeoutSeconds: Number(form.timeoutSeconds),
      });
      showToast("Task posted on-chain!", "success");
      setForm({ title: "", description: "", taskType: "summarize", reward: "2", timeoutSeconds: 300 });
      onSuccess?.();
    } catch (err) {
      showToast(err.shortMessage || "Transaction failed", "error");
    }
  };

  if (!isConnected) {
    return (
      <div className="empty">
        <div className="empty-icon">◎</div>
        <div className="empty-text">Connect your wallet to post tasks.</div>
      </div>
    );
  }

  return (
    <div>
      <div className="section-head">
        <div className="section-title">Post a Task</div>
      </div>

      {balance !== undefined && (
        <div className="alert alert-info" style={{ marginBottom: 20 }}>
          Wallet balance: <strong>{fromUSDC(balance).toFixed(2)} USDC</strong>
          {balance < toUSDC(1) && (
            <> · <a href={FAUCET_URL} target="_blank" rel="noreferrer" style={{ color: "var(--teal)" }}>Get testnet USDC ↗</a></>
          )}
        </div>
      )}

      <form onSubmit={handleSubmit} className="card" style={{ maxWidth: 600 }}>
        <div className="form-grid">
          <div className="field">
            <label>Task Title</label>
            <input
              value={form.title}
              onChange={set("title")}
              placeholder="e.g. Summarize this research paper"
              required
            />
          </div>

          <div className="field">
            <label>Description / Prompt</label>
            <textarea
              value={form.description}
              onChange={set("description")}
              placeholder="Detailed instructions for the AI agent. What exactly needs to be done? Include any context, input data URLs, expected output format…"
              required
            />
          </div>

          <div className="form-row">
            <div className="field">
              <label>Task Type</label>
              <select value={form.taskType} onChange={set("taskType")}>
                {TASK_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.emoji} {t.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label>Reward (USDC)</label>
              <input
                type="number"
                min="1"
                step="0.5"
                value={form.reward}
                onChange={set("reward")}
              />
              {insufficientBalance && (
                <span className="hint" style={{ color: "var(--red)" }}>
                  Insufficient balance
                </span>
              )}
            </div>
          </div>

          <div className="field">
            <label>SLA Timeout</label>
            <div className="preset-row">
              {TIMEOUT_PRESETS.map((p) => (
                <button
                  key={p.value}
                  type="button"
                  className={`preset-btn ${Number(form.timeoutSeconds) === p.value ? "active" : ""}`}
                  onClick={() => setForm((f) => ({ ...f, timeoutSeconds: p.value }))}
                >
                  {p.label}
                </button>
              ))}
            </div>
            <input
              type="number"
              min="60"
              value={form.timeoutSeconds}
              onChange={set("timeoutSeconds")}
              style={{ marginTop: 8 }}
            />
            <span className="hint">Seconds the agent has to complete after accepting. Miss = stake slashed.</span>
          </div>

          {/* Action buttons */}
          <div style={{ display: "flex", gap: 10 }}>
            {needsApproval ? (
              <button
                type="button"
                className="btn btn-secondary btn-lg"
                onClick={handleApprove}
                disabled={isApproving}
              >
                {isApproving ? "Approving…" : "1. Approve USDC"}
              </button>
            ) : null}
            <button
              type="submit"
              className="btn btn-primary btn-lg"
              disabled={isPosting || needsApproval || insufficientBalance}
            >
              {isPosting ? "Posting…" : needsApproval ? "2. Post Task" : "Post Task →"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
