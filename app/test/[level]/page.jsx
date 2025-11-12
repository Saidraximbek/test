"use client"
import { useParams } from "next/navigation"
import { useState, useEffect } from "react"
import { useAuth } from "../../../contexts/AuthContext"
import { useRouter } from "next/navigation"
import { db } from "../../../lib/firebase"
import { collection, query, where, getDocs, doc, getDoc, updateDoc } from "firebase/firestore"
import TestInterface from "../../../components/TestInterface"

export default function TestPage() {
  const params = useParams()
  const level = Number.parseInt(params.level)
  const { user } = useAuth()
  const router = useRouter()
  const [questions, setQuestions] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        const q = query(collection(db, "questions"), where("level", "==", level))
        const snapshot = await getDocs(q)
        const qList = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }))

        if (qList.length === 0) {
          const sampleQuestions = generateSampleQuestions(level)
          setQuestions(sampleQuestions)
        } else {
          setQuestions(qList)
        }
      } catch (error) {
        console.error("Error fetching questions:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchQuestions()
  }, [level])

  const generateSampleQuestions = (level) => {
    const difficulties = {
      1: { range: [1, 10], operations: ["+", "-"] },
      2: { range: [1, 20], operations: ["+", "-", "*"] },
      3: { range: [1, 50], operations: ["+", "-", "*", "/"] },
      4: { range: [1, 100], operations: ["+", "-", "*", "/"] },
      5: { range: [1, 200], operations: ["+", "-", "*", "/"] },
    }

    const config = difficulties[level]
    const questions = []

    for (let i = 0; i < 10; i++) {
      const num1 = Math.floor(Math.random() * (config.range[1] - config.range[0] + 1)) + config.range[0]
      const num2 = Math.floor(Math.random() * (config.range[1] - config.range[0] + 1)) + config.range[0]
      const op = config.operations[Math.floor(Math.random() * config.operations.length)]

      let answer
      switch (op) {
        case "+":
          answer = num1 + num2
          break
        case "-":
          answer = num1 - num2
          break
        case "*":
          answer = num1 * num2
          break
        case "/":
          answer = Math.round((num1 / num2) * 100) / 100
          break
      }

      const options = generateOptions(answer)

      questions.push({
        id: `q${i + 1}`,
        question: `${num1} ${op} ${num2}`,
        correctAnswer: answer,
        options,
        level,
      })
    }

    return questions
  }

  const generateOptions = (correct) => {
    const options = [correct]
    while (options.length < 4) {
      const variation = Math.floor(Math.random() * 20) + 1
      const wrong = Math.random() > 0.5 ? correct + variation : correct - variation
      if (!options.includes(wrong)) options.push(wrong)
    }
    return options.sort(() => Math.random() - 0.5)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-xl text-gray-600">Loading test...</div>
      </div>
    )
  }

  return (
    <TestInterface
      questions={questions}
      level={level}
      user={user}
      onComplete={async (results) => {
        // Har bir to'g'ri javob uchun levelga qarab tillo
        const goldPerCorrect = { 1: 0.1, 2: 0.2, 3: 0.3, 4: 0.4, 5: 0.5 }
        const earnedGold = results.correctCount * (goldPerCorrect[level] || 0)

        try {
          const userRef = doc(db, "users", user.uid)
          const userSnap = await getDoc(userRef)
          if (userSnap.exists()) {
            const currentGold = userSnap.data().gold || 0
            await updateDoc(userRef, { gold: currentGold + earnedGold })
          }
        } catch (error) {
          console.error("Error updating user gold:", error)
        }

        router.push(
          `/results?level=${level}&score=${results.score}&correct=${results.correctCount}&total=${results.totalCount}&gold=${earnedGold}`
        )
      }}
    />
  )
}