// scripts/deploy.cjs  – run with: npx hardhat run scripts/deploy.cjs --network localhost
const { ethers } = require('hardhat');
const fs = require('fs');
const path = require('path');

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log('Deploying BusinessLedger with account:', deployer.address);
  console.log('Account balance:', (await deployer.provider.getBalance(deployer.address)).toString());

  const BusinessLedger = await ethers.getContractFactory('BusinessLedger');
  const ledger = await BusinessLedger.deploy();
  await ledger.waitForDeployment();

  const address = await ledger.getAddress();
  console.log('BusinessLedger deployed to:', address);

  // ── Write deployed address to .env so the server picks it up ──────────
  const envPath = path.join(__dirname, '..', '.env');
  if (fs.existsSync(envPath)) {
    let env = fs.readFileSync(envPath, 'utf8');
    if (env.includes('CONTRACT_ADDRESS=')) {
      env = env.replace(/CONTRACT_ADDRESS=.*/, `CONTRACT_ADDRESS=${address}`);
    } else {
      env += `\nCONTRACT_ADDRESS=${address}`;
    }
    fs.writeFileSync(envPath, env);
  }

  // ── Write address to frontend config ──────────────────────────────────
  const frontendConfig = {
    contractAddress: address,
    network: hre.network.name,
    deployedAt: new Date().toISOString(),
  };
  fs.writeFileSync(
    path.join(__dirname, '..', 'src', 'contracts', 'deployment.json'),
    JSON.stringify(frontendConfig, null, 2)
  );

  console.log('✓ Deployment config written to src/contracts/deployment.json');
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
