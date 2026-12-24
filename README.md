# A Desktop App with Node.js Inside

![A window, a page and a Node.js server packed together](docs/cover.jpg)

A small test: can a light desktop app carry its own Node.js server?

## The problem

I like writing servers in Node.js, but people who use a desktop app do not have Node.js installed. The usual answer is Electron, which packs a whole browser into every app and makes it large.

## The idea

Use [Tauri](https://tauri.app) for the window, because it uses the web view that Windows already has. Then pack the Node.js server into a single `.exe` file and ship it next to the app. Tauri calls this a "sidecar".

## The thinking behind it

- **One command prepares everything.** `scripts/prepare-sidecar.mjs` installs the server's packages, stops any old copy, and builds the server into one `.exe`.
- **The app may only start that one program.** This is set in `src-tauri/capabilities/default.json`.
- **The page does not care where the server came from.** It asks `http://localhost:4000` for data, so I can test it in a normal browser too.

## The result

- The server becomes one file of about 40 MB that runs without Node.js.
- The page shows the message it gets from the server.
- Not done yet: the app does not start the server by itself. The Rust side still needs a few lines for that, so for now you start the server by hand.

## Try it

The page and the server, in a browser. You need [Node.js](https://nodejs.org):

```bash
git clone --depth 1 https://github.com/Pritom2357/tauri-test-app.git
cd tauri-test-app
npm install
npm install --prefix server
node server/index.js
```

Then, in a second terminal:

```bash
npm run dev
```

Open `http://localhost:1420`.

For the real desktop window on Windows, install [Rust](https://www.rust-lang.org/tools/install) as well, then run `npm run tauri dev` in the second terminal.
