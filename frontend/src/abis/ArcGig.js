export const ARCGIG_ABI = [
  // Events
  {
    type: "event",
    name: "TaskPosted",
    inputs: [
      { name: "id", type: "uint64", indexed: true },
      { name: "poster", type: "address", indexed: true },
      { name: "reward", type: "uint96" },
      { name: "taskType", type: "string" }
    ]
  },
  {
    type: "event",
    name: "TaskAccepted",
    inputs: [
      { name: "id", type: "uint64", indexed: true },
      { name: "agent", type: "address", indexed: true },
      { name: "deadline", type: "uint64" }
    ]
  },
  {
    type: "event",
    name: "ResultSubmitted",
    inputs: [
      { name: "id", type: "uint64", indexed: true },
      { name: "agent", type: "address", indexed: true },
      { name: "resultCID", type: "string" }
    ]
  },
  {
    type: "event",
    name: "TaskApproved",
    inputs: [
      { name: "id", type: "uint64", indexed: true },
      { name: "poster", type: "address", indexed: true },
      { name: "agentPaid", type: "uint96" }
    ]
  },
  {
    type: "event",
    name: "TaskSlashed",
    inputs: [
      { name: "id", type: "uint64", indexed: true },
      { name: "caller", type: "address", indexed: true },
      { name: "posterRefund", type: "uint96" },
      { name: "slashAmount", type: "uint96" }
    ]
  },
  // Write functions
  {
    type: "function",
    name: "postTask",
    stateMutability: "nonpayable",
    inputs: [
      { name: "title", type: "string" },
      { name: "description", type: "string" },
      { name: "taskType", type: "string" },
      { name: "reward", type: "uint96" },
      { name: "timeoutSeconds", type: "uint32" }
    ],
    outputs: [{ name: "taskId", type: "uint64" }]
  },
  {
    type: "function",
    name: "approveResult",
    stateMutability: "nonpayable",
    inputs: [{ name: "taskId", type: "uint64" }],
    outputs: []
  },
  {
    type: "function",
    name: "disputeResult",
    stateMutability: "nonpayable",
    inputs: [{ name: "taskId", type: "uint64" }],
    outputs: []
  },
  {
    type: "function",
    name: "cancelTask",
    stateMutability: "nonpayable",
    inputs: [{ name: "taskId", type: "uint64" }],
    outputs: []
  },
  {
    type: "function",
    name: "registerAgent",
    stateMutability: "nonpayable",
    inputs: [{ name: "stakeAmount", type: "uint96" }],
    outputs: []
  },
  {
    type: "function",
    name: "acceptTask",
    stateMutability: "nonpayable",
    inputs: [{ name: "taskId", type: "uint64" }],
    outputs: []
  },
  {
    type: "function",
    name: "submitResult",
    stateMutability: "nonpayable",
    inputs: [
      { name: "taskId", type: "uint64" },
      { name: "resultCID", type: "string" }
    ],
    outputs: []
  },
  {
    type: "function",
    name: "claimTimeout",
    stateMutability: "nonpayable",
    inputs: [{ name: "taskId", type: "uint64" }],
    outputs: []
  },
  // Read functions
  {
    type: "function",
    name: "reputationScore",
    stateMutability: "view",
    inputs: [{ name: "agent", type: "address" }],
    outputs: [{ type: "uint256" }]
  },
  {
    type: "function",
    name: "getOpenTasks",
    stateMutability: "view",
    inputs: [],
    outputs: [{ type: "uint64[]" }]
  },
  {
    type: "function",
    name: "getPosterTasks",
    stateMutability: "view",
    inputs: [{ name: "poster", type: "address" }],
    outputs: [{ type: "uint64[]" }]
  },
  {
    type: "function",
    name: "getAgentTasks",
    stateMutability: "view",
    inputs: [{ name: "agent", type: "address" }],
    outputs: [{ type: "uint64[]" }]
  },
  {
    type: "function",
    name: "getTask",
    stateMutability: "view",
    inputs: [{ name: "taskId", type: "uint64" }],
    outputs: [
      {
        type: "tuple",
        components: [
          { name: "id", type: "uint64" },
          { name: "poster", type: "address" },
          { name: "agent", type: "address" },
          { name: "reward", type: "uint96" },
          { name: "agentStake", type: "uint96" },
          { name: "timeoutSeconds", type: "uint32" },
          { name: "acceptedAt", type: "uint64" },
          { name: "status", type: "uint8" },
          { name: "title", type: "string" },
          { name: "description", type: "string" },
          { name: "resultCID", type: "string" },
          { name: "taskType", type: "string" }
        ]
      }
    ]
  },
  {
    type: "function",
    name: "timeRemaining",
    stateMutability: "view",
    inputs: [{ name: "taskId", type: "uint64" }],
    outputs: [{ type: "int256" }]
  },
  {
    type: "function",
    name: "agents",
    stateMutability: "view",
    inputs: [{ name: "", type: "address" }],
    outputs: [
      { name: "totalCompleted", type: "uint64" },
      { name: "totalSlashed", type: "uint64" },
      { name: "totalEarned", type: "uint96" },
      { name: "stakedAmount", type: "uint96" },
      { name: "registered", type: "bool" }
    ]
  },
  {
    type: "function",
    name: "usdc",
    stateMutability: "view",
    inputs: [],
    outputs: [{ type: "address" }]
  },
  {
    type: "function",
    name: "nextTaskId",
    stateMutability: "view",
    inputs: [],
    outputs: [{ type: "uint64" }]
  }
];

export const ERC20_ABI = [
  {
    type: "function",
    name: "approve",
    stateMutability: "nonpayable",
    inputs: [
      { name: "spender", type: "address" },
      { name: "amount", type: "uint256" }
    ],
    outputs: [{ type: "bool" }]
  },
  {
    type: "function",
    name: "allowance",
    stateMutability: "view",
    inputs: [
      { name: "owner", type: "address" },
      { name: "spender", type: "address" }
    ],
    outputs: [{ type: "uint256" }]
  },
  {
    type: "function",
    name: "balanceOf",
    stateMutability: "view",
    inputs: [{ name: "account", type: "address" }],
    outputs: [{ type: "uint256" }]
  }
];
