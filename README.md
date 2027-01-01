# Rev.perakit.ai

An interview practice app with a web client, a real-time gateway and an optional Electron overlay. The mock interview mode lets you rehearse spoken answers and review feedback.

**Use with permission.** Ask everyone involved before capturing audio or screen content. Follow the rules of the interview or assessment. Provider services may process submitted content, and screen sharing can expose overlays.

## Try a practice round without API keys

Install Node.js 20 or newer and npm, then start the web client from the repository root.

```sh
cd code
npm ci
npm run web
```

Open [Mock interview](http://localhost:3000/mock), choose a role and interview type, then select **Start local practice**. The first question uses your role. The next three are fixed prompts for the selected round. Type your answers, review them and use **Copy report** or **Print / Save PDF** before leaving the page. Local practice keeps answers in memory in this tab. Refreshing clears them. This mode does not request microphone access, send answers to a provider or assign an AI score.

## Voice interviews and AI feedback

For a fresh checkout, run the following commands. If you already installed the workspace, continue with the environment file step.

```sh
git clone https://github.com/ahmadkhan-csbs/Rev.perakit.ai.git
cd Rev.perakit.ai/code
npm install
cp .env.example .env
```

On PowerShell, use `Copy-Item .env.example .env` for the last step. Configure the providers you use in [the environment template](code/.env.example) and keep your keys in the local `.env` file. Check provider pricing and quotas before starting a session.

Start each process in its own terminal from `code/`.

| Command | Purpose |
| --- | --- |
| `npm run gateway` | Start the API and WebSocket service on port 8080 |
| `npm run web` | Start the web app on port 3000 |
| `npm run desktop` | Launch the optional Electron client |
| `npm run typecheck` | Check workspaces that provide a typecheck script |

Open [Mock interview](http://localhost:3000/mock) and select **Start AI interview**. The gateway requires Deepgram at startup and uses Groq or Gemini for questions and evaluation. The browser defaults to `ws://localhost:8080`. Set `NEXT_PUBLIC_GATEWAY_URL` before starting or building the web client to use a different WebSocket address.

Voice capture starts only after you choose the microphone or enable auto-listening. Check the transcript before continuing. Pace includes time spent reading and typing. If an evaluation fails, you can save the answers without a score or retry the evaluation from the same tab. Audio loopback and desktop capture behavior depend on the operating system.

## Verify practice changes

With the dependencies installed, run these checks from `code/`.

```sh
npm run typecheck
npx tsx --test apps/gateway/scripts/workspace.test.ts
npm run build --workspace=@rev/web
```

For browser tests, start the built client with `npm run start --workspace=@rev/web`. In another terminal with Python Playwright and Chromium installed, run `python apps/web/tests/practice.py -v` from `code/`. The suite simulates gateway messages and microphone permissions. Set `CHROMIUM_PATH` if using a system browser.

## Repository guide

- [Web client](code/apps/web) handles sessions and practice.
- [Gateway](code/apps/gateway) connects the client to model and transcription services.
- [Desktop client](code/apps/desktop) contains the overlay and keyboard controls.
- [Shared packages](code/packages) contain AI, transcription and database code.

## ⚖️ License & Disclaimer

This project is licensed under the MIT License. It is intended for educational purposes, mock interview preparation, and real-time accessibility assistance.
