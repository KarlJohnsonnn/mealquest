# GitHub

Repo already exists. Push local Phase-1 restore:

```bash
git checkout -b fix/restore-phase1-wochenplaner
git add -A
git commit -m "fix: restore Phase 1 Wochenplaner PWA from mealquest-phase1.zip"
git push -u origin HEAD
gh pr create --base main --title "fix: restore MealQuest Phase 1 Wochenplaner" --body "PR #1 merged wrong XP/streak shell. Restores real offline Wochenplaner from mealquest-phase1.zip."
```
