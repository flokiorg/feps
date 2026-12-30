# Contributing

## Sending a change

1. Fork [flokiorg/feps](https://github.com/flokiorg/feps) on GitHub, make your change on a branch, and open a pull request.
2. A member brings it to Flokicoin's own git server, where we review and merge. Your commits keep your name.
3. Within three days your pull request gets one answer, and it is closed with it:
   - **It's in**, with a link to the commit. GitHub's copy of `main` shows it soon after.
   - **It isn't**, with the reason and what would change that. To try again, open a new pull request.

GitHub shows your pull request as closed, not merged, even when your change is in: the merge happens on our server.
We can't write comments on GitHub, so please don't wait for questions there. Say in the pull request what the change does
and why.

An idea is a FEP, and a FEP is a text file: see [the FEP process](README.md#the-fep-process). Please don't open issues
on GitHub, because we can't answer them.

## For members: bringing a pull request over

1. In a clone of our repository, fetch it: `git fetch https://github.com/flokiorg/feps pull/<number>/head`.
2. Read it before you run or build anything from it. Rebase it on `main` in a branch `pr/github-<number>`. Keep the author
   of every commit, and end the last commit message with `From: https://github.com/flokiorg/feps/pull/<number>`.
3. Open the pull request on our server. It is reviewed like any other.
4. Once it is merged there or declined, add its one answer to `close_pulls` in `deploy/github.yaml` of org-flokicoin.
   Each pull request can be answered once, and the list holds 20 lines: with each new line, take out those that are closed.
   An answer holds 300 characters at most. It is public. Write the GitHub name without an @, and copy no links from the pull request into it.

Merged: "Thank you, <name>. Your change is in: https://github.com/flokiorg/feps/commit/<commit>. We merge on our own git
server, so GitHub shows this as closed."

Not merged: "Thank you, <name>. We didn't take this in, because <reason>. It would work if <what to change>. Please open a
new pull request then: we can't answer here again."
