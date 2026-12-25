import { Contract, JsonRpcSigner, getAddress, isAddress, ZeroAddress, type ContractRunner, type TransactionReceipt } from "ethers";
import { PROFILE_NETWORK, PROFILE_CONTRACT_ADDRESS } from "./onboarding";

const SMART_CONTRACT_ABI = [
    {
        "anonymous": false,
        "inputs": [
            {
                "indexed": false,
                "internalType": "string",
                "name": "key",
                "type": "string"
            },
            {
                "indexed": false,
                "internalType": "string",
                "name": "value",
                "type": "string"
            }
        ],
        "name": "ProfileUpdated",
        "type": "event"
    },
    {
        "anonymous": false,
        "inputs": [
            {
                "indexed": false,
                "internalType": "string",
                "name": "username",
                "type": "string"
            }
        ],
        "name": "Registered",
        "type": "event"
    },
    {
        "anonymous": false,
        "inputs": [
            {
                "indexed": false,
                "internalType": "string",
                "name": "username",
                "type": "string"
            }
        ],
        "name": "UsernameChanged",
        "type": "event"
    },
    {
        "anonymous": false,
        "inputs": [
            {
                "indexed": true,
                "internalType": "string",
                "name": "username",
                "type": "string"
            },
            {
                "indexed": true,
                "internalType": "address",
                "name": "newAddress",
                "type": "address"
            }
        ],
        "name": "UsernameTransferred",
        "type": "event"
    },
    {
        "inputs": [
            {
                "internalType": "string[]",
                "name": "keys",
                "type": "string[]"
            },
            {
                "internalType": "string[]",
                "name": "values",
                "type": "string[]"
            }
        ],
        "name": "addItems",
        "outputs": [],
        "stateMutability": "nonpayable",
        "type": "function"
    },
    {
        "inputs": [
            {
                "internalType": "string",
                "name": "newUsername",
                "type": "string"
            }
        ],
        "name": "changeUsername",
        "outputs": [],
        "stateMutability": "nonpayable",
        "type": "function"
    },
    {
        "inputs": [
            {
                "internalType": "string",
                "name": "key",
                "type": "string"
            },
            {
                "internalType": "string",
                "name": "newValue",
                "type": "string"
            }
        ],
        "name": "editItem",
        "outputs": [],
        "stateMutability": "nonpayable",
        "type": "function"
    },
    {
        "inputs": [
            {
                "internalType": "string",
                "name": "username",
                "type": "string"
            }
        ],
        "name": "getProfile",
        "outputs": [
            {
                "internalType": "string[]",
                "name": "",
                "type": "string[]"
            }
        ],
        "stateMutability": "view",
        "type": "function"
    },
    {
        "inputs": [
            {
                "internalType": "address",
                "name": "userAddress",
                "type": "address"
            }
        ],
        "name": "getProfile",
        "outputs": [
            {
                "internalType": "string[]",
                "name": "",
                "type": "string[]"
            }
        ],
        "stateMutability": "view",
        "type": "function"
    },
    {
        "inputs": [
            {
                "internalType": "string",
                "name": "username",
                "type": "string"
            },
            {
                "internalType": "string[]",
                "name": "keys",
                "type": "string[]"
            },
            {
                "internalType": "string[]",
                "name": "values",
                "type": "string[]"
            }
        ],
        "name": "registerUserProfile",
        "outputs": [],
        "stateMutability": "nonpayable",
        "type": "function"
    },
    {
        "inputs": [
            {
                "internalType": "string",
                "name": "key",
                "type": "string"
            }
        ],
        "name": "removeItem",
        "outputs": [],
        "stateMutability": "nonpayable",
        "type": "function"
    },
    {
        "inputs": [
            {
                "internalType": "uint256",
                "name": "",
                "type": "uint256"
            }
        ],
        "name": "reservedPrefixes",
        "outputs": [
            {
                "internalType": "string",
                "name": "",
                "type": "string"
            }
        ],
        "stateMutability": "view",
        "type": "function"
    },
    {
        "inputs": [
            {
                "internalType": "address",
                "name": "newAddress",
                "type": "address"
            }
        ],
        "name": "transferUsername",
        "outputs": [],
        "stateMutability": "nonpayable",
        "type": "function"
    }
];

