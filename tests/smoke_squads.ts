import * as anchor from "@coral-xyz/anchor";
import { Program } from "@coral-xyz/anchor";
import { SmokeSquads } from "../target/types/smoke_squads";

describe("smoke_squads", () => {
  anchor.setProvider(anchor.AnchorProvider.env());

  const program = anchor.workspace.smokeSquads as Program<SmokeSquads>;

  it("initializes", async () => {
    const tx = await program.methods.initialize().rpc();
    console.log("Transaction signature", tx);
  });
});
