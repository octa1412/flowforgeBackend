import { seedUsers } from "./user.seed";
import { seedWorkflows } from "./workflows.seed";

async function seedAll() {
  try {
    console.log("Starting seed...");

    await seedUsers();
    await seedWorkflows();

    console.log("ALL SEED DONE");
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

seedAll();