# ISTAD PassCheck

A React-based password-strength checker developed to support cybersecurity awareness and promote better password hygiene. The application also includes an embedded cybersecurity Q&A chatbot.

## Features

### Password assessment
The checker evaluates five composition rules:
- At least 8 characters.
- At least one lowercase letter.
- At least one uppercase letter.
- At least one number.
- At least one configured special character.

It provides an immediate score, strength label, progress indicator, and rule-by-rule feedback.

### Cybersecurity chatbot
The interface includes predefined responses about ISTAD, CSIRT, phishing, incident reporting, and general cybersecurity practices. Other questions are sent to a server-side endpoint, which calls the Google Gemini API. The browser never receives the Gemini API key.

## Technology

- React 18 and JavaScript
- Vite
- Tailwind CSS
- Node.js built-in HTTP server
- Google Gemini API (server-side integration)

## Requirements

- Node.js 18.17 or later
- npm
- A Google Gemini API key for AI-generated chatbot replies

## Run locally

1. Clone the repository and install dependencies:

   ```bash
   git clone https://github.com/Kwesiquansah/istad-password-checker.git
   cd istad-password-checker
   npm install
   ```

2. Create your local environment file:

   **macOS/Linux**
   ```bash
   cp .env.example .env
   ```

   **Windows PowerShell**
   ```powershell
   Copy-Item .env.example .env
   ```

3. Open `.env` and set your newly created Gemini API key:

   ```env
   GEMINI_API_KEY=put-your-new-key-here
   GEMINI_MODEL=gemini-3.8-flash
   PORT=3001
   ```

   Do not commit `.env` or paste the API key into frontend code.

4. Start the frontend and backend together:

   ```bash
   npm run dev
   ```

   Open the Vite URL printed in the terminal. Vite proxies `/api` requests to the local Node.js server.

## Production

Build the frontend and start the Node.js server:

```bash
npm run build
npm start
```

The server serves the built frontend and the `/api/chat` endpoint. Set `GEMINI_API_KEY` and, optionally, `GEMINI_MODEL` and `PORT` as environment variables in your hosting platform. Do not expose these values as frontend build-time variables (for example, do not use a `VITE_*` prefix).

## API

### `POST /api/chat`

Accepts a JSON body containing recent chat messages:

```json
{
  "messages": [
    { "role": "user", "text": "What is phishing?" },
    { "role": "bot", "text": "Phishing is a social-engineering attack..." }
  ]
}
```

Returns:

```json
{ "text": "The chatbot response" }
```

The server validates request sizes, limits message lengths and history size, applies a basic per-IP request limit, and sends the Gemini key only in a server-to-server request using the `x-goog-api-key` header.

## Security considerations

- **Rotate exposed credentials:** Any Gemini API key previously committed to this public repository must be revoked in Google AI Studio and replaced. Removing a key from the latest source does not make the old key safe.
- **Keep secrets server-side:** Store `GEMINI_API_KEY` in the deployment platform's secret/environment-variable manager or in a local ignored `.env` file. Never commit `.env`.
- **Password checking scope:** The password checker is a client-side, rule-based composition check. It is an educational indicator, not a formal entropy calculation or a check against known breached-password datasets.
- **Do not submit real passwords:** This demonstration should not be used to test passwords that are active, reused, or sensitive.

## Scope

This project is intended for cybersecurity education, password-hygiene awareness, and demonstration purposes. It is not a substitute for a password manager, identity system, or professional security assessment.

## Contributing

Bug reports, suggestions, and improvements are welcome. Please open an issue or submit a pull request.

## License

No license has been specified. Unless a license is added, the repository remains under default copyright terms; reuse and redistribution are not automatically granted.
