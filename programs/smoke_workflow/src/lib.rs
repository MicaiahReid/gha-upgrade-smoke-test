use anchor_lang::prelude::*;

declare_id!("FZ1APZyE7qBthLMyBnrm5Ees8YU5Gf8x9EQ1QuiyzsEp");

#[program]
pub mod smoke_workflow {
    use super::*;

    pub fn initialize(ctx: Context<Initialize>) -> Result<()> {
        msg!("Greetings from: {:?}", ctx.program_id);
        Ok(())
    }
}

#[derive(Accounts)]
pub struct Initialize {}
