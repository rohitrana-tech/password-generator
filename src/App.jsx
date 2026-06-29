import { useState, useCallback, useEffect, useRef } from 'react'
import { SignedIn, SignedOut, SignInButton, UserButton, useAuth } from "@clerk/clerk-react";

function App() {
  const [length, setLength] = useState(8)
  const [numberAllowed, setNumberAllowed] = useState(false)
  const [charAllowed, setCharAllowed] = useState(false)
  const [uppercaseAllowed, setUppercaseAllowed] = useState(true)
  const [lowercaseAllowed, setLowercaseAllowed] = useState(true)
  const [isPassphrase, setIsPassphrase] = useState(false)
  
  const [password, setPassword] = useState("")
  const [strength, setStrength] = useState("Weak")

  // State for the password vault
  const { getToken, isSignedIn } = useAuth();
  const [savedPasswords, setSavedPasswords] = useState([]);
  const [passwordLabel, setPasswordLabel] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const passwordRef = useRef(null)

  const wordList = [
    "apple", "mango", "sunset", "coffee", "window", "laptop", 
    "ocean", "mountain", "river", "forest", "guitar", "rocket", 
    "planet", "chair", "table", "book", "pencil", "bottle", 
    "keyboard", "mouse", "puzzle", "shadow", "bridge", "desert"
  ]

  const copyPasswordToClipboard = useCallback((textToCopy) => {
    const targetText = textToCopy || password;
    if (!textToCopy) {
        passwordRef.current?.select()
    }
    window.navigator.clipboard.writeText(targetText)
  }, [password])

  const evaluateStrength = (pass) => {
    let score = 0;
    if (!pass) return setStrength("");
    if (pass.length >= 8) score += 1;
    if (pass.length >= 12) score += 1;
    if (/[A-Z]/.test(pass)) score += 1;
    if (/[a-z]/.test(pass)) score += 1;
    if (/[0-9]/.test(pass)) score += 1;
    if (/[^A-Za-z0-9]/.test(pass)) score += 1; 

    if (isPassphrase && pass.length > 15) return setStrength("Strong");

    if (score <= 2) setStrength("Weak");
    else if (score <= 4) setStrength("Medium");
    else setStrength("Strong");
  }

  const passwordGenerator = useCallback(() => {
    let pass = ""
    if (isPassphrase) {
      let numWords = Math.max(3, Math.min(6, Math.floor(length / 4)));
      let selectedWords = [];
      for (let i = 0; i < numWords; i++) {
        selectedWords.push(wordList[Math.floor(Math.random() * wordList.length)]);
      }
      pass = selectedWords.join("-");
      setPassword(pass);
      evaluateStrength(pass);
      return; 
    }

    let str = ""
    if (uppercaseAllowed) str += "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
    if (lowercaseAllowed) str += "abcdefghijklmnopqrstuvwxyz"
    if (numberAllowed) str += "0123456789"
    if (charAllowed) str += "!@#$%^&*-_+=[]{}~`"

    if (str.length === 0) {
      setPassword("")
      setStrength("") 
      return
    }

    for (let i = 1; i <= length; i++) {
      let char = Math.floor(Math.random() * str.length)
      pass += str.charAt(char)
    }
    setPassword(pass)
    evaluateStrength(pass) 
  }, [length, numberAllowed, charAllowed, uppercaseAllowed, lowercaseAllowed, isPassphrase]) 

  useEffect(() => {
    passwordGenerator()
  }, [passwordGenerator])

  // Fetch Passwords from Database
  const fetchVault = useCallback(async () => {
    if (!isSignedIn) return;
    try {
      const token = await getToken();
      const response = await fetch('http://localhost:5000/api/passwords', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setSavedPasswords(data);
      }
    } catch (error) {
      console.error("Error fetching vault:", error);
    }
  }, [isSignedIn, getToken]);

  useEffect(() => {
    fetchVault();
  }, [fetchVault]);

  // Save Password to Database
  const saveToVault = async () => {
    if (!password || !passwordLabel.trim()) return alert("Please generate a password and enter a label.");
    setIsSaving(true);
    try {
      const token = await getToken();
      const response = await fetch('http://localhost:5000/api/passwords', {
        method: 'POST',
        headers: { 
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify({ encryptedPassword: password, label: passwordLabel })
      });
      
      if (response.ok) {
        setPasswordLabel(""); 
        fetchVault(); 
      }
    } catch (error) {
      console.error("Error saving password:", error);
    } finally {
      setIsSaving(false);
    }
  };

  // --- NEW: DELETE FUNCTION ---
  // Notice how it sits right below the save function, outside of the return() block
  const deleteFromVault = async (id) => {
    if (!window.confirm("Are you sure you want to delete this password?")) return;

    try {
      const token = await getToken();
      const response = await fetch(`http://localhost:5000/api/passwords/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (response.ok) {
        // This instantly removes the item from the UI without needing to refresh the page
        setSavedPasswords(prev => prev.filter(item => item._id !== id));
      }
    } catch (error) {
      console.error("Error deleting password:", error);
    }
  };

  return (
    <div className="w-full min-h-screen bg-gray-900 flex flex-col items-center py-12 px-4 font-sans">
      
      {/* Header */}
      <div className="w-full max-w-xl flex justify-between items-center mb-8">
        <h1 className='text-white text-3xl font-bold'>Password Generator</h1>
        <div>
          <SignedOut>
            <div className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors cursor-pointer font-semibold shadow-lg">
              <SignInButton mode="modal" />
            </div>
          </SignedOut>
          <SignedIn>
            <div className="border-2 border-gray-700 rounded-full p-1">
                <UserButton appearance={{ elements: { avatarBox: "w-10 h-10" } }} />
            </div>
          </SignedIn>
        </div>
      </div>

      {/* Main Generator Card */}
      <div className="w-full max-w-xl shadow-2xl rounded-xl px-6 py-8 bg-gray-800 text-orange-500 mb-8 border border-gray-700">
        
        <div className="flex justify-center gap-6 mb-8">
          <label className="flex items-center gap-2 text-sm font-semibold cursor-pointer text-gray-300 hover:text-white transition">
            <input type="radio" checked={!isPassphrase} onChange={() => setIsPassphrase(false)} className="cursor-pointer accent-blue-500 w-4 h-4" />
            Random Characters
          </label>
          <label className="flex items-center gap-2 text-sm font-semibold cursor-pointer text-gray-300 hover:text-white transition">
            <input type="radio" checked={isPassphrase} onChange={() => setIsPassphrase(true)} className="cursor-pointer accent-blue-500 w-4 h-4" />
            Passphrase
          </label>
        </div>

        <div className="flex shadow-inner rounded-lg overflow-hidden mb-4 border border-gray-600 focus-within:border-blue-500 transition-colors">
          <input
            type="text"
            value={password}
            className="outline-none w-full py-3 px-4 bg-gray-900 text-white font-mono text-xl tracking-wider"
            readOnly
            ref={passwordRef}
          />
          <button onClick={() => copyPasswordToClipboard()} className='outline-none bg-blue-600 text-white px-6 py-3 font-bold hover:bg-blue-700 transition-colors active:bg-blue-800 cursor-pointer'>
            COPY
          </button>
        </div>

        <div className="mb-8 px-1">
          <div className="flex justify-between items-center mb-2">
            <span className="text-xs font-bold text-gray-400 tracking-widest uppercase">Strength</span>
            <span className={`text-sm font-black uppercase tracking-wide ${strength === 'Weak' ? 'text-red-500' : strength === 'Medium' ? 'text-yellow-500' : strength === 'Strong' ? 'text-green-500' : 'text-gray-500'}`}>
              {strength || "None"}
            </span>
          </div>
          <div className="w-full bg-gray-700 h-2 rounded-full overflow-hidden">
            <div className={`h-full transition-all duration-500 ease-out ${strength === 'Weak' ? 'w-1/3 bg-red-500' : strength === 'Medium' ? 'w-2/3 bg-yellow-500' : strength === 'Strong' ? 'w-full bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.5)]' : 'w-0 bg-transparent'}`}></div>
          </div>
        </div>

        {/* Save to Vault Section */}
        <SignedIn>
            <div className="flex flex-col sm:flex-row gap-3 mb-8 p-4 bg-gray-900/50 rounded-lg border border-gray-700/50">
                <input 
                    type="text" 
                    placeholder="Label (e.g., Facebook, Gmail)" 
                    value={passwordLabel}
                    onChange={(e) => setPasswordLabel(e.target.value)}
                    className="flex-1 px-3 py-2 rounded bg-gray-800 text-white outline-none border border-gray-600 focus:border-blue-500"
                />
                <button 
                    onClick={saveToVault}
                    disabled={isSaving}
                    className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-6 rounded transition-colors disabled:opacity-50"
                >
                    {isSaving ? "Saving..." : "Save to Vault"}
                </button>
            </div>
        </SignedIn>

        <div className='flex flex-col gap-y-6 text-sm font-medium'>
          <div className='flex items-center gap-x-4 bg-gray-900/50 p-4 rounded-lg'>
            <input type="range" min={6} max={30} value={length} onChange={(e) => {setLength(e.target.value)}} className='cursor-pointer w-full accent-blue-500' />
            <label className="min-w-[100px] text-gray-300 font-bold bg-gray-800 px-3 py-1 rounded text-center">
              {isPassphrase ? "Words: " : "Length: "} <span className="text-white">{length}</span>
            </label>
          </div>
          
          {!isPassphrase && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 bg-gray-900/50 rounded-lg">
              <label className="flex items-center gap-x-2 cursor-pointer text-gray-300 hover:text-white transition">
                <input type="checkbox" checked={uppercaseAllowed} onChange={() => setUppercaseAllowed((prev) => !prev)} className="cursor-pointer w-4 h-4 accent-blue-500 rounded" /> A-Z
              </label>
              <label className="flex items-center gap-x-2 cursor-pointer text-gray-300 hover:text-white transition">
                <input type="checkbox" checked={lowercaseAllowed} onChange={() => setLowercaseAllowed((prev) => !prev)} className="cursor-pointer w-4 h-4 accent-blue-500 rounded" /> a-z
              </label>
              <label className="flex items-center gap-x-2 cursor-pointer text-gray-300 hover:text-white transition">
                <input type="checkbox" checked={numberAllowed} onChange={() => setNumberAllowed((prev) => !prev)} className="cursor-pointer w-4 h-4 accent-blue-500 rounded" /> 0-9
              </label>
              <label className="flex items-center gap-x-2 cursor-pointer text-gray-300 hover:text-white transition">
                <input type="checkbox" checked={charAllowed} onChange={() => setCharAllowed((prev) => !prev )} className="cursor-pointer w-4 h-4 accent-blue-500 rounded" /> !@#
              </label>
            </div>
          )}
        </div>
      </div>

      {/* Password Vault UI */}
      <SignedIn>
          <div className="w-full max-w-xl">
              <h2 className="text-white text-xl font-bold mb-4 flex items-center gap-2">
                  <svg className="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path></svg>
                  Your Secure Vault
              </h2>
              <div className="bg-gray-800 rounded-xl shadow-lg border border-gray-700 overflow-hidden">
                  {savedPasswords.length === 0 ? (
                      <p className="text-gray-400 text-center py-8">No passwords saved yet. Generate one above!</p>
                  ) : (
                      
                      // --- NEW: DELETE BUTTON UI ---
                      // Notice the 'group' class in the <li> and the new delete button next to the copy button.
                      <ul className="divide-y divide-gray-700">
                          {savedPasswords.map((item) => (
                              <li key={item._id} className="p-4 hover:bg-gray-700/50 transition-colors flex justify-between items-center group">
                                  <div>
                                      <p className="text-white font-bold">{item.label}</p>
                                      <p className="text-gray-400 font-mono text-sm mt-1">{item.encryptedPassword}</p>
                                  </div>
                                  <div className="flex gap-2">
                                    <button onClick={() => copyPasswordToClipboard(item.encryptedPassword)} className="text-blue-400 hover:text-blue-300 text-sm font-semibold bg-blue-900/30 px-3 py-1 rounded transition-colors">
                                        Copy
                                    </button>
                                    <button onClick={() => deleteFromVault(item._id)} className="text-red-400 hover:text-red-300 text-sm font-semibold bg-red-900/30 px-3 py-1 rounded transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100">
                                        Delete
                                    </button>
                                  </div>
                              </li>
                          ))}
                      </ul>
                  )}
              </div>
          </div>
      </SignedIn>

    </div>
  )
}

export default App