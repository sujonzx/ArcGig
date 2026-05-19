import { useReadContract, useWriteContract, useWaitForTransactionReceipt, useAccount } from "wagmi";
import { parseUnits } from "viem";
import { ARCGIG_ABI, ERC20_ABI } from "../abis/ArcGig";
import { CONTRACTS, toUSDC } from "../utils/constants";

// ─── Read Hooks ───────────────────────────────────────────────────────────────

export function useOpenTasks() {
  return useReadContract({
    address: CONTRACTS.ARCGIG,
    abi: ARCGIG_ABI,
    functionName: "getOpenTasks",
    watch: true,
  });
}

export function useTask(taskId) {
  return useReadContract({
    address: CONTRACTS.ARCGIG,
    abi: ARCGIG_ABI,
    functionName: "getTask",
    args: [taskId],
    enabled: taskId !== undefined,
    watch: true,
  });
}

export function useAgentProfile(address) {
  return useReadContract({
    address: CONTRACTS.ARCGIG,
    abi: ARCGIG_ABI,
    functionName: "agents",
    args: [address],
    enabled: !!address,
    watch: true,
  });
}

export function useReputation(address) {
  return useReadContract({
    address: CONTRACTS.ARCGIG,
    abi: ARCGIG_ABI,
    functionName: "reputationScore",
    args: [address],
    enabled: !!address,
    watch: true,
  });
}

export function usePosterTasks(address) {
  return useReadContract({
    address: CONTRACTS.ARCGIG,
    abi: ARCGIG_ABI,
    functionName: "getPosterTasks",
    args: [address],
    enabled: !!address,
    watch: true,
  });
}

export function useAgentTasks(address) {
  return useReadContract({
    address: CONTRACTS.ARCGIG,
    abi: ARCGIG_ABI,
    functionName: "getAgentTasks",
    args: [address],
    enabled: !!address,
    watch: true,
  });
}

export function useUSDCBalance(address) {
  return useReadContract({
    address: CONTRACTS.USDC,
    abi: ERC20_ABI,
    functionName: "balanceOf",
    args: [address],
    enabled: !!address,
    watch: true,
  });
}

export function useUSDCAllowance(owner) {
  return useReadContract({
    address: CONTRACTS.USDC,
    abi: ERC20_ABI,
    functionName: "allowance",
    args: [owner, CONTRACTS.ARCGIG],
    enabled: !!owner,
    watch: true,
  });
}

export function useTimeRemaining(taskId) {
  return useReadContract({
    address: CONTRACTS.ARCGIG,
    abi: ARCGIG_ABI,
    functionName: "timeRemaining",
    args: [taskId],
    enabled: taskId !== undefined,
    watch: true,
    refetchInterval: 1000,
  });
}

export function useNextTaskId() {
  return useReadContract({
    address: CONTRACTS.ARCGIG,
    abi: ARCGIG_ABI,
    functionName: "nextTaskId",
    watch: true,
  });
}

// ─── Write Hooks ──────────────────────────────────────────────────────────────

export function useApproveUSDC() {
  const { writeContractAsync, isPending } = useWriteContract();

  const approve = async (amount) => {
    return writeContractAsync({
      address: CONTRACTS.USDC,
      abi: ERC20_ABI,
      functionName: "approve",
      args: [CONTRACTS.ARCGIG, amount],
    });
  };

  return { approve, isPending };
}

export function usePostTask() {
  const { writeContractAsync, isPending, data: hash } = useWriteContract();

  const postTask = async ({ title, description, taskType, reward, timeoutSeconds }) => {
    return writeContractAsync({
      address: CONTRACTS.ARCGIG,
      abi: ARCGIG_ABI,
      functionName: "postTask",
      args: [title, description, taskType, toUSDC(reward), timeoutSeconds],
    });
  };

  return { postTask, isPending, hash };
}

export function useRegisterAgent() {
  const { writeContractAsync, isPending } = useWriteContract();

  const register = async (stakeAmount) => {
    return writeContractAsync({
      address: CONTRACTS.ARCGIG,
      abi: ARCGIG_ABI,
      functionName: "registerAgent",
      args: [toUSDC(stakeAmount)],
    });
  };

  return { register, isPending };
}

export function useAcceptTask() {
  const { writeContractAsync, isPending } = useWriteContract();

  const accept = async (taskId) => {
    return writeContractAsync({
      address: CONTRACTS.ARCGIG,
      abi: ARCGIG_ABI,
      functionName: "acceptTask",
      args: [taskId],
    });
  };

  return { accept, isPending };
}

export function useSubmitResult() {
  const { writeContractAsync, isPending } = useWriteContract();

  const submit = async (taskId, resultCID) => {
    return writeContractAsync({
      address: CONTRACTS.ARCGIG,
      abi: ARCGIG_ABI,
      functionName: "submitResult",
      args: [taskId, resultCID],
    });
  };

  return { submit, isPending };
}

export function useApproveResult() {
  const { writeContractAsync, isPending } = useWriteContract();

  const approve = async (taskId) => {
    return writeContractAsync({
      address: CONTRACTS.ARCGIG,
      abi: ARCGIG_ABI,
      functionName: "approveResult",
      args: [taskId],
    });
  };

  return { approve, isPending };
}

export function useDisputeResult() {
  const { writeContractAsync, isPending } = useWriteContract();

  const dispute = async (taskId) => {
    return writeContractAsync({
      address: CONTRACTS.ARCGIG,
      abi: ARCGIG_ABI,
      functionName: "disputeResult",
      args: [taskId],
    });
  };

  return { dispute, isPending };
}

export function useClaimTimeout() {
  const { writeContractAsync, isPending } = useWriteContract();

  const claim = async (taskId) => {
    return writeContractAsync({
      address: CONTRACTS.ARCGIG,
      abi: ARCGIG_ABI,
      functionName: "claimTimeout",
      args: [taskId],
    });
  };

  return { claim, isPending };
}

export function useCancelTask() {
  const { writeContractAsync, isPending } = useWriteContract();

  const cancel = async (taskId) => {
    return writeContractAsync({
      address: CONTRACTS.ARCGIG,
      abi: ARCGIG_ABI,
      functionName: "cancelTask",
      args: [taskId],
    });
  };

  return { cancel, isPending };
}
