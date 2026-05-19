// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title ArcGig
 * @notice Decentralized AI agent task queue on Arc Testnet.
 *         Task posters escrow USDC. Agents accept & complete tasks.
 *         Timeout → poster refund + agent stake slash.
 *         Reputation tracked on-chain with Bayesian scoring.
 *
 * @dev Gas token on Arc is USDC (ERC-20 at USDC_ADDRESS).
 *      All amounts are in USDC (6 decimals).
 */

interface IERC20 {
    function transferFrom(address from, address to, uint256 amount) external returns (bool);
    function transfer(address to, uint256 amount) external returns (bool);
    function allowance(address owner, address spender) external view returns (uint256);
    function balanceOf(address account) external view returns (uint256);
}

contract ArcGig {

    // ─── Types ────────────────────────────────────────────────────────────────

    enum TaskStatus {
        Open,        // posted, awaiting agent
        Accepted,    // agent locked in, working
        Completed,   // agent submitted result, awaiting poster review
        Approved,    // poster approved, payment released
        Disputed,    // poster rejected result
        Cancelled,   // poster cancelled before acceptance
        Slashed      // agent missed deadline
    }

    struct Task {
        uint64  id;
        address poster;
        address agent;
        uint96  reward;          // USDC reward (6 decimals)
        uint96  agentStake;      // agent stake locked (6 decimals)
        uint32  timeoutSeconds;  // SLA window in seconds
        uint64  acceptedAt;      // timestamp when agent accepted
        TaskStatus status;
        string  title;
        string  description;
        string  resultCID;       // IPFS CID of result (off-chain)
        string  taskType;        // "summarize" | "translate" | "code" | "analyze" | "custom"
    }

    struct AgentProfile {
        uint64  totalCompleted;
        uint64  totalSlashed;
        uint96  totalEarned;     // lifetime USDC earned
        uint96  stakedAmount;    // current locked stake
        bool    registered;
    }

    // ─── State ────────────────────────────────────────────────────────────────

    IERC20 public immutable usdc;

    uint64  public nextTaskId;
    uint96  public constant MIN_REWARD       = 1e6;   // 1 USDC
    uint96  public constant MIN_AGENT_STAKE  = 5e6;   // 5 USDC
    uint96  public constant SLASH_PERCENT    = 20;    // 20% of stake slashed to poster
    uint32  public constant MIN_TIMEOUT      = 60;    // 1 minute minimum SLA

    mapping(uint64 => Task)          public tasks;
    mapping(address => AgentProfile) public agents;
    mapping(address => uint64[])     public posterTasks;
    mapping(address => uint64[])     public agentTasks;

    uint64[] public openTaskIds;  // gas-heavy but useful for small testnet

    // ─── Events ───────────────────────────────────────────────────────────────

    event TaskPosted     (uint64 indexed id, address indexed poster, uint96 reward, string taskType);
    event TaskAccepted   (uint64 indexed id, address indexed agent, uint64 deadline);
    event ResultSubmitted(uint64 indexed id, address indexed agent, string resultCID);
    event TaskApproved   (uint64 indexed id, address indexed poster, uint96 agentPaid);
    event TaskDisputed   (uint64 indexed id, address indexed poster);
    event TaskSlashed    (uint64 indexed id, address indexed caller, uint96 posterRefund, uint96 slashAmount);
    event TaskCancelled  (uint64 indexed id, address indexed poster);
    event AgentRegistered(address indexed agent);

    // ─── Constructor ──────────────────────────────────────────────────────────

    /// @param _usdc USDC contract address on Arc Testnet
    constructor(address _usdc) {
        usdc = IERC20(_usdc);
    }

    // ─── Poster Actions ───────────────────────────────────────────────────────

    /**
     * @notice Post a new task with USDC reward escrowed.
     * @param title          Short task title
     * @param description    Full task description / prompt for agent
     * @param taskType       One of: summarize, translate, code, analyze, custom
     * @param reward         USDC amount (6 decimals)
     * @param timeoutSeconds SLA window — how long agent has after accepting
     */
    function postTask(
        string calldata title,
        string calldata description,
        string calldata taskType,
        uint96  reward,
        uint32  timeoutSeconds
    ) external returns (uint64 taskId) {
        require(reward >= MIN_REWARD, "Reward too low");
        require(timeoutSeconds >= MIN_TIMEOUT, "Timeout too short");
        require(bytes(title).length > 0, "Empty title");

        require(usdc.transferFrom(msg.sender, address(this), reward), "USDC transfer failed");

        taskId = nextTaskId++;
        tasks[taskId] = Task({
            id:             taskId,
            poster:         msg.sender,
            agent:          address(0),
            reward:         reward,
            agentStake:     0,
            timeoutSeconds: timeoutSeconds,
            acceptedAt:     0,
            status:         TaskStatus.Open,
            title:          title,
            description:    description,
            resultCID:      "",
            taskType:       taskType
        });

        posterTasks[msg.sender].push(taskId);
        openTaskIds.push(taskId);

        emit TaskPosted(taskId, msg.sender, reward, taskType);
    }

    /**
     * @notice Approve the agent's submitted result and release payment.
     */
    function approveResult(uint64 taskId) external {
        Task storage t = tasks[taskId];
        require(msg.sender == t.poster, "Not poster");
        require(t.status == TaskStatus.Completed, "Not completed");

        t.status = TaskStatus.Approved;

        // Release reward + return agent's stake
        uint96 agentPayout = t.reward + t.agentStake;
        require(usdc.transfer(t.agent, agentPayout), "Transfer failed");

        // Update agent reputation
        AgentProfile storage ap = agents[t.agent];
        ap.totalCompleted++;
        ap.totalEarned += t.reward;
        ap.stakedAmount -= t.agentStake;

        emit TaskApproved(taskId, msg.sender, agentPayout);
    }

    /**
     * @notice Dispute the result — task re-opens for another agent.
     * @dev In v1 the poster's USDC stays locked. A simple re-open mechanism.
     */
    function disputeResult(uint64 taskId) external {
        Task storage t = tasks[taskId];
        require(msg.sender == t.poster, "Not poster");
        require(t.status == TaskStatus.Completed, "Not completed");

        // Return agent stake, reset task to Open
        AgentProfile storage ap = agents[t.agent];
        ap.stakedAmount -= t.agentStake;
        require(usdc.transfer(t.agent, t.agentStake), "Stake return failed");

        t.status    = TaskStatus.Open;
        t.agent     = address(0);
        t.agentStake = 0;
        t.acceptedAt = 0;
        t.resultCID = "";
        openTaskIds.push(taskId);

        emit TaskDisputed(taskId, msg.sender);
    }

    /**
     * @notice Cancel an open (not yet accepted) task and reclaim reward.
     */
    function cancelTask(uint64 taskId) external {
        Task storage t = tasks[taskId];
        require(msg.sender == t.poster, "Not poster");
        require(t.status == TaskStatus.Open, "Not cancellable");

        t.status = TaskStatus.Cancelled;
        _removeFromOpen(taskId);

        require(usdc.transfer(msg.sender, t.reward), "Refund failed");
        emit TaskCancelled(taskId, msg.sender);
    }

    // ─── Agent Actions ────────────────────────────────────────────────────────

    /**
     * @notice Register as an agent by staking USDC.
     * @param stakeAmount Must be >= MIN_AGENT_STAKE
     */
    function registerAgent(uint96 stakeAmount) external {
        require(stakeAmount >= MIN_AGENT_STAKE, "Stake too low");
        require(!agents[msg.sender].registered, "Already registered");

        require(usdc.transferFrom(msg.sender, address(this), stakeAmount), "Stake transfer failed");

        agents[msg.sender] = AgentProfile({
            totalCompleted: 0,
            totalSlashed:   0,
            totalEarned:    0,
            stakedAmount:   stakeAmount,
            registered:     true
        });

        emit AgentRegistered(msg.sender);
    }

    /**
     * @notice Accept an open task. Locks agent into the SLA window.
     */
    function acceptTask(uint64 taskId) external {
        Task storage t = tasks[taskId];
        require(t.status == TaskStatus.Open, "Not open");
        require(t.poster != msg.sender, "Cannot self-assign");

        AgentProfile storage ap = agents[msg.sender];
        require(ap.registered, "Not registered agent");
        require(ap.stakedAmount >= MIN_AGENT_STAKE, "Insufficient stake");

        t.status     = TaskStatus.Accepted;
        t.agent      = msg.sender;
        t.agentStake = ap.stakedAmount;
        t.acceptedAt = uint64(block.timestamp);

        agentTasks[msg.sender].push(taskId);
        _removeFromOpen(taskId);

        uint64 deadline = uint64(block.timestamp) + t.timeoutSeconds;
        emit TaskAccepted(taskId, msg.sender, deadline);
    }

    /**
     * @notice Submit result CID (IPFS hash of completed work).
     * @param resultCID IPFS CID string pointing to the agent's output
     */
    function submitResult(uint64 taskId, string calldata resultCID) external {
        Task storage t = tasks[taskId];
        require(msg.sender == t.agent, "Not assigned agent");
        require(t.status == TaskStatus.Accepted, "Not in accepted state");
        require(
            block.timestamp <= t.acceptedAt + t.timeoutSeconds,
            "SLA deadline passed"
        );
        require(bytes(resultCID).length > 0, "Empty result CID");

        t.status    = TaskStatus.Completed;
        t.resultCID = resultCID;

        emit ResultSubmitted(taskId, msg.sender, resultCID);
    }

    // ─── Enforcement ──────────────────────────────────────────────────────────

    /**
     * @notice Anyone can trigger a slash after the SLA deadline passes.
     *         Poster gets reward back + SLASH_PERCENT of agent stake.
     *         Remaining stake returns to agent.
     */
    function claimTimeout(uint64 taskId) external {
        Task storage t = tasks[taskId];
        require(t.status == TaskStatus.Accepted, "Not active");
        require(
            block.timestamp > t.acceptedAt + t.timeoutSeconds,
            "Deadline not reached"
        );

        t.status = TaskStatus.Slashed;

        uint96 slashAmount   = (t.agentStake * SLASH_PERCENT) / 100;
        uint96 returnToAgent = t.agentStake - slashAmount;

        AgentProfile storage ap = agents[t.agent];
        ap.totalSlashed++;
        ap.stakedAmount -= t.agentStake;

        // Poster gets reward + slash
        require(usdc.transfer(t.poster, t.reward + slashAmount), "Poster transfer failed");
        // Agent gets remaining stake back
        if (returnToAgent > 0) {
            require(usdc.transfer(t.agent, returnToAgent), "Agent return failed");
        }

        emit TaskSlashed(taskId, msg.sender, t.reward + slashAmount, slashAmount);
    }

    // ─── View Functions ───────────────────────────────────────────────────────

    /**
     * @notice Bayesian reputation score (0–100).
     *         Formula: (completed + 2) / (total + 3) * 100
     */
    function reputationScore(address agent) external view returns (uint256) {
        AgentProfile storage ap = agents[agent];
        uint256 total = ap.totalCompleted + ap.totalSlashed;
        return ((ap.totalCompleted + 2) * 100) / (total + 3);
    }

    function getOpenTasks() external view returns (uint64[] memory) {
        return openTaskIds;
    }

    function getPosterTasks(address poster) external view returns (uint64[] memory) {
        return posterTasks[poster];
    }

    function getAgentTasks(address agent) external view returns (uint64[] memory) {
        return agentTasks[agent];
    }

    function getTask(uint64 taskId) external view returns (Task memory) {
        return tasks[taskId];
    }

    function timeRemaining(uint64 taskId) external view returns (int256) {
        Task storage t = tasks[taskId];
        if (t.status != TaskStatus.Accepted) return 0;
        return int256(uint256(t.acceptedAt + t.timeoutSeconds)) - int256(block.timestamp);
    }

    // ─── Internal ─────────────────────────────────────────────────────────────

    function _removeFromOpen(uint64 taskId) internal {
        uint256 len = openTaskIds.length;
        for (uint256 i = 0; i < len; i++) {
            if (openTaskIds[i] == taskId) {
                openTaskIds[i] = openTaskIds[len - 1];
                openTaskIds.pop();
                break;
            }
        }
    }
}
