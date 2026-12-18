use anchor_lang::prelude::*;

declare_id!("HUAHvQtT8H5sMUADCPywWMbYm1aERfQ2LJSrF6mdq1wD");

#[program]
pub mod smoke_squads {
    use super::*;

    pub fn initialize(ctx: Context<Initialize>) -> Result<()> {
        msg!("Greetings from: {:?}", ctx.program_id);
        Ok(())
    }
}

#[derive(Accounts)]
pub struct Initialize {}
