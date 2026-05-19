import { useState } from "react";
import { useAccount } from "wagmi";
import { useOpenTasks, useTask } from "../hooks/useArcGig";
import { TaskStatus, StatusColor, TASK_TYPES, fromUSDC } from "../utils/constants";
import TaskDetail from "./TaskDetail";

function TaskCardItem({ taskId, onClick }) {
  const { data: task } = useTask(taskId);

  if (!task) return (
    <div className="task-card" style={{ opacity: 0.4 }}>
      <div style={{ color: "var(--text-dim)", fontSize: 12 }}>Loading #{taskId.toString()}…</div>
    </div>
  );

  const status = TaskStatus[task.status] || "Unknown";
  const typeInfo = TASK_TYPES.find((t) => t.value === task.taskType) || { emoji: "⚙️" };

  return (
    <div
      className={`task-card status-${status.toLowerCase()}`}
      onClick={() => onClick(task)}
    >
      <div className="task-header">
        <div className="task-title">{task.title}</div>
        <div className="task-id">#{taskId.toString()}</div>
      </div>

      <div className="task-desc">{task.description}</div>

      <div className="task-meta">
        <span className="badge badge-type">{typeInfo.emoji} {task.taskType}</span>
        <span className="badge badge-reward">{fromUSDC(task.reward).toFixed(2)} USDC</span>
        <span className={`badge badge-status-${status.toLowerCase()}`}>{status}</span>
        {task.timeoutSeconds && (
          <span style={{ fontSize: 10, color: "var(--text-dim)", marginLeft: "auto" }}>
            SLA: {formatTimeout(task.timeoutSeconds)}
          </span>
        )}
      </div>
    </div>
  );
}

function formatTimeout(secs) {
  if (secs < 3600) return `${Math.round(secs / 60)}m`;
  if (secs < 86400) return `${Math.round(secs / 3600)}h`;
  return `${Math.round(secs / 86400)}d`;
}

export default function TaskBoard() {
  const { data: openIds, isLoading } = useOpenTasks();
  const [selected, setSelected] = useState(null);
  const [filter, setFilter] = useState("all");

  return (
    <div>
      <div className="section-head">
        <div className="section-title">Task Board</div>
        <span className="section-count">{openIds?.length ?? 0} open</span>
      </div>

      {/* Type filter */}
      <div style={{ display: "flex", gap: 6, marginBottom: 20, flexWrap: "wrap" }}>
        <button
          className={`preset-btn ${filter === "all" ? "active" : ""}`}
          onClick={() => setFilter("all")}
        >
          All
        </button>
        {TASK_TYPES.map((t) => (
          <button
            key={t.value}
            className={`preset-btn ${filter === t.value ? "active" : ""}`}
            onClick={() => setFilter(t.value)}
          >
            {t.emoji} {t.label}
          </button>
        ))}
      </div>

      {isLoading && (
        <div className="empty">
          <div className="empty-icon">◌</div>
          <div className="empty-text">Loading tasks from chain…</div>
        </div>
      )}

      {!isLoading && (!openIds || openIds.length === 0) && (
        <div className="empty">
          <div className="empty-icon">◈</div>
          <div className="empty-text">No open tasks. Be the first to post one.</div>
        </div>
      )}

      <div className="card-grid">
        {openIds?.map((id) => (
          <FilteredCard
            key={id.toString()}
            taskId={id}
            filter={filter}
            onClick={setSelected}
          />
        ))}
      </div>

      {selected && (
        <TaskDetail task={selected} onClose={() => setSelected(null)} />
      )}
    </div>
  );
}

function FilteredCard({ taskId, filter, onClick }) {
  const { data: task } = useTask(taskId);
  if (!task) return null;
  if (filter !== "all" && task.taskType !== filter) return null;
  return <TaskCardItem taskId={taskId} onClick={onClick} />;
}
