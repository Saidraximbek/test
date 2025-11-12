"use client"
import AuthForm from "../../components/AuthForm"

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-500 to-indigo-500 flex items-center justify-center p-4">
      <AuthForm isLogin={true} />
    </div>
  )
}