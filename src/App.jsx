import React, { useState, useEffect, useRef } from 'react';

// --- PasswordChecker Component ---
const PasswordChecker = () => {
  const [password, setPassword] = useState('');
  const [strength, setStrength] = useState({
    score: 0,
    feedback: [],
    color: 'text-gray-500',
    strengthText: 'Enter a password to check',
  });

  // Removed backgroundStyle as it's now handled by the className on the div
  const backgroundStyle = {};

  const checkPasswordStrength = (pw) => {
    let score = 0;
    let feedback = [];

    feedback.push({ message: 'At least 8 characters long', met: pw.length >= 8 });
    if (pw.length >= 8) score += 1;

    feedback.push({ message: 'Contains a lowercase letter', met: /[a-z]/.test(pw) });
    if (/[a-z]/.test(pw)) score += 1;

    feedback.push({ message: 'Contains an uppercase letter', met: /[A-Z]/.test(pw) });
    if (/[A-Z]/.test(pw)) score += 1;

    feedback.push({ message: 'Contains a number', met: /\d/.test(pw) });
    if (/\d/.test(pw)) score += 1;

    feedback.push({ message: 'Contains a special character', met: /[!@#$%^&*(),.?":{}|<>]/.test(pw) });
    if (/[!@#$%^&*(),.?":{}|<>]/.test(pw)) score += 1;

    let color = 'text-gray-500';
    let strengthText = 'Enter a password to check';

    if (pw.length > 0) {
        switch (score) {
            case 0:
                strengthText = 'Very Weak';
                color = 'text-red-500';
                break;
            case 1:
                strengthText = 'Weak';
                color = 'text-orange-500';
                break;
            case 2:
                strengthText = 'Medium';
                color = 'text-amber-500';
                break;
            case 3:
                strengthText = 'Good';
                color = 'text-lime-500';
                break;
            case 4:
                strengthText = 'Strong';
                color = 'text-green-500';
                break;
            case 5:
                strengthText = 'Very Strong';
                color = 'text-green-700';
                break;
            default:
                strengthText = 'Enter a password to check';
        }
    }

    return { score, feedback, color, strengthText };
  };

  useEffect(() => {
    const strengthResult = checkPasswordStrength(password);
    setStrength(strengthResult);
  }, [password]);

  const handlePasswordChange = (e) => {
    setPassword(e.target.value);
  };

  return (
    <div
      // This component's background will now fill the entire screen as it's the only direct child of App
      className="bg-gradient-to-br from-blue-500 to-purple-600 flex flex-col items-center justify-center font-sans text-gray-800 p-4 py-8 rounded-xl min-h-screen w-full"
      // Removed style={backgroundStyle} as it's no longer needed
    >
      <div className="w-full max-w-md">
        <div className="bg-white/95 backdrop-blur-sm rounded-lg shadow-xl p-6 md:p-8 border border-gray-200/80">
          <div className="text-center mb-8">
            <img
              src="http://googleusercontent.com/file_content/2"
              alt="KNUST-ISTAD Logo"
              className="h-16 w-auto mx-auto mb-4"
              onError={(e) => { e.target.onerror = null; e.target.src='https://placehold.co/128x64/ffffff/1f2937?text=KNUST-ISTAD'; }}
            />
            {/* Padlock icon is here and visible */}
            <img
                src="https://placehold.co/40x40/007bff/ffffff?text=%F0%9F%94%92" // Lock icon URL
                alt="Lock Icon"
                className="w-10 h-10 mx-auto mb-4 animate-pulse" // Centered and animated
                onError={(e) => { e.target.onerror = null; e.target.src="https://placehold.co/40x40/cccccc/000000?text=Icon"; }} // Fallback
            />
            <h1 className="text-3xl font-bold text-green-800">ISTAD PassCheck</h1>
            <p className="text-gray-600 mt-2">Check the strength of your password</p>
          </div>

          <div className="relative mb-6">
            <input
              type="password"
              value={password}
              onChange={handlePasswordChange}
              placeholder="Enter your password"
              className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 text-gray-900 placeholder-gray-400 transition-all duration-300"
              autoComplete="new-password"
            />
          </div>

          <div className="mb-6">
              <div className="h-2 w-full bg-gray-200 rounded-full mb-2">
                  <div
                      className={`h-full rounded-full transition-all duration-300 ${
                          strength.score === 0 ? 'bg-transparent' :
                          strength.score === 1 ? 'bg-red-500' :
                          strength.score === 2 ? 'bg-orange-500' :
                          strength.score === 3 ? 'bg-amber-500' :
                          strength.score === 4 ? 'bg-lime-500' : 'bg-green-500'
                      }`}
                      style={{ width: `${strength.score * 20}%` }}
                  ></div>
              </div>
              <p className={`text-right font-semibold text-sm ${strength.color}`}>
                  {strength.strengthText}
              </p>
          </div>

          <div className="space-y-2 text-sm">
            {strength.feedback.map((item, index) => (
              <div key={index} className="flex items-center">
                <svg
                  className={`w-4 h-4 mr-2 transition-colors duration-300 ${
                    item.met ? 'text-green-500' : 'text-gray-500'
                  }`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d={item.met ? "M5 13l4 4L19 7" : "M6 18L18 6M6 6l12 12"}
                  ></path>
                </svg>
                <span className={item.met ? 'text-gray-700' : 'text-gray-500'}>
                  {item.message}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="w-full max-w-md mt-8">
          <div className="bg-white/95 backdrop-blur-sm rounded-lg shadow-lg p-6 border border-gray-200/80">
              <h2 className="text-xl font-bold text-green-800 mb-4 text-center">Password Examples</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                      <div className="flex items-center mb-2">
                          <svg className="w-5 h-5 text-red-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                          <h3 className="font-semibold text-red-500">Weak</h3>
                      </div>
                      <ul className="space-y-2 text-gray-600 text-sm font-mono bg-red-50 p-3 rounded-md">
                          <li>password</li>
                          <li>12345678</li>
                          <li>qwerty</li>
                          <li>user1234</li>
                      </ul>
                  </div>
                  <div>
                      <div className="flex items-center mb-2">
                          <svg className="w-5 h-5 text-green-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                          <h3 className="font-semibold text-green-500">Strong</h3>
                      </div>
                      <ul className="space-y-2 text-gray-600 text-sm font-mono bg-green-50 p-3 rounded-md">
                          <li>ILoveKNUst@1234</li>
                          <li>R!valry_24!</li>
                          <li>P@$$w0rdStr0ng</li>
                          <li>BlueDolphin-99!</li>
                      </ul>
                  </div>
              </div>
          </div>
      </div>
    </div>
  );
};

// --- Chatbot Component ---
const Chatbot = ({ onClose }) => {
    const [chatHistory, setChatHistory] = useState([]);
    const [currentMessage, setCurrentMessage] = useState('');
    const [isThinking, setIsThinking] = useState(false);
    const chatEndRef = useRef(null);

    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [chatHistory]);

    const cleanMarkdown = (text) => {
        let cleanedText = text.replace(/\*\*(.*?)\*\*/g, '$1');
        cleanedText = cleanedText.replace(/\*(.*?)\*/g, '$1');
        cleanedText = cleanedText.replace(/^#+\s*/gm, '');
        cleanedText = cleanedText.replace(/^[*-]\s*/gm, '');
        cleanedText = cleanedText.replace(/\n\s*\n/g, '\n');
        return cleanedText.trim();
    };

    const sendMessage = async () => {
        const userMessage = currentMessage.trim();
        if (!userMessage) return;

        setChatHistory(prev => [...prev, { role: 'user', text: userMessage }]);
        setCurrentMessage('');
        setIsThinking(true);

        try {
            const payloadContents = [
                ...chatHistory.map(msg => ({
                    role: msg.role === 'bot' ? 'model' : msg.role,
                    parts: [{ text: msg.text }]
                })),
                { role: 'user', parts: [{ text: userMessage }] }
            ];

            const generationConfig = {
                maxOutputTokens: 80,
                temperature: 0.7,
            };

            const payload = {
                contents: payloadContents,
                generationConfig: generationConfig
            };

            // IMPORTANT: Replace "AIzaSyD7VfA8H-60FAv0Sv5WA50c5ZwYvlPjD4Q" with your actual Gemini API Key.
            // Get your API key from Google AI Studio: https://aistudio.google.com/app/apikey
            const apiKey = "AIzaSyD7VfA8H-60FAv0Sv5WA50c5ZwYvlPjD4Q"; // <--- PLACE YOUR API KEY HERE ---!

            const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`;

            const response = await fetch(apiUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            if (!response.ok) {
                let errorDetails = `HTTP error! status: ${response.status}`;
                let botErrorMessage = "An error occurred while getting a response. Please try again.";

                try {
                    const errorJson = await response.json();
                    errorDetails += ` - Details: ${JSON.stringify(errorJson)}`;
                    if (response.status === 401) {
                        botErrorMessage = "Authentication failed (Error 401). Please ensure your API key is correctly configured and valid.";
                    } else if (errorJson.error && errorJson.error.message) {
                        botErrorMessage = `API Error: ${errorJson.error.message}`;
                    }
                } catch (jsonError) {
                    const errorText = await response.text();
                    errorDetails += ` - Response text: ${errorText}`;
                    if (response.status === 401) {
                        botErrorMessage = "Authentication failed (Error 401). Please ensure your API key is correctly configured and valid.";
                    }
                }
                console.error("API Response Error:", errorDetails);
                setChatHistory(prev => [...prev, { role: 'bot', text: botErrorMessage }]);
                return;
            }

            const result = await response.json();

            if (result.candidates && result.candidates.length > 0 &&
                result.candidates[0].content && result.candidates[0].content.parts &&
                result.candidates[0].content.parts.length > 0) {
                let botResponseText = result.candidates[0].content.parts[0].text;
                botResponseText = cleanMarkdown(botResponseText);
                setChatHistory(prev => [...prev, { role: 'bot', text: botResponseText }]);
            } else {
                setChatHistory(prev => [...prev, { role: 'bot', text: "Sorry, I couldn't get a valid response from the AI. The response structure was unexpected. Please try again." }]);
                console.error("Unexpected API response structure:", result);
            }
        } catch (error) {
            console.error("Error generating content:", error);
            setChatHistory(prev => [...prev, { role: 'bot', text: "An error occurred while connecting to the AI. Please check your network connection or try again." }]);
        } finally {
            setIsThinking(false);
        }
    };

    const handleKeyPress = (e) => {
        if (e.key === 'Enter' && !isThinking) {
            sendMessage();
        }
    };

    return (
        // FIX: Removed bg-black bg-opacity-50 and flex/items-center/justify-center from here.
        // This div now directly positions the chatbot window.
        <div className="fixed bottom-4 right-4 z-50 rounded-xl overflow-hidden">
            <div className="bg-white rounded-xl shadow-2xl w-80 h-[500px] flex flex-col border border-gray-200 relative overflow-hidden"> {/* Fixed width and height */}
                <header className="bg-gradient-to-r from-blue-600 to-purple-700 text-white p-3 rounded-t-xl shadow-md flex items-center justify-between"> {/* Smaller padding */}
                    <h1 className="text-lg font-bold">CSIRT Chatbot</h1> {/* Smaller font size */}
                    <button
                        onClick={onClose}
                        className="text-white text-xl font-bold leading-none hover:text-gray-200 transition-colors"
                        aria-label="Close Chatbot"
                    >
                        &times;
                    </button>
                </header>

                <div className="flex-1 p-3 overflow-y-auto space-y-3 text-sm"> {/* Smaller padding and font size */}
                    {chatHistory.length === 0 && (
                        <div className="text-center text-gray-500 mt-4"> {/* Smaller margin-top */}
                            Welcome! Ask me anything about CSIRT, cybersecurity, or IT.
                        </div>
                    )}
                    {chatHistory.map((msg, index) => (
                        <div
                            key={index}
                            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                        >
                            <div
                                className={`max-w-[85%] p-2 rounded-lg shadow-sm ${ // Adjusted max-width and padding
                                    msg.role === 'user'
                                        ? 'bg-blue-500 text-white rounded-br-none'
                                        : 'bg-gray-200 text-gray-800 rounded-bl-none'
                                }`}
                            >
                                {msg.text}
                            </div>
                        </div>
                    ))}
                    {isThinking && (
                        <div className="flex justify-start">
                            <div className="max-w-[85%] p-2 rounded-lg shadow-sm bg-gray-200 text-gray-800 rounded-bl-none">
                                <span className="animate-pulse">Thinking...</span>
                            </div>
                        </div>
                    )}
                    <div ref={chatEndRef} />
                </div>

                <div className="p-3 border-t border-gray-200 flex items-center"> {/* Smaller padding */}
                    <input
                        type="text"
                        value={currentMessage}
                        onChange={(e) => setCurrentMessage(e.target.value)}
                        onKeyPress={handleKeyPress}
                        placeholder="Type your message..."
                        className="flex-1 px-3 py-1.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition duration-200 mr-2 text-sm" // Smaller padding and font size
                        disabled={isThinking}
                    />
                    <button
                        onClick={sendMessage}
                        className={`bg-blue-600 text-white font-semibold py-1.5 px-3 rounded-lg shadow-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition duration-300 ease-in-out transform hover:-translate-y-0.5 ${
                            isThinking ? 'opacity-70 cursor-not-allowed' : ''
                        }`}
                        disabled={isThinking}
                    >
                        Send
                    </button>
                </div>
            </div>
        </div>
    );
};


// --- Main App Component (Container for both features) ---
export default function App() {
  const [showChatbotModal, setShowChatbotModal] = useState(false);

  // Show chatbot modal on initial load
  useEffect(() => {
    setShowChatbotModal(true);
  }, []);

  return (
    // FIX: Removed bg-gray-100 from here. PasswordChecker now handles the full background.
    <div className="min-h-screen flex flex-col items-center justify-center font-sans antialiased">
      {/* Password Checker is the main content */}
      <PasswordChecker />

      {/* Chatbot Modal */}
      {showChatbotModal && <Chatbot onClose={() => setShowChatbotModal(false)} />}
    </div>
  );
}
