"use client"

import { useAuth } from "../../contexts/AuthContext"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { db } from "../../lib/firebase"
import {
  collection,
  getDocs,
  deleteDoc,
  doc,
  addDoc,
  updateDoc,
} from "firebase/firestore"

export default function AdminPanel() {
  const { user, userRole, logout } = useAuth()
  const router = useRouter()

  const [questions, setQuestions] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({
    question: "",
    correctAnswer: "",
    options: ["", "", "", ""],
    level: 1,
  })

  const [subscribers, setSubscribers] = useState([])
  const [subLoading, setSubLoading] = useState(true)
  const [selectedSubscriber, setSelectedSubscriber] = useState(null)
  const [banTime, setBanTime] = useState("")

  useEffect(() => {
    if (!user) {
      router.push("/login")
    } else if (userRole !== "admin") {
      router.push("/dashboard")
    }
  }, [user, userRole, router])

  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        const snapshot = await getDocs(collection(db, "questions"))
        setQuestions(snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })))
      } catch (error) {
        console.error("Error fetching questions:", error)
      } finally {
        setLoading(false)
      }
    }

    if (userRole === "admin") {
      fetchQuestions()
    }
  }, [userRole])

  useEffect(() => {
    const fetchSubscribers = async () => {
      try {
        const snapshot = await getDocs(collection(db, "users"))
        setSubscribers(
          snapshot.docs.map((doc) => ({
            id: doc.id,
            ...doc.data(),
          }))
        )
      } catch (error) {
        console.error("Error fetching subscribers:", error)
      } finally {
        setSubLoading(false)
      }
    }

    if (userRole === "admin") {
      fetchSubscribers()
    }
  }, [userRole])

  const handleAddQuestion = async (e) => {
    e.preventDefault()
    try {
      const docRef = await addDoc(collection(db, "questions"), {
        ...formData,
        correctAnswer: Number.parseFloat(formData.correctAnswer),
        options: formData.options.map((opt) =>
          isNaN(opt) ? opt : Number.parseFloat(opt)
        ),
      })
      setQuestions([...questions, { id: docRef.id, ...formData }])
      setFormData({ question: "", correctAnswer: "", options: ["", "", "", ""], level: 1 })
      setShowForm(false)
    } catch (error) {
      console.error("Error adding question:", error)
    }
  }

  const handleDeleteQuestion = async (id) => {
    try {
      await deleteDoc(doc(db, "questions", id))
      setQuestions(questions.filter((q) => q.id !== id))
    } catch (error) {
      console.error("Error deleting question:", error)
    }
  }

  const handleBanSubscriber = async (subscriberId) => {
    try {
      const banUntil = banTime
        ? new Date(Date.now() + parseInt(banTime) * 60 * 1000)
        : null
      await updateDoc(doc(db, "users", subscriberId), {
        bannedUntil: banUntil,
        isBanned: true,
      })
      setSubscribers(
        subscribers.map((sub) =>
          sub.id === subscriberId ? { ...sub, isBanned: true, bannedUntil: banUntil } : sub
        )
      )
      setBanTime("")
      setSelectedSubscriber(null)
    } catch (error) {
      console.error("Error banning subscriber:", error)
    }
  }

  const handleAddBonus = async (subscriberId, bonusAmount) => {
    try {
      const subscriber = subscribers.find((s) => s.id === subscriberId)
      const newGold = (subscriber.gold || 0) + bonusAmount
      await updateDoc(doc(db, "users", subscriberId), { gold: newGold })
      setSubscribers(
        subscribers.map((sub) =>
          sub.id === subscriberId ? { ...sub, gold: newGold } : sub
        )
      )
    } catch (error) {
      console.error("Error adding bonus:", error)
    }
  }

  if (userRole !== "admin") return null

  return (
    <div className="min-h-screen bg-white">
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-blue-600">Admin Panel</h1>
          <div className="flex items-center gap-4">
            <span className="text-gray-600">{user?.displayName || user?.email}</span>
            <button
              onClick={() => logout().then(() => router.push("/login"))}
              className="px-4 py-2 text-blue-600 border border-blue-600 rounded-lg hover:bg-blue-50 transition-colors"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-12 space-y-12">
        {/* Questions Section */}
        <section>
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-3xl font-bold text-blue-600">Manage Questions</h2>
            <button onClick={() => setShowForm(!showForm)} className="btn-primary">
              {showForm ? "Cancel" : "Add Question"}
            </button>
          </div>

          {showForm && (
            <div className="card mb-8">
              <form onSubmit={handleAddQuestion} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Question</label>
                  <input
                    type="text"
                    value={formData.question}
                    onChange={(e) => setFormData({ ...formData, question: e.target.value })}
                    className="input-field"
                    placeholder="e.g., 5 + 3"
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Level</label>
                    <select
                      value={formData.level}
                      onChange={(e) => setFormData({ ...formData, level: Number.parseInt(e.target.value) })}
                      className="input-field"
                    >
                      {[1, 2, 3, 4, 5].map((l) => (
                        <option key={l} value={l}>
                          Level {l}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Correct Answer</label>
                    <input
                      type="text"
                      value={formData.correctAnswer}
                      onChange={(e) => setFormData({ ...formData, correctAnswer: e.target.value })}
                      className="input-field"
                      placeholder="e.g., 8"
                      required
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Options (4 required)</label>
                  <div className="grid grid-cols-2 gap-2">
                    {formData.options.map((opt, idx) => (
                      <input
                        key={idx}
                        type="text"
                        value={opt}
                        onChange={(e) => {
                          const newOptions = [...formData.options]
                          newOptions[idx] = e.target.value
                          setFormData({ ...formData, options: newOptions })
                        }}
                        className="input-field"
                        placeholder={`Option ${idx + 1}`}
                        required
                      />
                    ))}
                  </div>
                </div>
                <button type="submit" className="btn-primary w-full">
                  Add Question
                </button>
              </form>
            </div>
          )}

          {loading ? (
            <div className="text-center py-8">Loading questions...</div>
          ) : (
            <div className="grid gap-4">
              {questions.map((q) => (
                <div key={q.id} className="card flex justify-between items-start">
                  <div>
                    <p className="font-semibold text-lg text-gray-900">{q.question}</p>
                    <p className="text-sm text-gray-600 mt-2">
                      Level {q.level} | Answer: {q.correctAnswer}
                    </p>
                  </div>
                  <button
                    onClick={() => handleDeleteQuestion(q.id)}
                    className="px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    Delete
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Subscribers Section */}
        <section>
          <h2 className="text-3xl font-bold text-blue-600 mb-6">Manage Subscribers</h2>
          {subLoading ? (
            <p>Loading subscribers...</p>
          ) : (
            <div className="space-y-4">
              {subscribers.map((sub) => {
                const bannedUntil = sub.bannedUntil?.toDate
                  ? sub.bannedUntil.toDate()
                  : sub.bannedUntil instanceof Date
                  ? sub.bannedUntil
                  : null
                const bannedText = bannedUntil
                  ? bannedUntil.toDateString()
                  : "Noma'lum sana"

                return (
                  <div key={sub.id} className="card flex justify-between items-center p-4">
                    <div>
                      <p className="font-medium">{sub.displayName || sub.email}</p>
                      <p className="text-sm text-gray-600">
                        Gold: {sub.gold || 0} |{" "}
                        {sub.isBanned
                          ? `Banned until: ${bannedText}`
                          : "Active"}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min={0}
                        placeholder="Ban min (0 for permanent)"
                        value={sub.id === selectedSubscriber ? banTime : ""}
                        onChange={(e) => {
                          setSelectedSubscriber(sub.id)
                          setBanTime(e.target.value)
                        }}
                        className="input-field w-32"
                      />
                      <button
                        onClick={() => handleBanSubscriber(sub.id)}
                        className="px-3 py-1 bg-red-600 text-white rounded-lg hover:bg-red-700"
                      >
                        Ban
                      </button>
                      <button
                        onClick={() => handleAddBonus(sub.id, 10)}
                        className="px-3 py-1 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600"
                      >
                        +10 Gold
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  )
}
