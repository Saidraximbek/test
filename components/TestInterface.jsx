"use client"
import { useState, useEffect } from "react"
import { db } from "../lib/firebase"
import { addDoc, collection, doc, getDoc, updateDoc } from "firebase/firestore"

export default function TestInterface({ questions, level, user, onComplete }) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [answers, setAnswers] = useState({})
  const [timeLeft, setTimeLeft] = useState(600)
  const [submitted, setSubmitted] = useState(false)

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          handleSubmit()
          return 0
        }
        return prev - 1
      })
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  const handleSubmit = async (noGold = false) => {
    if (submitted) return
    setSubmitted(true)

    const correctCount = questions.filter((q) => answers[q.id] === q.correctAnswer).length
    const totalCount = questions.length
    const scorePercentage = Math.round((correctCount / totalCount) * 100)

    try {
      await addDoc(collection(db, "testResults"), {
        userId: user.uid,
        displayName: user.displayName || user.email,
        level,
        score: correctCount,
        totalQuestions: totalCount,
        scorePercentage,
        timestamp: new Date(),
        answers,
      })
    } catch (error) {
      console.error("Natijalarni saqlashda xato:", error)
    }

    if (!noGold) {
      const goldPerCorrect = { 1: 0.1, 2: 0.2, 3: 0.3, 4: 0.4, 5: 0.5 }
      const earnedGold = correctCount * (goldPerCorrect[level] || 0)

      try {
        const userRef = doc(db, "users", user.uid)
        const userSnap = await getDoc(userRef)
        if (userSnap.exists()) {
          const currentGold = userSnap.data().gold || 0
          await updateDoc(userRef, { gold: currentGold + earnedGold })
        }
      } catch (error) {
        console.error("Foydalanuvchi tangalarini yangilashda xato:", error)
      }

      onComplete({
        score: scorePercentage,
        correctCount,
        totalCount,
        goldEarned: correctCount * (goldPerCorrect[level] || 0),
      })
    } else {
      // Testdan chiqish holati: tangalar berilmaydi, 2 tanga ayiriladi
      try {
        const userRef = doc(db, "users", user.uid)
        const userSnap = await getDoc(userRef)
        if (userSnap.exists()) {
          const currentGold = userSnap.data().gold || 0
          const newGold = currentGold >= 2 ? currentGold - 2 : 0
          await updateDoc(userRef, { gold: newGold })
        }
      } catch (error) {
        console.error("Tangani ayirishda xato:", error)
      }

      onComplete({
        score: 0,
        correctCount: 0,
        totalCount: totalCount,
        goldEarned: -2, // foydalanuvchi 2 tanga yo‘qotadi
        exited: true,
      })
    }
  }

  const handleExit = () => {
    const confirmExit = confirm(
      "Testdan chiqish bilan siz bu testdagi yechilgan savollar uchun tanga olmayapsiz va 2 tanga yo‘qotasiz. Tasdiqlaysizmi?"
    )
    if (confirmExit) {
      handleSubmit(true)
    }
  }

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, "0")}`
  }

  const current = questions[currentIndex]

  return (
    <div className="min-h-screen bg-white p-4">
      <div className="max-w-2xl mx-auto">
        <div className="card mb-6 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-blue-600">Daraja {level} Testi</h1>
          <div className={`text-2xl font-bold ${timeLeft < 60 ? "text-red-500" : "text-indigo-600"}`}>
            {formatTime(timeLeft)}
          </div>
        </div>

        <div className="mb-6">
          <div className="flex justify-between text-sm text-gray-600 mb-2">
            <span>
              Savol {currentIndex + 1} / {questions.length}
            </span>
            <span>{Math.round(((currentIndex + 1) / questions.length) * 100)}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-blue-500 h-2 rounded-full transition-all"
              style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
            />
          </div>
        </div>

        <div className="card mb-6">
          <p className="text-2xl font-bold text-gray-900 mb-6">{current.question}</p>

          <div className="space-y-3">
            {current.options.map((option, index) => (
              <label
                key={index}
                className={`block p-3 border rounded-lg cursor-pointer ${
                  answers[current.id] === option ? "bg-blue-100 border-blue-500" : "bg-white border-gray-300"
                }`}
              >
                <input
                  type="radio"
                  name={`question-${current.id}`}
                  value={option}
                  className="mr-3"
                  checked={answers[current.id] === option}
                  onChange={() => setAnswers({ ...answers, [current.id]: option })}
                />
                {option}
              </label>
            ))}
          </div>
        </div>

        <div className="flex justify-between">
          <button
            disabled={currentIndex === 0}
            onClick={() => setCurrentIndex(currentIndex - 1)}
            className="px-6 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Oldingi
          </button>

          <div className="flex gap-4">
            {currentIndex < questions.length - 1 ? (
              <button
                onClick={() => setCurrentIndex(currentIndex + 1)}
                className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Keyingi
              </button>
            ) : (
              <button
                onClick={() => handleSubmit(false)}
                className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                Yakunlash
              </button>
            )}

            <button
              onClick={handleExit}
              className="px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
            >
              Testdan Chiqish
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}