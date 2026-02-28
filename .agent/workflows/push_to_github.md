---
description: Push project to new GitHub remote (ES-prende/evolvance2.0)
---

1. Ensure all changes are committed.
   ```bash
   git add -A
   git commit -m "Prepare for push"
   ```

2. Set the new remote URL.
// turbo
   ```bash
   git remote set-url origin https://github.com/ES-prende/evolvance2.0.git
   ```

3. Push to the remote repository.
// turbo
   ```bash
   git push -u origin main
   ```
