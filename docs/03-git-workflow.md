
# Git and GitHub Workflow

## Roles

- **Maintainer** (repo owner): creates the repo, sets up protection, and merges every PR once it is approved and CI is green.
- **Reviewer**: whoever did NOT write the PR. A PR author can never approve their own PR. This means each person reviews the other's work.

## One-time setup

### Maintainer

1. On github.com click **New repository**. Name: `skillbridge`. Visibility: **Public**. Tick **Add a README file**. Click **Create repository**.
2. Repo **Settings** > **Collaborators** > **Add people** > add the teammate's GitHub username. The teammate must accept the email invitation.

### Both people (Git Bash, one time)

```bash
git config --global user.name "Your Full Name"
git config --global user.email "the-email-you-use-on-github@example.com"
git config --global init.defaultBranch main
git config --global pull.rebase false
```

### Both people: clone the repo

```bash
cd ~
git clone https://github.com/OWNER-USERNAME/skillbridge.git
cd skillbridge
code .
```

(`code .` opens the folder in VS Code.)

## Task T0 (Maintainer only, directly on main, the ONLY direct push)

Create these files in VS Code, then commit and push:

### `.gitignore`

```gitignore
node_modules/
dist/
build/
.env
.env.*
!.env.example
*.tsbuildinfo
.vercel/
coverage/
.DS_Store
```

### `.gitattributes`

```gitattributes
* text=auto eol=lf
```

Then also create `docs/` (copy all 7 docs in), `.github/workflows/ci.yml`, `.github/pull_request_template.md` and `.github/CODEOWNERS` (contents are in 06-ci-and-deployment). Then:

```bash
git add .
git status
git commit -m "chore: add repo foundation, docs and CI workflow"
git push origin main
```

After this, set up branch protection (below). From now on nobody pushes to main.

## The daily loop (for every task)

### 1. Get the latest main

```bash
git switch main
git pull
```

### 2. Create a branch for the task (name from 05-build-plan)

```bash
git switch -c feat/api-auth
```

### 3. Write code in VS Code

Save files.

### 4. Check what changed

```bash
git status
git diff
```

### 5. Run the local checks

Run these in the folder you changed (`api` or `client`):

```bash
npm run lint --if-present
npm run build
npm test
```

### 6. Commit small and often

```bash
git add .
git commit -m "feat(api): add register and login endpoints"
```

### 7. Push the branch

```bash
git push -u origin feat/api-auth
```

The very first push of a branch prints a link to open a PR. After that, plain `git push` works.

### 8. Open a Pull Request

On github.com click **Compare & pull request**, fill in the template, make sure the base branch is `main`, and click **Create pull request**. Tell your teammate.

### 9. Wait for CI

On the PR page, the checks "API checks" and "Client checks" must show green. If red, click **Details**, read the error, fix it on the same branch, commit and push again. The PR updates by itself.

### 10. Review

The other person reviews the PR. See the review instructions below.

### 11. Merge

The Maintainer clicks **Squash and merge**, then **Confirm**, then **Delete branch**.

### 12. Clean up locally (both people)

```bash
git switch main
git pull
git branch -d feat/api-auth
```

## Commit message convention (Conventional Commits)

Use this format:

`type(scope): short description`

Types: `feat`, `fix`, `docs`, `test`, `chore`, `refactor`.

Scopes: `api`, `client`, `docs`, `ci`.

Examples:

- `feat(client): add provider profile page`
- `fix(api): return 409 when email already exists`
- `test(api): add unit tests for match score`

## How to review a Pull Request

1. On the PR page, open the **Files changed** tab.
2. Click the blue **+** next to a line to leave a comment on it.
3. Check:
   - Does it do what the task says?
   - Are there any secrets or passwords in the code?
   - Is any `.env` file included?
   - Is there any leftover `console.log`?
   - Do endpoints have a DTO and the right guard?
   - Are loading, error and empty states handled?
   - Do the tests exist and make sense?
4. Click **Review changes**: choose **Approve** if it is good, or **Request changes** with a clear comment.

## Source note

The uploaded source begins a section titled "Keeping a branch up..." after the PR review instructions, but the remainder of that section was not included in the supplied copy. No missing instructions have been invented here.
