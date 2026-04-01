import { useEffect, useRef, useState } from 'react'
import Select from 'react-select'
import axios from 'axios'
import './App.css'

function App() {
  const options = [{ value: 'gemma3-1b-it', label: 'gemma3-1b-it' }]
  const [selectedModel, setSelectedModel] = useState(options[0])
  const [startedIsOpen, setStartedIsOpen] = useState(true)
  const [ncapIsOpen, setNcapIsOpen] = useState(false)
  const [envIsOpen, setEnvIsOpen] = useState(false)
  const [otherIsOpen, setOtherIsOpen] = useState(false)
  const [chatHistory, setChatHistory] = useState([])
  const [loader, setLoader] = useState(false)
  const [message, setMessage] = useState('')
  const chatEndRef = useRef(null)

  const queries_started = [
    "Report which state possessed the 2nd most minimal median PM10 throughout the Monsoon season of 2024.",
    "Determine the station exhibiting the 3rd highest 25th percentile of PM2.5 in May 2018.",
    "Which state showed the second-lowest 75th percentile for PM2.5 on March 31, 2019?",
    "Which station showed the 2nd highest median PM10 in the Monsoon season of 2021?",
  ]

  const queries_ncap = [
    "Report the city with the 5th highest NCAP funding considering its 25th percentile of PM10 concentration in 2020 (FY 2019-20).",
    "Report the state that was granted the 5th highest NCAP funding with respect to the variance of its PM2.5 concentration in 2021 (FY 2020-21).",
    "Identify the city that received the 2nd lowest NCAP funding with respect to the standard deviation of its PM2.5 concentration in 2020 (FY 2019-20).",
    "Identify the state that received the highest NCAP funding with respect to its median PM10 concentration in 2022 (FY 2021-22).",
  ]

  const queries_meteo = [
    "Determine the city that showed the 3rd lowest 75th percentile of PM2.5 over the Summer season of 2021.",
    "Identify the city that registered the second lowest 75th percentile of PM10 during the Summer season of 2021.",
    "During 2022, determine the season (Winter, Summer, Monsoon, Post-Monsoon) that showed the lowest median PM10 levels.",
    "Which season (Winter, Summer, Monsoon, Post-Monsoon) has the 2nd highest average PM10  levels in 2020 ?",
  ]

  const queries_other = [
    "Over all years, which May had the highest 75th percentile for PM2.5 concentration?",
    "In January 2019, which city recorded the highest 25th percentile of PM10?",
    "Which state registered the 3rd lowest 75th percentile of PM10 during October 2021?",
    "For 2023, identify the week of the year with the second-highest average PM10 levels.",
  ]

  const resolveAssistantText = (payload) => {
    if (!payload) return 'No response received.'
    if (typeof payload === 'string') return payload
    if (payload.response) return payload.response
    if (payload.answer) return payload.answer
    if (payload.text) return payload.text
    if (payload.generated_text) return payload.generated_text
    return JSON.stringify(payload)
  }

  const handleQuery = async (query) => {
    const cleanedQuery = query.trim()
    if (!cleanedQuery || loader) return

    setChatHistory((prev) => [...prev, { side: 'user', text: cleanedQuery }])
    setLoader(true)

    const requestStartTime = Date.now()

    try {
      const res = await axios.post('http://10.0.62.229:8000/generate', {
        text: cleanedQuery,
        max_tokens: 256,
        model: selectedModel?.value,
      })
      const responseTime = Date.now() - requestStartTime
      const assistantText = resolveAssistantText(res.data.output)
      const code = resolveAssistantText(res.data.code)
      const tokensPerSecond = res.data.tokens_per_second?.toFixed(2) || 'N/A'
      const responseTimeMs = responseTime
      
      setChatHistory((prev) => [...prev, { side: 'assistant', text: assistantText }])
      setChatHistory((prev) => [...prev, { side: 'assistant', text: `Executed code: \n ${code}` }])
      setChatHistory((prev) => [...prev, { side: 'assistant', text: `⏱️ Response time: ${responseTimeMs}ms | 🚀 Tokens/sec: ${tokensPerSecond}` }])
    } catch (error) {
      const errorText =
        error?.response?.data?.detail ||
        error?.response?.data?.message ||
        error?.message ||
        'Something went wrong while generating the response.'
      setChatHistory((prev) => [...prev, { side: 'assistant', text: errorText }])
    } finally {
      setLoader(false)
    }
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    const currentMessage = message
    setMessage('')
    handleQuery(currentMessage)
  }

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [chatHistory, loader])


  return (
    <>
   
      <div className="header-container">
          <img src="https://sustainability-lab.github.io/images/logo_light.svg" alt="Sustainability Lab logo" />
          <div className="header-title-wrap">
              <h1>VayuChat</h1>
              <span>AI Air Quality Analysis • Sustainability Lab, IIT Gandhinagar</span>
          </div>
      </div>

      <div className="app-layout">
        <div className="sidebar">
          🤖 AI Model:
          <Select
            className="model-select"
            options={options}
            value={selectedModel}
            onChange={setSelectedModel}
          />
          
          <div className="divider"></div>

          <p className='quick-queries-title'>💭 Quick Queries</p>
          <p className="quick-queries-subtitle">Select a question to analyze:</p>

          <div className="query-groups">
            <div className='query-group'>
              <button className="query-group-toggle" onClick={() => { setStartedIsOpen(!startedIsOpen) }}>
                <p>🚀 Getting Started - Simple Questions</p>
              </button>
              {
                startedIsOpen &&
                <div className='query-list'>
                  {
                    queries_started.map((q, idx) => {
                      return(
                        <button key={`started-${idx}`} onClick={() => { handleQuery(q) }} className="query-btn">
                          <p>{q}</p>
                        </button>
                      )
                    })
                  }
                </div>
              }
            </div>

            <div className='query-group'>
              <button className="query-group-toggle" onClick={() => { setNcapIsOpen(!ncapIsOpen) }}>
                <p>📊 NCAP Funding & Policy Analysis</p>
              </button>
              {
                ncapIsOpen &&
                <div className='query-list'>
                  {
                    queries_ncap.map((q, idx) => {
                      return(
                        <button key={`ncap-${idx}`} onClick={() => { handleQuery(q) }} className="query-btn">
                          <p>{q}</p>
                        </button>
                      )
                    })
                  }
                </div>
              }
            </div>

            <div className='query-group'>
              <button className="query-group-toggle" onClick={() => { setEnvIsOpen(!envIsOpen) }}>
                <p>🌦️Environmental Factors</p>
              </button>
              {
                envIsOpen &&
                <div className='query-list'>
                  {
                    queries_meteo.map((q, idx) => {
                      return(
                        <button key={`meteo-${idx}`} onClick={() => { handleQuery(q) }} className="query-btn">
                          <p>{q}</p>
                        </button>
                      )
                    })
                  }
                </div>
              }
            </div>

            <div className='query-group'>
              <button className="query-group-toggle" onClick={() => { setOtherIsOpen(!otherIsOpen) }}>
                <p>📈 Other Analysis Questions</p>
              </button>
              {
                otherIsOpen &&
                <div className='query-list'>
                  {
                    queries_other.map((q, idx) => {
                      return(
                        <button key={`other-${idx}`} onClick={() => { handleQuery(q) }} className="query-btn">
                          <p>{q}</p>
                        </button>
                      )
                    })
                  }
                </div>
              }
            </div>
          </div>

        </div>
        <div className="chat-panel">
          <div className="chat-thread">
            {
              chatHistory.length === 0 && (
                <div className="empty-chat-state">
                  Start by selecting a quick query or type your own question below.
                </div>
              )
            }

            {
              chatHistory.map((ch, idx) => {
                const isUser = ch.side === 'user'
                return (
                  <div key={`chat-${idx}`} className={`chat-row ${isUser ? 'chat-row-user' : 'chat-row-assistant'}`}>
                    <div className={`chat-bubble ${isUser ? 'chat-bubble-user' : 'chat-bubble-assistant'}`}>
                      {ch.text}
                    </div>
                  </div>
                )
              })
            }

            {
              loader && (
                <div className="chat-row chat-row-assistant">
                  <div className="chat-bubble chat-bubble-assistant">Thinking...</div>
                </div>
              )
            }
            <div ref={chatEndRef}></div>
          </div>

          <form className="chat-composer" onSubmit={handleSubmit}>
            <input
              placeholder="Ask any question"
              className="chat-input"
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              disabled={loader}
            />
            <button type="submit" className="send-btn" disabled={loader || !message.trim()}>
              Send
            </button>
          </form>
        </div>
      </div>
    </>
  )
}

export default App
