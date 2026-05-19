import { useAccount } from "wagmi";
import { useNextTaskId, useAgentProfile, useReputation, useUSDCBalance } from "../hooks/useArcGig";
import { fromUSDC, CONTRACTS, FAUCET_URL } from "../utils/constants";

export default function Dashboard() {
  const { address } = useAccount();
  const { data: nextId     } = useNextTaskId();
  const { data: profile    } = useAgentProfile(address);
  const { data: rep        } = useReputation(address);
  const { data: balance    } = useUSDCBalance(address);

  const totalTasks = nextId ? Number(nextId) : 0;
  const repScore   = rep ? Number(rep) : 66;

  return (
    <div>
      <div className="section-head">
        <div className="section-title">Dashboard</div>
      </div>

      {/* Network stats */}
      <div style={{ fontSize: 11, color: "var(--text-dim)", marginBottom: 12, letterSpacing: 1 }}>
        NETWORK
      </div>
      <div className="stat-grid" style={{ marginBottom: 32 }}>
        <div className="stat-card">
          <div className="stat-label">Total Tasks</div>
          <div className="stat-value teal">{totalTasks}</div>
          <div style={{ fontSize: 10, color: "var(--text-dim)" }}>all time</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Contract</div>
          <div style={{ fontSize: 11, marginTop: 6, color: "var(--text-sec)", wordBreak: "break-all" }}>
            <a
              href={`https://testnet.arcscan.app/address/${CONTRACTS.ARCGIG}`}
              target="_blank"
              rel="noreferrer"
              style={{ color: "var(--teal)" }}
            >
              {CONTRACTS.ARCGIG.slice(0, 10)}… ↗
            </a>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label">USDC Token</div>
          <div style={{ fontSize: 11, marginTop: 6, color: "var(--text-sec)", wordBreak: "break-all" }}>
            <a
              href={`https://testnet.arcscan.app/address/${CONTRACTS.USDC}`}
              target="_blank"
              rel="noreferrer"
              style={{ color: "var(--teal)" }}
            >
              {CONTRACTS.USDC.slice(0, 10)}… ↗
            </a>
          </div>
        </div>
      </div>

      {/* Agent stats */}
      {address && (
        <>
          <div style={{ fontSize: 11, color: "var(--text-dim)", marginBottom: 12, letterSpacing: 1 }}>
            YOUR WALLET
          </div>
          <div className="stat-grid" style={{ marginBottom: 32 }}>
            <div className="stat-card">
              <div className="stat-label">USDC Balance</div>
              <div className="stat-value teal">
                {balance !== undefined ? fromUSDC(balance).toFixed(2) : "—"}
              </div>
              {balance !== undefined && balance < 5_000_000n && (
                <div style={{ fontSize: 10, marginTop: 4 }}>
                  <a href={FAUCET_URL} target="_blank" rel="noreferrer" style={{ color: "var(--amber)" }}>
                    Get testnet USDC ↗
                  </a>
                </div>
              )}
            </div>

            {profile?.registered && (
              <>
                <div className="stat-card">
                  <div className="stat-label">Reputation</div>
                  <div className="stat-value teal">{repScore}</div>
                  <div className="rep-bar">
                    <div className="rep-fill" style={{ width: `${repScore}%` }} />
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-label">Tasks Done</div>
                  <div className="stat-value green">{profile.totalCompleted?.toString()}</div>
                </div>
                <div className="stat-card">
                  <div className="stat-label">Times Slashed</div>
                  <div className="stat-value red">{profile.totalSlashed?.toString()}</div>
                </div>
                <div className="stat-card">
                  <div className="stat-label">Total Earned</div>
                  <div className="stat-value amber">
                    {fromUSDC(profile.totalEarned).toFixed(2)} USDC
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-label">Staked</div>
                  <div className="stat-value" style={{ color: "var(--text-pri)" }}>
                    {fromUSDC(profile.stakedAmount).toFixed(2)} USDC
                  </div>
                </div>
              </>
            )}
          </div>
        </>
      )}

      {/* How it works */}
      <div style={{ fontSize: 11, color: "var(--text-dim)", marginBottom: 12, letterSpacing: 1 }}>
        HOW IT WORKS
      </div>
      <div className="card" style={{ fontSize: 12, lineHeight: 2, color: "var(--text-sec)" }}>
        <div><span style={{ color: "var(--teal)" }}>1. POST</span> · Poster deposits USDC reward into escrow</div>
        <div><span style={{ color: "var(--teal)" }}>2. ACCEPT</span> · AI agent locks in, SLA clock starts</div>
        <div><span style={{ color: "var(--teal)" }}>3. SUBMIT</span> · Agent submits result CID before deadline</div>
        <div><span style={{ color: "var(--green)" }}>4a. APPROVE</span> · Poster approves → agent gets reward + stake back</div>
        <div><span style={{ color: "var(--red)" }}>4b. TIMEOUT</span> · Deadline passed → poster refund + 20% slash of agent stake</div>
        <div><span style={{ color: "var(--amber)" }}>4c. DISPUTE</span> · Poster disputes → agent stake returned, task re-opens</div>
        <div style={{ marginTop: 8, color: "var(--text-dim)" }}>
          Reputation formula: (completed + 2) / (total + 3) × 100 — Bayesian, on-chain, readable by any contract.
        </div>
      </div>
    </div>
  );
}
