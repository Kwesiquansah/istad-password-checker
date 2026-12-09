# ISTAD PassCheck

A React-based password-strength checker built to support cybersecurity awareness and encourage better password hygiene.

## Overview

ISTAD PassCheck evaluates a password against five visible composition checks and provides immediate feedback through a strength label and progress indicator. The interface also includes an embedded cybersecurity Q&A chatbot with predefined ISTAD/CSIRT responses and an optional Gemini API integration.

## Features

### Password assessment
The checker evaluates whether a password:
- Contains at least 8 characters.
- Includes a lowercase letter.
- Includes an uppercase letter.
- Includes a number.
- Includes a special character from the configured character set.

It displays a score-based label (Very Weak through Very Strong), a progress indicator, and which checks have been met.

### Cybersecurity chatbot
The interface includes a chatbot with predefined answers about ISTAD, CSIRT, phishing, incident reporting, and general cybersecurity guidance. For other questions, the current implementation can call the Google Gemini API.

## Technology

- React 18
- JavaScript (ES modules)
- Vite
- Tailwind CSS
- Google Gemini API integration (optional chatbot functionality)

## Run locally

### Requirements
- Node.js
- npm

### Installation

```bash
git clone https://github.com/Kwesiquansah/istad-password-checker.git
cd istad-password-checker
npm install
npm run dev
```

Vite will print the local development URL in the terminal.

### Production build

```bash
npm run build
npm run preview
```

## Important security notes

- The password assessment is a client-side, rule-based composition check. It is an educational indicator, not a formal entropy calculation, password audit, or check against known breached-password datasets.
- Do not enter real, reused, or sensitive passwords into a demonstration site. Avoid logging or transmitting password values.
- **API key handling:** Never commit API keys to a public repository or expose them in browser-side code. The Gemini integration must use a key stored securely on a backend/server-side environment, with appropriate restrictions and rotation. Any key previously committed publicly should be revoked and replaced.

## Scope and intended use

This project is intended for cybersecurity education, password-hygiene awareness, and demonstration purposes. It should not be treated as a substitute for a dedicated password manager, identity system, or professional security assessment.

## Contributing

Bug reports, suggestions, and improvements are welcome. Please open an issue or submit a pull request.

## License

No license has been specified yet. Unless a license is added, the repository remains under the default copyright terms; reuse and redistribution are not automatically granted.
