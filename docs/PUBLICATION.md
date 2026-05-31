# Publication Commands

After verification, publish with:

```bash
cd "F:/prjs/Projects/Archieve_2/projects5/murshid"
git add .
git commit -m "feat: initialize Murshid policy advisor MVP"
gh repo create "Wsh7Ash/murshid" --public --source=. --remote=origin --push --description "Evidence-grounded AI policy analysis, legislative drafting, and regulatory simulation sandbox."
```

If the remote already exists, create a feature branch and open a PR instead of overwriting work.
