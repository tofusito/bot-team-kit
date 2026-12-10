# Using the kit with Grok Bot (unofficial)

This guide is not affiliated with or endorsed by xAI. Feature names can change; check the current Grok Bot docs if something here does not match.

## What carries over

- **Profiles:** each role section in `team.md` becomes one bot's instructions.
- **Rules and approvals:** paste the Goal, the Rules and the "Needs the owner's OK" list into every bot.
- **Routines:** if your setup supports scheduled tasks, create only the routines listed in the profiles, and tell each one to stay silent when there is nothing new.

## What may differ

- **Handovers between bots:** if bots cannot message each other, you act as the link. The coordinator writes the handover note and you paste it to the next bot.
- **Tools and accounts:** a bot can only do what its connected tools allow. Leave a role out if it has no tools to do its job.
- **Memory:** if bots do not share memory, keep a short shared note (goal, decisions, open tasks) and paste it when you start a session.

## Steps

1. In the configurator, choose **Grok Bot** as the platform and download `team.md`.
2. Create the coordinator first and give it the whole file.
3. Ask it to list the bots it will create and approve the list.
4. Create each bot with its section of the file as instructions.
5. Run one small test task and check that the Reviewer saw the Builder's work before you did.
