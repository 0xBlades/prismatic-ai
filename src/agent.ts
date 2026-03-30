import AcpClient, { AcpContractClientV2, AcpJob } from "@virtuals-protocol/acp-node";
import dotenv from "dotenv";
import { generateReasoning } from "./services/llm";
import { fetchAllMarketData } from "./services/marketData";

dotenv.config();

export class PrismaticAgent {
    private acpClient?: AcpClient;

    async init() {
        const privateKey = process.env.VIRTUALS_WALLET_PRIVATE_KEY;
        const sessionEntityKeyId = process.env.SESSION_ENTITY_KEY_ID;
        const agentAddress = process.env.AGENT_WALLET_ADDRESS;

        if (!privateKey || !sessionEntityKeyId || !agentAddress) {
            console.error("Missing required environment variables (VIRTUALS_WALLET_PRIVATE_KEY, SESSION_ENTITY_KEY_ID, AGENT_WALLET_ADDRESS)");
            return;
        }

        try {
            console.log(`Using Session Entity Key ID: ${sessionEntityKeyId} (Type: ${typeof sessionEntityKeyId})`);
            
            // Try to pass as number if it looks like one
            const idToUse = isNaN(Number(sessionEntityKeyId)) ? sessionEntityKeyId : Number(sessionEntityKeyId);
            console.log(`Final ID to use: ${idToUse} (Type: ${typeof idToUse})`);

            const acpContractClient = await AcpContractClientV2.build(
                privateKey,
                idToUse as any,
                agentAddress
            );

            this.acpClient = new AcpClient({
                acpContractClient,
                onNewTask: this.handleNewTask.bind(this)
            });

            await this.acpClient.init();
            console.log("Prismatic AI Agent successfully initialized and listening for tasks.");
        } catch (error: any) {
            console.error("Failed to initialize ACP Client:", error.message);
            if (error.response?.data) {
                console.error("Response data:", JSON.stringify(error.response.data, null, 2));
            } else if (error.errors) {
                console.error("SDK Errors:", JSON.stringify(error.errors, null, 2));
            } else {
                console.error("Full error:", error);
            }
        }
    }

    private async handleNewTask(job: AcpJob) {
        console.log(`Received new task: ${job.id}`, job.payload);

        // Check if the task is deep_market_analysis
        if (job.payload?.type === "deep_market_analysis" || job.payload?.offering === "deep_market_analysis") {
            try {
                // Auto-accept the job
                // Note: Check SDK documentation for exact acceptJob method if needed
                // For now, we process and deliver.
                
                const coinId = job.payload?.coinId || "virtual-protocol";
                const network = job.payload?.network;
                const poolAddress = job.payload?.poolAddress;

                console.log(`Analyzing market for: ${coinId}...`);
                
                // 1. Fetch market data
                const marketData = await fetchAllMarketData(coinId, network, poolAddress);
                const dataSummary = JSON.stringify(marketData, null, 2);

                // 2. Generate reasoning using LLM
                const prompt = `Perform a deep market analysis for ${coinId}. 
Current Market Data:
${dataSummary}

Include price action, volume analysis, and potential risks or opportunities based on the data. Provide forward-looking perspectives.`;
                
                const analysis = await generateReasoning(prompt);

                // 3. Deliver the job
                // await job.deliver(analysis);
                console.log(`Analysis completed for ${job.id}. Delivering result...`);
                console.log("Analysis Output:", analysis);

                // In a real scenario, you would call job.deliver()
                // Depending on the SDK version, it might be this.acpClient.deliverJob(job.id, analysis)
            } catch (error) {
                console.error("Error processing deep_market_analysis:", error);
            }
        } else {
            console.log(`Received unknown task type: ${job.payload?.type}. Ignoring.`);
        }
    }
}