export interface BlockchainServiceInterface {
    read(methodName: string, args: unknown[]): Promise<string[]>;
    write(methodName: string, args: unknown[], onSubmitted?: (hash: string) => void): Promise<TransactionReceipt>;
    estimateWrite(methodName: string, args: unknown[]): Promise<{ fee: bigint; balance: bigint }>;
}

export function SmartContractService(runner: ContractRunner, chainId: number): BlockchainServiceInterface {
    if (chainId !== PROFILE_NETWORK.chainId) throw new Error("Use Avalanche C-Chain mainnet");
    if (!isAddress(PROFILE_CONTRACT_ADDRESS) || getAddress(PROFILE_CONTRACT_ADDRESS) === ZeroAddress) {
        throw new Error("Profile publishing has not been enabled yet. You can still prepare a draft.");
    }
    const contract = new Contract(PROFILE_CONTRACT_ADDRESS, SMART_CONTRACT_ABI, runner);
    let writing = false;
    const assertSession = async () => {
        if (!(runner instanceof JsonRpcSigner)) throw new Error("Connect your wallet to publish");
        const chain = Number(await runner.provider.send("eth_chainId", []));
        const accounts = await runner.provider.send("eth_accounts", []) as string[];
        if (chain !== PROFILE_NETWORK.chainId || !accounts[0] || getAddress(accounts[0]) !== getAddress(runner.address)) {
            throw new Error("Your wallet account or network changed. Reconnect before publishing.");
        }
        if (await runner.provider.getCode(PROFILE_CONTRACT_ADDRESS) === "0x") throw new Error("The Avalanche profile contract is unavailable. Try again later.");
        return runner;
    };
    const estimateWrite = async (methodName: string, args: unknown[]) => {
        const signer = await assertSession();
        const [gas, fees, balance] = await Promise.all([
            contract[methodName].estimateGas(...args), signer.provider.getFeeData(), signer.provider.getBalance(signer.address),
        ]);
        const price = fees.maxFeePerGas ?? fees.gasPrice;
        if (price == null) throw new Error("The network fee is unavailable. Try estimating again.");
        // Leave headroom for gas changes between estimation and wallet confirmation.
        const fee = (gas * 120n / 100n) * price;
        return { fee, balance };
    };
    const write = async (methodName: string, args: unknown[], onSubmitted?: (hash: string) => void) => {
        if (writing) throw new Error("A publishing request is already in progress");
        writing = true;
        try {
            const { fee, balance } = await estimateWrite(methodName, args);
            if (balance < fee) throw new Error("Not enough AVAX to cover the estimated network fee");
            await assertSession();
            const tx = await contract[methodName](...args, { chainId: PROFILE_NETWORK.chainId });
            onSubmitted?.(tx.hash);
            let receipt: TransactionReceipt | null;
            try { receipt = await tx.wait(); }
            catch (error) {
                const replacement = error as { code?: string; cancelled?: boolean; replacement?: { hash: string; to?: string; data?: string }; receipt?: TransactionReceipt };
                if (replacement.code !== "TRANSACTION_REPLACED") throw error;
                if (replacement.replacement) onSubmitted?.(replacement.replacement.hash);
                if (replacement.cancelled || replacement.replacement?.to?.toLowerCase() !== tx.to?.toLowerCase() || replacement.replacement?.data !== tx.data) {
                    throw new Error("The transaction was cancelled or replaced. Check its status before trying again.");
                }
                receipt = replacement.receipt ?? null;
            }
            if (!receipt || receipt.status !== 1) throw new Error("The transaction did not confirm successfully. Check its status before trying again.");
            return receipt;
        } finally { writing = false; }
    };
    const read = async (method: string, args: unknown[]): Promise<string[]> => {
        try { return Array.from(await contract[method](...args)); }
        catch (error) {
            const reason = (error as { reason?: string }).reason;
            if ((method === "getProfile(string)" && reason === "Username does not exist") ||
                (method === "getProfile(address)" && reason === "Address does not exist")) return [];
            throw error;
        }
    };
    return { read, write, estimateWrite };
}
