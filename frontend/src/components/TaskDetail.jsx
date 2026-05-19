import { useState, useEffect } from "react";
import { useAccount } from "wagmi";
import {
  useTimeRemaining,
  useApproveResult,
  useDisputeResult,
  useClaimTimeout,
  useCancelTask,
} from "../hooks/useArcGig";
import { TaskStatus, fromUSDC, CONTRACTS } from "../utils/constants";
import { useToast } from "./Toast";

function CountdownTimer({ taskId, timeoutSeconds, acceptedAt }) {
  const { data: remaining } = useTimeRemaining(taskId);
  const [display, setDisplay] = useState("");

  useEffect(() => {
    if (remaining === undefined) return;
    const secs = Number(remaining);
    if (secs <= 0) {
      setDisplay("EXPIRED");
      return;
    }
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    const s = secs % 60;
    setDisplay(
      h > 0
        ? `${h}h ${m}m ${s}s`
        : `${m}m ${s}s`
    );
  }, [remaining]);

  const isUrgent = remaining !== undefined && Number(remaining) < 60;

  return (
    <span className={`timer ${isUrgent ? "urgent" : ""}`}>
      ⏱ {display || "—"}
    </span>
  );
}

export default function TaskDetail({ task, onClose }) {
  const { address } = useAccount();
  const { showToast } = useToast();
  const [resultCID, setResultCID] = useState("");

  const { approve,  isPending: isApproving  } = useApproveResult();
  const { dispute,  isPending: isDisputing  } = useDisputeResult();
  const { claim,    isPending: isClaiming   } = useClaimTimeout();
  const { cancel,   isPending: isCancelling } = useCancelTask();

  if (!task) return null;

  const isPoster = address?.toLowerCase() === task.poster?.toLowerCase();
  const isAgent  = address?.toLowerCase() === task.agent?.toLowerCase();
  const status   = TaskStatus[task.status] || "Unknown";

  const scanUrl = `https://testnet.arcscan.app/address/${CONTRACTS.ARCGIG}`;

  const doAction = async (fn, msg) => {
    try {
      showToast(msg + "…", "loading");
      await fn();
      showToast("Done!", "success");
      onClose();
    } catch (err) {
      showToast(err.shortMessage || "Transaction failed", "error");
    }
  };

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <div>
            <div style={{ fontFamily: "var(--font-disp)", fontSize: 18, fontWeight: 800 }}>
              {task.title}
            </div>
            <div style={{ fontSize: 11, color: "var(--text-dim)", marginTop: 4 }}>
              Task #{task.id?.toString()} ·{" "}
              <a href={scanUrl} target="_blank" rel="noreferrer" style={{ color: "var(--teal)" }}>
                View on ArcScan ↗
              </a>
            </div>
          </div>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>

        {/* Status + Timer */}
        <div style={{ display: "flex", gap: 8, marginBottom: 16, alignItems: "center" }}>
          <span className={`badge badge-status-${status.toLowerCase()}`}>{status}</span>
          <span className="badge badge-reward">{fromUSDC(task.reward).toFixed(2)} USDC reward</span>
          <span className="badge badge-type">{task.taskType}</span>
          {task.status === 1 && (
            <CountdownTimer
              taskId={task.id}
              timeoutSeconds={task.timeoutSeconds}
              acceptedAt={task.acceptedAt}
            />
          )}
        </div>

        {/* Description */}
        <div style={{
          background: "var(--bg2)",
          border: "1px solid var(--border)",
          borderRadius: "var(--radius)",
          padding: 14,
          marginBottom: 16,
          fontSize: 13,
          lineHeight: 1.7,
          color: "var(--text-sec)",
        }}>
          {task.description}
        </div>

        {/* Info rows */}
        <div className="info-row">
          <span className="info-key">Poster</span>
          <span className="info-val mono">{task.poster?.slice(0,6)}…{task.poster?.slice(-4)}</span>
        </div>
        {task.agent && task.agent !== "0x0000000000000000000000000000000000000000" && (
          <div className="info-row">
            <span className="info-key">Agent</span>
            <span className="info-val mono">{task.agent?.slice(0,6)}…{task.agent?.slice(-4)}</span>
          </div>
        )}
        <div className="info-row">
          <span className="info-key">SLA Timeout</span>
          <span className="info-val">{Math.round(task.timeoutSeconds / 60)} minutes</span>
        </div>
        <div className="info-row">
          <span className="info-key">Agent Stake</span>
          <span className="info-val">{fromUSDC(task.agentStake || 0).toFixed(2)} USDC</span>
        </div>
        {task.resultCID && (
          <div className="info-row">
            <span className="info-key">Result CID</span>
            <span className="info-val mono" style={{ wordBreak: "break-all", maxWidth: 300 }}>
              {task.resultCID}
            </span>
          </div>
        )}

        {/* Actions */}
        <div className="action-row">
          {/* Poster: Approve or Dispute result */}
          {isPoster && task.status === 2 && (
            <>
              <button className="btn btn-green btn-sm" onClick={() => doAction(() => approve(task.id), "Approving result")}>
                {isApproving ? "Approving…" : "✓ Approve & Pay"}
              </button>
              <button className="btn btn-danger btn-sm" onClick={() => doAction(() => dispute(task.id), "Disputing")}>
                {isDisputing ? "Disputing…" : "✗ Dispute"}
              </button>
            </>
          )}

          {/* Poster: Cancel open task */}
          {isPoster && task.status === 0 && (
            <button className="btn btn-danger btn-sm" onClick={() => doAction(() => cancel(task.id), "Cancelling")}>
              {isCancelling ? "Cancelling…" : "Cancel Task"}
            </button>
          )}

          {/* Anyone: Claim timeout */}
          {task.status === 1 && (
            <button className="btn btn-warn btn-sm" onClick={() => doAction(() => claim(task.id), "Claiming timeout")}>
              {isClaiming ? "Claiming…" : "⚡ Claim Timeout"}
            </button>
          )}

          <button className="btn btn-secondary btn-sm" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
}
