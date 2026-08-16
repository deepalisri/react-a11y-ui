# Run from project root: powershell -ExecutionPolicy Bypass -File fix-history.ps1
#
# Rewrites every commit's author/committer to Deepali Srivastava, and strips
# rewrite-history.ps1 / rewrite-history.sh out of ALL history (not just a
# later commit) so they never existed in the repo's timeline.
#
# (Env values live in envfilter.sh instead of an inline string, because
# PowerShell mangles quoted native-command arguments that mix double quotes
# and semicolons.)

$env:FILTER_BRANCH_SQUELCH_WARNING = "1"

git filter-branch -f `
  --env-filter '. /c/Users/Deepali/Downloads/react-a11y-ui-kit/react-a11y-ui-kit/envfilter.sh' `
  --index-filter 'git rm --cached --ignore-unmatch rewrite-history.ps1 rewrite-history.sh' `
  -- --all

# Clean up filter-branch's backup refs and old objects
Remove-Item -Recurse -Force .git\refs\original -ErrorAction SilentlyContinue
git reflog expire --expire=now --all
git gc --prune=now --aggressive

Write-Host ""
Write-Host "New history (check author names below):"
git log --oneline --format="%h %an <%ae> - %s"

Write-Host ""
Write-Host "Files tracked now (should NOT contain rewrite-history.*):"
git ls-files
