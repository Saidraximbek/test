"use client"
import { useAuth } from "../contexts/AuthContext"
import { useRouter } from "next/navigation"
import { useEffect } from "react"
import Link from "next/link"

export default function Home() {
  const { user, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading && user) {
      router.push("/dashboard")
    }
  }, [user, loading, router])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-500 to-indigo-500">
        <div className="text-white text-xl">Yuklanmoqda...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white">
      <div className="max-w-6xl mx-auto px-4 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <div>
            <h1 className="text-5xl md:text-6xl font-bold text-blue-600 mb-6">Matematika Ustasi</h1>
            <p className="text-xl text-gray-600 mb-8 leading-relaxed">
              5 ta qiyinchilik darajasidagi testlarni yeching. Boshqalar bilan raqobat qiling, yutuqlaringizni kuzating va
              matematikani mukammal o‘rganing.
            </p>
            <div className="flex gap-4">
              <Link href="/login">
                <button className="btn-primary">Kirish</button>
              </Link>
              <Link href="/register">
                <button className="bg-white text-blue-600 px-6 py-3 rounded-lg font-medium border-2 border-blue-600 hover:bg-blue-50 transition-colors">
                  Ro‘yxatdan o‘tish
                </button>
              </Link>
            </div>
          </div>
          <div className="card shadow-lg">
            <div className="space-y-4">
              <div className="flex items-center gap-3 p-4 bg-indigo-50 rounded-lg">
                <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold">
                  5
                </div>
                <div>
                  <h3 className="font-semibold">5 ta daraja</h3>
                  <p className="text-sm text-gray-600">Boshlang‘ichdan ekspertgacha</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-4 bg-indigo-50 rounded-lg">
                <div className="w-12 h-12 bg-indigo-500 rounded-full flex items-center justify-center text-white font-bold">
                  🏆
                </div>
                <div>
                  <h3 className="font-semibold">Reytinglar</h3>
                  <p className="text-sm text-gray-600">Boshqalar bilan raqobat qiling</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-4 bg-indigo-50 rounded-lg">
                <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold">
                  ⏱️
                </div>
                <div>
                  <h3 className="font-semibold">Vaqt bilan testlar</h3>
                  <p className="text-sm text-gray-600">Bosim ostida sinovdan o‘ting</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}