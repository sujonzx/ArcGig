// ─── Arc Testnet Configuration ────────────────────────────────────────────────

export const ARC_TESTNET = {
  id: 1116,  // Arc Testnet chain ID — verify at https://docs.arc.network
  name: "Arc Testnet",
  nativeCurrency: {
    name: "USDC",
    symbol: "USDC",
    decimals: 6,
  },
  rpcUrls: {
    default: { http: ["https://rpc.testnet.arc.network"] },
    public:  { http: ["https://rpc.testnet.arc.network"] },
  },
  blockExplorers: {
    default: {
      name: "ArcScan",
      url: "https://testnet.arcscan.app",
    },
  },
  testnet: true,
};

// ─── Contract Addresses ────────────────────────────────────────────────────────
// Replace these after deployment

export const CONTRACTS = {
  // Deploy ArcGig.sol and paste the address here
  ARCGIG: "0x0000000000000000000000000000000000000000",

  // USDC on Arc Testnet — get from https://docs.arc.network or faucet.circle.com
  USDC: "0x1c7D4B196Cb0C7B01d743Fbc6116a902379C7238", // placeholder — update after checking docs
};

// ─── USDC Decimals ────────────────────────────────────────────────────────────

export const USDC_DECIMALS = 6;

export const toUSDC = (amount) => BigInt(Math.round(Number(amount) * 10 ** USDC_DECIMALS));
export const fromUSDC = (raw) => Number(raw) / 10 ** USDC_DECIMALS;

// ─── Task Status Enum ─────────────────────────────────────────────────────────

export const TaskStatus = {
  0: "Open",
  1: "Accepted",
  2: "Completed",
  3: "Approved",
  4: "Disputed",
  5: "Cancelled",
  6: "Slashed",
};

export const StatusColor = {
  Open:      "#22c55e",
  Accepted:  "#f59e0b",
  Completed: "#3b82f6",
  Approved:  "#10b981",
  Disputed:  "#ef4444",
  Cancelled: "#6b7280",
  Slashed:   "#dc2626",
};

// ─── Task Types ───────────────────────────────────────────────────────────────

export const TASK_TYPES = [
  { value: "summarize", label: "Summarize",   emoji: "📝" },
  { value: "translate", label: "Translate",   emoji: "🌐" },
  { value: "code",      label: "Code",        emoji: "💻" },
  { value: "analyze",   label: "Analyze",     emoji: "🔍" },
  { value: "custom",    label: "Custom",      emoji: "⚙️" },
];

// ─── Timeout Presets ──────────────────────────────────────────────────────────

export const TIMEOUT_PRESETS = [
  { label: "1 min",   value: 60 },
  { label: "5 min",   value: 300 },
  { label: "15 min",  value: 900 },
  { label: "1 hour",  value: 3600 },
  { label: "6 hours", value: 21600 },
  { label: "1 day",   value: 86400 },
];

// ─── Faucet URL ───────────────────────────────────────────────────────────────

export const FAUCET_URL = "https://faucet.circle.com/";
