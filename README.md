# Terminal Trail

A terminal learning playground built from scratch with Node.js and plain HTML, CSS, and JavaScript by Vikas Singh.

## Run locally

Requires Node.js 22 or newer. There are no third-party runtime dependencies.

```sh
npm install
npm start
```

Open http://localhost:3000. `npm run dev` restarts the server when files change. `npm test` runs HTTP and shell behavior checks.

## Features

- Six hands-on lessons with a simulated filesystem
- `pwd`, `ls`, `cd`, `mkdir`, `echo`, `cat`, `help`, `hint`, and `clear`
- Command history with arrow keys
- Lesson completion saved in browser local storage
- Responsive design, keyboard controls, and a pocket command guide
- Node.js development server and Vercel static deployment configuration

Commands only affect an in-memory practice filesystem. They never execute on the server or the visitor's computer. Lesson completion persists; practice files reset on reload. Google Fonts is optional: system fonts are used when offline.

## Deploy

From this directory, use `npx vercel` for a preview and `npx vercel --prod` for production. Authenticate to your own Vercel account when prompted. This project has no environment variables or secrets.


## Live project

Visit https://terminal-trail.vercel.app to practice six essential commands in a simulated shell.

## Terminal workflow practiced

1. Checked Node.js, npm, and Git versions and ran the app locally.
2. Created this repository from scratch, committed the project, and pushed it.
3. Cloned the new repository into a separate folder.
4. Used GitHub CLI to update the README remotely, then pulled the commit locally.
5. Created a production deployment and a separate protected preview with Vercel CLI.
6. Made a local change, tested it, committed and pushed it, then deployed production again.

The project uses CLI deployments. Automatic GitHub deployments are not configured.
