import * as anchor from "@coral-xyz/anchor";
import { Program } from "@coral-xyz/anchor";
import { SmokeActions } from "../target/types/smoke_actions";

describe("smoke_actions", () => {
  anchor.setProvider(anchor.AnchorProvider.env());

  const program = anchor.workspace.smokeActions as Program<SmokeActions>;

  it("initializes", async () => {
    const tx = await program.methods.initialize().rpc();
    console.log("Transaction signature", tx);
  });
});
