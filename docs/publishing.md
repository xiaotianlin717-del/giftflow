# GitHub and CSDN publishing checklist

## Current status

- The workspace does not currently have a Git repository or remote.
- `docs/tutorials/03-immersive-receiver.md` is a source-matched article draft; it has not been posted to CSDN.
- `.github/workflows/ci.yml` runs tests, ESLint, and a production build on GitHub Actions after the source is pushed.
- No public website, GitHub repository, or published CSDN article URL is claimed by this project.

## GitHub information and authorization needed

1. Provide the destination repository URL, or authorize creation of a new repository and specify its owner/name.
2. Choose repository visibility: public or private.
3. Confirm a source license before public publication (for example MIT, Apache-2.0, or no license). Do not publish under an assumed license.
4. Sign in through the authorized GitHub integration or local credential manager when prompted. Do not send passwords, personal access tokens, or recovery codes in chat.
5. If Vercel deployment is requested, authorize the project and provide production environment variables through Vercel's secret settings, not source control or chat.

## CSDN information and authorization needed

1. Sign in to the intended CSDN account through an authorized browser session.
2. Confirm author/display attribution and whether the article should be published immediately or saved as a draft.
3. Review any external links and the target GitHub repository URL before publication.
4. Do not send account passwords, SMS codes, or authentication cookies in chat.

The prepared tutorial documents only implemented behavior and its known limitations. Additional articles should be written and checked against the code as each product phase is implemented.
