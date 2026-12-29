# Rev.perakit.ai

An interview practice app with a web client, a real-time gateway and an optional Electron overlay. The mock interview mode lets you rehearse spoken answers and review feedback.

**Use with permission.** Ask everyone involved before capturing audio or screen content. Follow the rules of the interview or assessment. Provider services may process submitted content, and screen sharing can expose overlays.

## Quick start

Install Node.js 20 or newer and npm. From a terminal, run the following commands.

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

Open [mock practice](http://localhost:3000/mock) to rehearse an answer. Audio loopback and desktop capture behavior depend on the operating system.

## Repository guide

- [Web client](code/apps/web) handles sessions and practice.
- [Gateway](code/apps/gateway) connects the client to model and transcription services.
- [Desktop client](code/apps/desktop) contains the overlay and keyboard controls.
- [Shared packages](code/packages) contain AI, transcription and database code.

## ⚖️ License & Disclaimer

This project is licensed under the MIT License. It is intended for educational purposes, mock interview preparation, and real-time accessibility assistance.
