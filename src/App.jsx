import React, { useState, useEffect } from 'react';

// Main App Component
export default function App() {
  // State to hold the password input
  const [password, setPassword] = useState('');
  // State to hold the strength analysis result, updated for light theme
  const [strength, setStrength] = useState({
    score: 0,
    feedback: [],
    color: 'text-gray-500',
    strengthText: 'Enter a password to check',
  });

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
                color = 'text-yellow-500';
                break;
            case 4:
                strengthText = 'Strong';
                color = 'text-blue-500';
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
    // Main container with gradient background
    <div className="bg-gradient-to-br from-gray-50 to-gray-200 min-h-screen flex items-center justify-center font-sans text-gray-800 p-4">
      {/* --- Password Checker Column --- */}
      <div className="w-full max-w-md">
        <div className="bg-white rounded-lg shadow-xl p-6 md:p-8 border border-gray-200/80">

          {/* --- Header --- */}
          <div className="text-center mb-8">
            <img 
              src="https://www.knust.edu.gh/themes/knust/images/knust-logo.png" 
              alt="KNUST Logo"
              className="w-16 h-16 mx-auto mb-4"
              onError={(e) => { e.target.onerror = null; e.target.src='https://placehold.co/64x64/ffffff/1f2937?text=KNUST'; }}
            />
            <h1 className="text-3xl font-bold text-gray-900">ISTAD PassCheck</h1>
            <p className="text-gray-600 mt-2">Check the strength of your password</p>
          </div>

          {/* --- Password Input --- */}
          <div className="relative mb-6">
            <input
              type="text"
              value={password}
              onChange={handlePasswordChange}
              placeholder="Enter your password"
              className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500 text-gray-900 placeholder-gray-400 transition-all duration-300"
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
                          strength.score === 3 ? 'bg-yellow-500' :
                          strength.score === 4 ? 'bg-blue-500' : 'bg-green-500'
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
    </div>
  );
}
