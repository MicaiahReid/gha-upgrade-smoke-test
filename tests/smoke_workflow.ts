import * as anchor from "@coral-xyz/anchor";
import { Program } from "@coral-xyz/anchor";
import { SmokeWorkflow } from "../target/types/smoke_workflow";

describe("smoke_workflow", () => {
  anchor.setProvider(anchor.AnchorProvider.env());

  const program = anchor.workspace.smokeWorkflow as Program<SmokeWorkflow>;

  it("initializes", async () => {
    const tx = await program.methods.initialize().rpc();
    console.log("Transaction signature", tx);
  });
});
