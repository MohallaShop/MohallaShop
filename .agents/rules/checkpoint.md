# Mandatory Checkpoint Rule

Every time the user gives a new task, request, or instruction:
1. **CHECKPOINT FIRST**: Before modifying or creating any code files, run:
   ```bash
   git add -A && git commit -m "checkpoint: before <task_summary>"
   ```
2. Never start modifying files without a clean checkpoint commit.
3. This ensures that any change can be safely rolled back in one single step (`git reset --hard HEAD~1` or `git restore`) without losing prior work.
