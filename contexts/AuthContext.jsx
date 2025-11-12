"use client"

import { createContext, useContext, useEffect, useState } from "react"
import { auth, db } from "../lib/firebase"
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
} from "firebase/auth"
import { doc, setDoc, getDoc } from "firebase/firestore"

const AuthContext = createContext()

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [userRole, setUserRole] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser)
      if (currentUser) {
        try {
          const userDoc = await getDoc(doc(db, "users", currentUser.uid))
          setUserRole(userDoc.data()?.role || "user")
        } catch (err) {
          console.error("Error fetching user role:", err)
          setUserRole("user")
        }
      } else {
        setUserRole(null)
      }
      setLoading(false)
    })

    return unsubscribe
  }, [])

  // Register yangi foydalanuvchi
  const register = async (email, password, displayName, role = "user") => {
    const result = await createUserWithEmailAndPassword(auth, email, password)
    await setDoc(doc(db, "users", result.user.uid), {
      email,
      displayName,
      role, // default "user", lekin "admin" ham berish mumkin
      createdAt: new Date(),
      totalScore: 0,
      testsCompleted: 0,
    })
    return result.user
  }

  // Login
  const login = (email, password) => signInWithEmailAndPassword(auth, email, password)

  // Logout
  const logout = () => signOut(auth)

  const value = { user, userRole, loading, register, login, logout }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// Hook
export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error("useAuth must be used within an AuthProvider")
  return context
}