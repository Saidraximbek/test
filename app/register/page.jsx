"use client"
import AuthForm from "../../components/AuthForm"

export default function RegisterPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-500 to-blue-500 flex items-center justify-center p-4">
      <AuthForm isLogin={false} />
    </div>
  )
}
