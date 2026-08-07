# Azure Mandarin Speech Setup

The application code is connected to Azure neural text-to-speech and Mandarin
pronunciation assessment. You need one Speech resource in your own Azure
account. Never paste its key into chat, browser JavaScript, GitHub, or any file
inside `public/`.

## 1. Create the Azure resource

1. Sign in to the Azure portal.
2. Create a Speech resource.
3. Open its **Keys and Endpoint** page.
4. Keep the key and exact region identifier private.

Azure requires the resource key and its matching region. A key paired with the
wrong region will fail authentication.

## 2. Configure the local server

Copy `.env.example` to `.env`, then edit only these values:

```text
SPEECH_PROVIDER=azure
AZURE_SPEECH_REGION=your-resource-region
AZURE_SPEECH_KEY=your-private-resource-key
AZURE_SPEECH_VOICE=zh-CN-XiaoxiaoNeural
```

Do not add quotation marks. `.env` is already ignored by Git.

Check the configuration without displaying the key:

```powershell
npm run check:speech-config
```

Restart the server:

```powershell
npm start
```

Then open:

```text
http://localhost:3000/api/speech/status
```

The response should report `"enabled": true` and
`"assessment": {"enabled": true, ...}`. Open the app, use an audio button,
record a short attempt, and choose **Analyze attempt**.

## 3. Configure Render

For a new Blueprint, `render.yaml` asks for the region and key without storing
their values in Git. For an existing Render service, add or update these
variables manually in **Environment**:

```text
SPEECH_PROVIDER=azure
AZURE_SPEECH_REGION=your-resource-region
AZURE_SPEECH_KEY=your-private-resource-key
AZURE_SPEECH_VOICE=zh-CN-XiaoxiaoNeural
```

Save the variables and redeploy the service. Test:

```text
https://your-service.onrender.com/api/speech/status
```

## Safety

- The subscription key stays on the Express server.
- The browser never receives or displays the key.
- Both speech endpoints validate input and rate-limit requests.
- A recording remains local for replay unless the learner explicitly chooses
  **Analyze attempt**.
- The selected attempt is converted to a 16 kHz mono WAV, sent through Express
  to Azure, processed in memory, and never written to disk or SQLite.
- Recordings are limited to 15 seconds and 800 KB.
- Azure reports pronunciation accuracy, fluency, completeness, word, and
  phoneme evidence for Mandarin. It does not return a separate Mandarin tone
  score, so the result is coaching evidence rather than teacher certification.
