# Maktable V1.0
[Play Maktable](https://dockxvsmy.github.io/maktable/) • Know Your Maktab. Powered by VoiTYM.

Independent student project. No MARA or MRSM endorsement or affiliation.

## Updates
Edit a file in this GitHub repository and commit to main. GitHub Pages publishes the root automatically. Refresh the site once the Pages workflow finishes.
- index.html, game.js, style.css and icon.svg control the website.
- data.json contains C (campus, directory year, state, postcode), S (references) and Q (cards). Each card has t (category), q (question), a (answer), o (four distinct options), e (explanation) and s (zero-based index into S). Verify new facts with MARA before adding them. Keep existing cards in order to preserve local reviews. Adding cards changes the daily rotation and archive. Version the schedule first if old puzzles must stay fixed.
- RareAnswer.gs is a copy of the voting code. Update it in the dedicated Maktable V1.0 - Rare Answer Apps Script project, save and deploy a new version under Manage deployments. Keep the public web app URL in rare.json. Use only a standalone script dedicated to this app because it clears its script properties on the next voting day. Update both campus lists together.
- Check the site with ?check=1 to test an invalid submission without creating votes. Run node test-vote.cjs to test the scoring logic with simulated storage. Never seed public votes.

Scores need 30 submissions on the same Malaysian day. One vote per browser ID. Clearing local storage or changing browser defeats that limit. Free service quotas apply. Prior archive dates reconstruct the schedule without implying previous participation.
