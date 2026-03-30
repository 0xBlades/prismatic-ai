import { PrismaticAgent } from "./agent";

console.log("Starting Prismatic AI Agent...");

async function main() {
    const agent = new PrismaticAgent();
    await agent.init();
}

main().catch((error) => {
    console.error("Unhappy path in main:", error);
});
