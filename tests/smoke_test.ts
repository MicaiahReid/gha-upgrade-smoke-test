import * as anchor from "@coral-xyz/anchor";
import { Program } from "@coral-xyz/anchor";
import { SmokeTest } from "../target/types/smoke_test";

describe("smoke_test", () => {
  anchor.setProvider(anchor.AnchorProvider.env());

  const program = anchor.workspace.smokeTest as Program<SmokeTest>;

  it("initializes", async () => {
    const tx = await program.methods.initialize().rpc();
    console.log("Transaction signature", tx);
  });
});
