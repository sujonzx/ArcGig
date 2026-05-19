import { useState } from "react";
import { WagmiProvider, createConfig, http } from "wagmi";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { injected } from "wagmi/connectors";
import { ARC_TESTNET } from "./utils/constants";
import Dashboard from "./components/Dashboard";
import PostTask from "./components/PostTask";
import TaskBoard from "./components/TaskBoard";
import AgentPanel from "./components/AgentPanel";
import MyTasks from "./components/MyTasks";
import Header from "./components/Header";
import "./App.css";

// ─── Wagmi Config ─────────────────────────────────────────────────────────────

const config = createConfig({
  chains: [ARC_TESTNET],
  connectors: [injected()],
  transports: {
    [ARC_TESTNET.id]: http(),
  },
});

const queryClient = new QueryClient();

// ─── App ──────────────────────────────────────────────────────────────────────

export default function App() {
  const [activeTab, setActiveTab] = useState("board");

  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>
        <div className="app">
          <Header />
          <nav className="tab-nav">
            {[
              { id: "board",  label: "Task Board",   icon: "◈" },
              { id: "post",   label: "Post Task",     icon: "+" },
              { id: "agent",  label: "Agent Panel",   icon: "◎" },
              { id: "mine",   label: "My Tasks",      icon: "⊡" },
              { id: "stats",  label: "Dashboard",     icon: "≡" },
            ].map((tab) => (
              <button
                key={tab.id}
                className={`tab-btn ${activeTab === tab.id ? "active" : ""}`}
                onClick={() => setActiveTab(tab.id)}
              >
                <span className="tab-icon">{tab.icon}</span>
                <span className="tab-label">{tab.label}</span>
              </button>
            ))}
          </nav>

          <main className="main-content">
            {activeTab === "board"  && <TaskBoard />}
            {activeTab === "post"   && <PostTask onSuccess={() => setActiveTab("board")} />}
            {activeTab === "agent"  && <AgentPanel />}
            {activeTab === "mine"   && <MyTasks onNavigate={setActiveTab} />}
            {activeTab === "stats"  && <Dashboard />}
          </main>

          <footer className="footer">
            <span>ArcGig · AI Agent Task Queue</span>
            <a href="https://testnet.arcscan.app" target="_blank" rel="noreferrer">ArcScan ↗</a>
            <a href="https://faucet.circle.com" target="_blank" rel="noreferrer">Get USDC ↗</a>
            <a href="https://docs.arc.network" target="_blank" rel="noreferrer">Docs ↗</a>
          </footer>
        </div>
      </QueryClientProvider>
    </WagmiProvider>
  );
}
