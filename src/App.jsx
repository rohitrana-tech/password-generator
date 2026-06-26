import { useState, useCallback, useEffect, useRef } from 'react'

function App() {
  // 1. Setting up the State (Variables that change)
  const [length, setLength] = useState(8)
  const [numberAllowed, setNumberAllowed] = useState(false)
  const [charAllowed, setCharAllowed] = useState(false)
  const [password, setPassword] = useState("")


  const passwordRef = useRef(null)

  // NEW: The copy function
  const copyPasswordToClipboard = useCallback(() => {
    // This highlights the text visually for the user
    passwordRef.current?.select()
    // This physically copies the text to the system clipboard
    window.navigator.clipboard.writeText(password)
  }, [password])


  // 2. The Core Generation Logic
  const passwordGenerator = useCallback(() => {
    let pass = ""
    let str = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz"
    
    // Add extra characters to the pool if checkboxes are checked
    if (numberAllowed) str += "0123456789"
    if (charAllowed) str += "!@#$%^&*-_+=[]{}~`"

    // Loop through the pool to pick random characters
    for (let i = 1; i <= length; i++) {
      let char = Math.floor(Math.random() * str.length)
      pass += str.charAt(char)
    }

    // Update the password on the screen
    setPassword(pass)

  }, [length, numberAllowed, charAllowed, setPassword])

  // 3. Trigger the generation every time a setting changes
  useEffect(() => {
    passwordGenerator()
  }, [length, numberAllowed, charAllowed, passwordGenerator])

  // 4. The UI Layout
  return (
    <div className="w-full h-screen bg-gray-900 flex justify-center items-center">
      <div className="w-full max-w-md shadow-md rounded-lg px-4 py-8 bg-gray-800 text-orange-500">
        <h1 className='text-white text-center text-2xl font-bold mb-6'>Password Generator</h1>
        
        <div className="flex shadow rounded-lg overflow-hidden mb-6 text-black">
          <input
            type="text"
            value={password}
            className="outline-none w-full py-2 px-3 bg-white font-mono text-lg"
            placeholder="Password"
            readOnly
            ref={passwordRef}
          />
          <button onClick={copyPasswordToClipboard} className='outline-none bg-blue-600 text-white px-4 py-2 font-semibold hover:bg-blue-700 transition-colors active:bg-blue-800 cursor-pointer'>
            Copy
          </button>
        </div>

        <div className='flex flex-col gap-y-4 text-sm font-medium'>
          <div className='flex items-center gap-x-3'>
            <input
              type="range"
              min={6}
              max={30}
              value={length}
              className='cursor-pointer w-full'
              onChange={(e) => {setLength(e.target.value)}}
            />
            <label className="min-w-[80px]">Length: {length}</label>
          </div>
          
          <div className="flex gap-x-6">
            <div className="flex items-center gap-x-2 cursor-pointer">
              <input
                type="checkbox"
                defaultChecked={numberAllowed}
                id="numberInput"
                className="cursor-pointer w-4 h-4"
                onChange={() => {
                  setNumberAllowed((prev) => !prev);
                }}
              />
              <label htmlFor="numberInput" className="cursor-pointer">Numbers</label>
            </div>
            
            <div className="flex items-center gap-x-2 cursor-pointer">
              <input
                type="checkbox"
                defaultChecked={charAllowed}
                id="characterInput"
                className="cursor-pointer w-4 h-4"
                onChange={() => {
                  setCharAllowed((prev) => !prev )
                }}
              />
              <label htmlFor="characterInput" className="cursor-pointer">Symbols</label>
            </div>
          </div>
        </div>

      </div>
    </div>
  )
}

export default App