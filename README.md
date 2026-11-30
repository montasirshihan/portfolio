# montasirshihan — Developer Portfolio

A responsive, dark editorial-style portfolio built with React, Vite, Framer Motion and Lucide icons. It reads public profile and repository information from GitHub's unauthenticated REST API.

## Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. Create a production build with:

```bash
npm run build
npm run preview
```

## GitHub data and accuracy

- Profile: `GET https://api.github.com/users/montasirshihan`
- Repositories: `GET https://api.github.com/users/montasirshihan/repos?per_page=100&sort=updated`
- Only public, non-fork repositories are shown in project cards and language analysis.
- Repository language is presented as **detected repository usage**, not a claim of personal proficiency.
- GitHub's public REST API does not provide pinned repositories or contribution calendar data through these endpoints. Projects are ranked by stars, then update date.
- The browser caches a successful response in session storage for 15 minutes. Refresh bypasses that cache.
- Unauthenticated GitHub API rate limits apply. No token is required or embedded.
- If profile information is missing, the interface uses neutral fallback copy instead of inventing personal details.

## Contact

The contact area links to GitHub. If a public email address is present in the GitHub profile, it displays a `mailto:` action. There is no fake message form. For a real contact form, connect a form backend or service and add its endpoint outside the public source.

## Deploy to GitHub Pages

1. Create a GitHub repository for this project. For a user site, name it `montasirshihan.github.io`; otherwise use any repository name.
2. Upload/commit the project files to the `main` branch.
3. In the repository, open **Settings → Pages**.
4. Under **Build and deployment → Source**, choose **GitHub Actions**.
5. Push to `main`. The workflow at `.github/workflows/deploy.yml` builds the Vite site and publishes `dist`.
6. Wait for the **Deploy portfolio to GitHub Pages** workflow to finish. The Pages URL appears in the workflow deployment summary.

`vite.config.js` automatically sets the base path for GitHub Actions builds. It uses `/` for a `*.github.io` user-site repository and `/<repository-name>/` for a project site. Local development uses `/`.

## Customize

- Edit the `USERNAME` constant in `src/main.jsx` to change the GitHub account.
- Update the document title and description in `index.html`.
- Adjust colors, layout, and typography in `src/styles.css`.
- The About section intentionally uses public GitHub bio/location only. Add a hand-written personal introduction only after confirming the wording.
- Social links beyond GitHub should be added only when supplied and verified.

## Notes

This project does not include pinned repository retrieval, private GitHub data, contribution heatmaps, or a backend contact form. The API returns at most 100 repositories in this implementation. The site remains usable with clear loading and error states if GitHub is temporarily unavailable.
