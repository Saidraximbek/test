"use client"
import { useAuth } from "../../contexts/AuthContext"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import Link from "next/link"
import { db } from "../../lib/firebase"
import { doc, getDoc, collection, query, where, getDocs, updateDoc } from "firebase/firestore"

export default function Dashboard() {
  const { user, loading, userRole, logout } = useAuth()
  const router = useRouter()
  const [selectedLevel, setSelectedLevel] = useState(null)
  const [stats, setStats] = useState(null)
  const [leaderboard, setLeaderboard] = useState([])
  const [gold, setGold] = useState(0)
  const [unlockedLevels, setUnlockedLevels] = useState([1])
  const [showUnlockModal, setShowUnlockModal] = useState(false)
  const [currentLevelToUnlock, setCurrentLevelToUnlock] = useState(null)

  const levelCosts = { 2: 10, 3: 30, 4: 40, 5: 50 }

  useEffect(() => {
    if (!loading) {
      if (!user) router.push("/login")
      else if (userRole === "admin") router.push("/admin")
    }
  }, [user, loading, userRole, router])

  useEffect(() => {
    const fetchUserGold = async () => {
      if (user) {
        try {
          const userDoc = await getDoc(doc(db, "users", user.uid))
          if (userDoc.exists()) {
            setGold(userDoc.data().gold || 0)
            setUnlockedLevels(userDoc.data().unlockedLevels || [1])
          }
        } catch (error) {
          console.error("Foydalanuvchi tanga olishda xato:", error)
        }
      }
    }
    fetchUserGold()
  }, [user])

  const fetchLevelStats = async (level) => {
    try {
      const q = query(collection(db, "testResults"), where("level", "==", level))
      const snapshot = await getDocs(q)
      let totalScore = 0
      const userScores = new Map()

      snapshot.docs.forEach((doc) => {
        const data = doc.data()
        totalScore += data.scorePercentage || 0
        if (!userScores.has(data.userId) || data.scorePercentage > userScores.get(data.userId).score) {
          userScores.set(data.userId, {
            userId: data.userId,
            displayName: data.displayName,
            score: data.scorePercentage,
            timestamp: data.timestamp,
          })
        }
      })

      const avgScore = snapshot.size > 0 ? Math.round(totalScore / snapshot.size) : 0
      const topUsers = Array.from(userScores.values()).sort((a, b) => b.score - a.score).slice(0, 10)

      setStats({ averageScore: avgScore, participantCount: snapshot.size })
      setLeaderboard(topUsers)
    } catch (error) {
      console.error("Statistika olishda xato:", error)
    }
  }

  const handleLevelClick = (level) => {
    if (unlockedLevels.includes(level)) {
      setSelectedLevel(level)
      fetchLevelStats(level)
    } else {
      setCurrentLevelToUnlock(level)
      setShowUnlockModal(true)
    }
  }

  const handleUnlockLevel = async (level) => {
    const cost = levelCosts[level]
    if (gold >= cost) {
      try {
        const userRef = doc(db, "users", user.uid)
        await updateDoc(userRef, {
          gold: gold - cost,
          unlockedLevels: [...unlockedLevels, level],
        })
        setGold(gold - cost)
        setUnlockedLevels([...unlockedLevels, level])
        setShowUnlockModal(false)
        setSelectedLevel(level)
        fetchLevelStats(level)
      } catch (error) {
        console.error("Darajani ochishda xato:", error)
      }
    } else {
      alert("Sizda yetarli tangalar mavjud emas!")
    }
  }

  if (loading || !user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-xl text-gray-600">Yuklanmoqda...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-blue-600">Matematika Ustasi</h1>
          <div className="flex items-center gap-4">
            <span className="text-gray-600">
              Xush kelibsiz, {user.displayName || user.email} | Tangalaringiz: <span className="font-bold">⭐️{gold}</span>
            </span>
            <button
              onClick={logout}
              className="px-4 py-2 text-blue-600 border border-blue-600 rounded-lg hover:bg-blue-50 transition-colors"
            >
              Chiqish
            </button>
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="max-w-6xl mx-auto px-4 py-12">
        {!selectedLevel ? (
          <>
            <h2 className="text-3xl font-bold text-blue-600 mb-8">Darajani tanlang</h2>
            <div className="flex flex-col gap-4 mb-8">
              {[1, 2, 3, 4, 5].map((level) => (
                <div key={level} className="relative w-full">
                  <button
                    onClick={() => handleLevelClick(level)}
                    className={`w-full flex justify-between items-center p-6 rounded-lg shadow transition ${
                      !unlockedLevels.includes(level) ? "opacity-60 cursor-not-allowed" : "cursor-pointer hover:shadow-lg"
                    }`}
                  >
                    <div className="flex flex-col">
                      <div className="text-2xl font-bold text-blue-600">{level}</div>
                      <p className="text-sm text-gray-600">{["Boshlang‘ich", "Oson", "O‘rta", "Qiyin", "Ekspert"][level - 1]}</p>
                    </div>
                    {!unlockedLevels.includes(level) && level !== 1 && (
                      <div className="flex items-center gap-2">
                        <span className="text-gray-500 text-lg">🔒</span>
                        <span className="text-gray-700 text-sm">Narxi: {levelCosts[level]}⭐️</span>
                      </div>
                    )}
                  </button>
                </div>
              ))}
            </div>
          </>
        ) : (
          <>
            {/* Level Stats */}
            <button
              onClick={() => setSelectedLevel(null)}
              className="mb-6 px-4 py-2 text-blue-600 hover:text-blue-700 transition-colors"
            >
              ← Darajalarga qaytish
            </button>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="card md:col-span-1 p-6 border rounded-lg shadow">
                <h3 className="text-lg font-semibold text-blue-600 mb-4">Daraja {selectedLevel} Statistikasi</h3>
                <div className="space-y-4">
                  <div>
                    <p className="text-sm text-gray-600">O‘rtacha Natija</p>
                    <p className="text-3xl font-bold text-indigo-600">{stats?.averageScore || 0}%</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Ishtirokchilar</p>
                    <p className="text-2xl font-bold text-blue-600">{stats?.participantCount || 0}</p>
                  </div>
                  <Link href={`/test/${selectedLevel}`}>
                    <button className="btn-primary w-full mt-4">Testni Boshlash</button>
                  </Link>
                </div>
              </div>

              {/* Leaderboard */}
              <div className="card md:col-span-2 p-6 border rounded-lg shadow">
                <h3 className="text-lg font-semibold text-blue-600 mb-4">Top 10 O‘yinchilar</h3>
                <div className="space-y-2">
                  {leaderboard.length > 0 ? (
                    leaderboard.map((entry, index) => (
                      <div key={entry.userId} className="flex items-center justify-between p-3 bg-indigo-50 rounded-lg">
                        <div className="flex items-center gap-3">
                          <span className="w-8 h-8 bg-blue-500 text-white rounded-full flex items-center justify-center font-bold text-sm">
                            {index + 1}
                          </span>
                          <span className="font-medium">{entry.displayName}</span>
                        </div>
                        <span className="font-bold text-indigo-600">{entry.score}%</span>
                      </div>
                    ))
                  ) : (
                    <p className="text-gray-600 py-4">Bu daraja uchun hali natijalar mavjud emas</p>
                  )}
                </div>
              </div>
            </div>
          </>
        )}
      </main>

      {/* Unlock Modal */}
      {showUnlockModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-80">
            <h2 className="text-xl font-bold mb-4">{currentLevelToUnlock}-darajani ochilsinmi?</h2>
            <p className="mb-4">Narxi: {levelCosts[currentLevelToUnlock]}⭐️ | Sizning tangalaringiz: {gold}⭐️</p>
            <div className="flex justify-between gap-4">
              <button
                onClick={() => setShowUnlockModal(false)}
                className="flex-1 px-4 py-2 border border-gray-400 rounded-lg hover:bg-gray-100 transition-colors"
              >
                Bekor qilish
              </button>
              <button
                onClick={() => handleUnlockLevel(currentLevelToUnlock)}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Sotib olish & Ochish
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}