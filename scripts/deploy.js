async function main() {
  try {
    const Todo = await ethers.getContractFactory("Todo");
    const todo = await Todo.deploy();

    await todo.deployed();

    console.log("Contract deployed to:", todo.address);
  } catch (error) {
    console.error("Deployment failed:", error);
    process.exit(1);
  }
}

main().then(() => process.exit(0)).catch(() => process.exit(1));