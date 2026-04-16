import ChatBot from 'react-chatbotify'
import { useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from './assets/vite.svg'
import heroImg from './assets/hero.png'
import './App.css'

function App() {
  const [count, setCount] = useState(0)

  const flow = {
    start: {
      message: "Welcome! Click Multiply to begin",
      options: ["Multiply"],
      path: "multiply"
    },

    multiply: {
      message: "Enter two numbers like 3,4",
      path: async (params) => {
        const input = params.userInput || ""

        const parts = input.split(",")

        if (parts.length !== 2) {
          return {
            message: "Please enter exactly two numbers like 3,4",
            path: "multiply"
          }
        }

        const a = Number(parts[0].trim())
        const b = Number(parts[1].trim())

        try {
          const res = await fetch("http://127.0.0.1:5000/multiply", {
            method: "POST",
            headers: {
              "Content-Type": "application/json"
            },
            body: JSON.stringify({ a, b })
          })

          const data = await res.json()

          return {
            message: `Result is ${data.result}`,
            path: "start"
          }
        } catch (err) {
          return {
            message: "Error connecting to backend",
            path: "start"
          }
        }
      }
    }
  }

  return (
    <>
      <ChatBot flow={flow} />

      <section id="center">
        <div className="hero">
          <img src={heroImg} className="base" width="170" height="179" alt="" />
          <img src={reactLogo} className="framework" alt="React logo" />
          <img src={viteLogo} className="vite" alt="Vite logo" />
        </div>

        <div>
          <h1>Get started</h1>
          <p>
            Edit <code>src/App.jsx</code> and save to test <code>HMR</code>
          </p>
        </div>

        <button
          className="counter"
          onClick={() => setCount((count) => count + 1)}
        >
          Count is {count}
        </button>
      </section>

      <div className="ticks"></div>

      <section id="next-steps">
        <div id="docs">
          <h2>Documentation</h2>
          <p>Your questions, answered</p>
        </div>

        <div id="social">
          <h2>Connect with us</h2>
          <p>Join the Vite community</p>
        </div>
      </section>

      <div className="ticks"></div>
      <section id="spacer"></section>
    </>
  )
}

export default App