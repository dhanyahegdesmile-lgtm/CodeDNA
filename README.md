# CodeDNA
A responsive GitHub dashboard by Dhanya Hegde. Compare two public accounts, explore primary languages and recent activity, and save a profile card as PNG.

## Run
Open index.html or run `python3 -m http.server 8000` and visit http://localhost:8000. No build, token or installation required. The example uses fictional data.

## Publish
Upload the files inside this folder to the root of a public GitHub repository. In Settings → Pages select Deploy from a branch, main, /(root), then Save. Alternatively drag the unzipped folder into Netlify Drop.

## Data and limits
The browser sends usernames to GitHub's REST API. Each lookup uses three unauthenticated requests. GitHub normally allows 60 per hour per IP. No private contributions are accessible. The activity grid uses up to 100 public events and can undercount activity. Language counts and stars cover the latest 100 updated public repositories including forks. Language counts measure repositories, not lines of code or proficiency.

## Check
Open the example and save a card. Try octocat, then compare with another public account. Test an invalid name and a narrow screen. Run `node test.cjs` for offline calculation checks.
