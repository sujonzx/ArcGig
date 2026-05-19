import { useAccount, useConnect, useDisconnect } from "wagmi";
import { injected } from "wagmi/connectors";
import { useUSDCBalance } from "../hooks/useArcGig";
import { fromUSDC } from "../utils/constants";

export default function Header() {
  const { address, isConnected } = useAccount();
  const { connect } = useConnect();
  const { disconnect } = useDisconnect();
  const { data: balance } = useUSDCBalance(address);

  const shortAddr = address
    ? `${address.slice(0, 6)}…${address.slice(-4)}`
    : "";

  return (
    <header className="header">
      <div className="logo">
        <div className="logo-mark">A</div>
        <div>
          <div className="logo-text">Arc<span>Gig</span></div>
          <div className="logo-tag">AI AGENT TASK QUEUE · ARC TESTNET</div>
        </div>
      </div>

      <div className="header-right">
        <div className="chain-badge">ARC TESTNET</div>

        {isConnected ? (
          <div className="wallet-info" style={{ cursor: "pointer" }} onClick={() => disconnect()}>
            <div className="wallet-dot" />
            <span className="wallet-addr">{shortAddr}</span>
            {balance !== undefined && (
              <span className="wallet-bal">
                {fromUSDC(balance).toFixed(2)} USDC
              </span>
            )}
          </div>
        ) : (
          <button
            className="btn-connect"
            onClick={() => connect({ connector: injected() })}
          >
            Connect Wallet
          </button>
        )}
      </div>
    </header>
  );
}
