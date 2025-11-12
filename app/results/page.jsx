"use client"
import { Suspense } from "react"
import { useSearchParams } from "next/navigation"
import Link from "next/link"

function ResultsContent() {
  const searchParams = useSearchParams()
  const level = searchParams.get("level")
  const score = searchParams.get("score")
  const correct = searchParams.get("correct")
  const total = searchParams.get("total")

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-white flex items-center justify-center p-4">
      <div className="max-w-md w-full card text-center">
        <h1 className="text-4xl font-bold text-blue-600 mb-2">Test Complete!</h1>
        <p className="text-gray-600 mb-8">Level {level}</p>

        <div className="mb-8">
          <div className="text-6xl font-bold text-indigo-600 mb-4">{score}%</div>
          <p className="text-lg text-gray-600">
            You answered {correct} out of {total} questions correctly
          </p>
        </div>

        <div className="mb-8 p-4 bg-indigo-50 rounded-lg">
          <p className="text-sm text-gray-600 mb-2">Performance</p>
          <div className="w-full bg-gray-200 rounded-full h-3">
            <div
              className={`h-3 rounded-full ${
                score >= 80 ? "bg-green-500" : score >= 60 ? "bg-yellow-500" : "bg-red-500"
              }`}
              style={{ width: `${score}%` }}
            />
          </div>
        </div>

        <div className="flex gap-4">
          <Link href="/dashboard" className="flex-1">
            <button className="btn-primary w-full">Back to Dashboard</button>
          </Link>
          <Link href={`/test/${level}`} className="flex-1">
            <button className="btn-secondary w-full">Retry</button>
          </Link>
        </div>
      </div>
    </div>
  )
}

export default function ResultsPage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center min-h-screen">Loading...</div>}>
      <ResultsContent />
    </Suspense>
  )
}
