import React, { useState, useEffect } from 'react';

// Main App Component
export default function App() {
  // State to hold the password input
  const [password, setPassword] = useState('');
  // State to hold the strength analysis result, updated for new theme
  const [strength, setStrength] = useState({
    score: 0,
    feedback: [],
    color: 'text-gray-500',
    strengthText: 'Enter a password to check',
  });

  // --- Background Style with embedded SVG ---
  const backgroundStyle = {
    backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23d1fae5' stroke-width='0.5'%3e%3crect x='3' y='11' width='18' height='11' rx='2' ry='2'%3e%3c/rect%3e%3cpath d='M7 11V7a5 5 0 0 1 10 0v4'%3e%3c/path%3e%3c/svg%3e")`,
    backgroundPosition: 'right -150px center',
    backgroundRepeat: 'no-repeat',
    backgroundSize: '700px 700px',
  };

  // --- Password Strength Calculation Logic ---
  const checkPasswordStrength = (pw) => {
    let score = 0;
    let feedback = [];

    // Return initial state if password is empty
    if (!pw) {
      return { score: 0, feedback: [], color: 'text-gray-500', strengthText: 'Enter a password to check' };
    }

    // Criterion 1: Length (>= 8 characters)
    if (pw.length >= 8) {
      score += 1;
      feedback.push({ message: 'At least 8 characters long', met: true });
    } else {
      feedback.push({ message: 'At least 8 characters long', met: false });
    }

    // Criterion 2: Contains lowercase letters
    if (/[a-z]/.test(pw)) {
      score += 1;
      feedback.push({ message: 'Contains a lowercase letter', met: true });
    } else {
      feedback.push({ message: 'Contains a lowercase letter', met: false });
    }

    // Criterion 3: Contains uppercase letters
    if (/[A-Z]/.test(pw)) {
      score += 1;
      feedback.push({ message: 'Contains an uppercase letter', met: true });
    } else {
      feedback.push({ message: 'Contains an uppercase letter', met: false });
    }

    // Criterion 4: Contains numbers
    if (/\d/.test(pw)) {
      score += 1;
      feedback.push({ message: 'Contains a number', met: true });
    } else {
      feedback.push({ message: 'Contains a number', met: false });
    }

    // Criterion 5: Contains special characters
    if (/[!@#$%^&*(),.?":{}|<>]/.test(pw)) {
      score += 1;
      feedback.push({ message: 'Contains a special character', met: true });
    } else {
      feedback.push({ message: 'Contains a special character', met: false });
    }

    // --- Determine Strength Level and Color ---
    let color = 'text-gray-500';
    let strengthText = 'Enter a password to check';

    if (pw.length > 0) {
        switch (score) {
            case 0:
            case 1:
                strengthText = 'Very Weak';
                color = 'text-red-500';
                break;
            case 2:
                strengthText = 'Weak';
                color = 'text-orange-500';
                break;
            case 3:
                strengthText = 'Medium';
                color = 'text-amber-500';
                break;
            case 4:
                strengthText = 'Strong';
                color = 'text-lime-500';
                break;
            case 5:
                strengthText = 'Very Strong';
                color = 'text-green-500';
                break;
            default:
                strengthText = 'Enter a password to check';
        }
    }

    return { score, feedback, color, strengthText };
  };

  // --- Handle Input Change ---
  // This effect runs whenever the password changes
  useEffect(() => {
    const strengthResult = checkPasswordStrength(password);
    setStrength(strengthResult);
  }, [password]);

  const handlePasswordChange = (e) => {
    setPassword(e.target.value);
  };

  return (
    // Added inline style for the background image
    <div 
      className="bg-green-50 min-h-screen flex flex-col items-center justify-center font-sans text-gray-800 p-4 py-8"
      style={backgroundStyle}
    >
      {/* --- Password Checker Card --- */}
      <div className="w-full max-w-md">
        <div className="bg-white/95 backdrop-blur-sm rounded-lg shadow-xl p-6 md:p-8 border border-gray-200/80">

          {/* --- Header --- */}
          <div className="text-center mb-8">
            <img 
              src="http://googleusercontent.com/file_content/0" 
              alt="KNUST-ISTAD Logo"
              className="h-16 w-auto mx-auto mb-4"
              onError={(e) => { e.target.onerror = null; e.target.src='https://placehold.co/128x64/ffffff/1f2937?text=KNUST-ISTAD'; }}
            />
            <h1 className="text-3xl font-bold text-green-800">ISTAD PassCheck</h1>
            <p className="text-gray-600 mt-2">Check the strength of your password</p>
          </div>

          {/* --- Password Input --- */}
          <div className="relative mb-6">
            <input
              type="text"
              value={password}
              onChange={handlePasswordChange}
              placeholder="Enter your password"
              className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 text-gray-900 placeholder-gray-400 transition-all duration-300"
              autoComplete="off"
            />
          </div>

          {/* --- Strength Indicator --- */}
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


          {/* --- Feedback Checklist --- */}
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

      {/* --- Password Examples Dashboard --- */}
      <div className="w-full max-w-md mt-8">
          <div className="bg-white/95 backdrop-blur-sm rounded-lg shadow-lg p-6 border border-gray-200/80">
              <h2 className="text-xl font-bold text-green-800 mb-4 text-center">Password Examples</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {/* Weak Passwords Column */}
                  <div>
                      <div className="flex items-center mb-2">
                          <svg className="w-5 h-5 text-red-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                          <h3 className="font-semibold text-red-500">Weak</h3>
                      </div>
                      <ul className="space-y-2 text-gray-600 text-sm font-mono bg-red-50 p-3 rounded-md">
                          <li>password</li>
                          <li>12345678</li>
                          <li>qwerty</li>
                          <li>user123</li>
                      </ul>
                  </div>
                  {/* Strong Passwords Column */}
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
}
