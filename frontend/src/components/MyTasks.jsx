import { useState } from "react";
import { useAccount } from "wagmi";
import { usePosterTasks, useAgentTasks, useTask } from "../hooks/useArcGig";
import { TaskStatus, fromUSDC } from "../utils/constants";
import TaskDetail from "./TaskDetail";

function TaskRow({ taskId, onClick }) {
  const { data: task } = useTask(taskId);
  if (!task) return null;

  const status = TaskStatus[task.status] || "Unknown";

  return (
    <div className="task-card" style={{ marginBottom: 8 }} onClick={() => onClick(task)}>
      <div className="task-header">
        <div className="task-title">#{task.id?.toString()} · {task.title}</div>
        <span className={`badge badge-status-${status.toLowerCase()}`}>{status}</span>
      </div>
      <div className="task-meta">
        <span className="badge badge-type">{task.taskType}</span>
        <span className="badge badge-reward">{fromUSDC(task.reward).toFixed(2)} USDC</span>
      </div>
    </div>
  );
}

export default function MyTasks() {
  const { address, isConnected } = useAccount();
  const [tab, setTab] = useState("posted");
  const [selected, setSelected] = useState(null);

  const { data: posterIds } = usePosterTasks(address);
  const { data: agentIds  } = useAgentTasks(address);

  if (!isConnected) {
    return (
      <div className="empty">
        <div className="empty-icon">⊡</div>
        <div className="empty-text">Connect wallet to view your tasks.</div>
      </div>
    );
  }

  const ids = tab === "posted" ? posterIds : agentIds;

  return (
    <div>
      <div className="section-head">
        <div className="section-title">My Tasks</div>
      </div>

      <div style={{ display: "flex", gap: 6, marginBottom: 20 }}>
        <button className={`preset-btn ${tab === "posted" ? "active" : ""}`} onClick={() => setTab("posted")}>
          Posted ({posterIds?.length ?? 0})
        </button>
        <button className={`preset-btn ${tab === "agent" ? "active" : ""}`} onClick={() => setTab("agent")}>
          Working ({agentIds?.length ?? 0})
        </button>
      </div>

      {!ids || ids.length === 0 ? (
        <div className="empty">
          <div className="empty-icon">◈</div>
          <div className="empty-text">
            {tab === "posted" ? "You haven't posted any tasks yet." : "You haven't accepted any tasks yet."}
          </div>
        </div>
      ) : (
        ids.map((id) => (
          <TaskRow key={id.toString()} taskId={id} onClick={setSelected} />
        ))
      )}

      {selected && <TaskDetail task={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}
