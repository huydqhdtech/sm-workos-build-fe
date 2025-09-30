"use client"

import { useState } from "react"
import { Eye, EyeOff, Mail, Lock, Chrome } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import { toast } from "@/components/ui/use-toast"
import { Separator } from "@/components/ui/separator"
import { ApiAuto } from "@/auto"
import { useAuth } from "../auth.provider"

export default function LoginPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [errors, setErrors] = useState<{ email?: string; password?: string, form?: string }>({})

  const { login } = useAuth();

  const validateForm = () => {
    const newErrors: { email?: string; password?: string } = {}
    if (!email) newErrors.email = "Email is required"
    if (!password) newErrors.password = "Password is required"
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validateForm()) return
    setIsLoading(true)
    // Simulate API call
    try {
      const response = await ApiAuto.iam.auth.authControllerLogin({
        userName: email,
        password: password,
      });
      if (response.status === 200 || response.status === 201) {
        toast({
          title: "Login successful",
          description: "Wellcome back!.",
          variant: "default",
        })
        login(response.data);
      } else {
        setErrors({ form: "Login failed. Please check your credentials." })
        toast({
          title: "Login failed",
          description: "Please check your email and password.",
          variant: "destructive",
        })
      }
    } catch (error: any) {
      let errorMessage = "An unexpected error occurred. Please try again."
      if (error.response) {
        const status = error.response.status
        const data = error.response.data
        switch (status) {
          case 400:
            errorMessage = "Invalid request. Please check your input."
            break
          case 401:
            errorMessage = "Invalid email or password. Please try again"
            break
          case 403:
            errorMessage = "Access denied. Your account may be disabled."
            break
          case 404:
            errorMessage = "Invalid email or paadmin@123ssword. Please try again."
            break
          case 500:
            errorMessage = "Server error. Please try again later."
            break
          default:
            errorMessage = data?.message || "Login failed. Please try again."
        }
      } else if (error.request) {
        errorMessage = "Network error. Please check your connection and try again."
      } else if (error.message) {
        errorMessage = error.message
      }

      setErrors({ form: errorMessage })
    } finally {
      setIsLoading(false)
    }
  }

  const handleGoogleLogin = () => {
    toast({
      title: "Tính năng chưa được hỗ trợ",
      description: "Đăng nhập bằng Google sẽ được cập nhật trong phiên bản sau.",
    })
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gray-900 mx-auto mb-4">
            <span className="text-xl font-bold text-white">W</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Smartmove WorkOS</h1>
          <p className="text-gray-500 mt-2">Sign in to your workspace account</p>
        </div>

        <Card className="shadow-lg border-0">
          <CardHeader className="space-y-1 pb-6">
          </CardHeader>
          <CardContent className="space-y-6">
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-sm font-medium text-gray-700">
                  Email address
                </Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={cn("pl-10 h-11", errors.email && "border-red-500 focus-visible:ring-red-500")}
                    disabled={isLoading}
                  />
                </div>
                {errors.email && <p className="text-sm text-red-500 mt-1">{errors.email}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="password" className="text-sm font-medium text-gray-700">
                  Password
                </Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className={cn("pl-10 pr-10 h-11", errors.password && "border-red-500 focus-visible:ring-red-500")}
                    disabled={isLoading}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    disabled={isLoading}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {errors.password && <p className="text-sm text-red-500 mt-1">{errors.password}</p>}
              </div>

              {errors.form && <p className="text-sm font-medium text-destructive text-center">{errors.form}</p>}

              <Button
                type="submit"
                className="w-full h-11 bg-gray-900 hover:bg-gray-800 text-white"
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                    Signing in...
                  </>
                ) : (
                  "Sign in"
                )}
              </Button>
            </form>

            {/* Divider */}
            <div className="relative pt-4">
              <div className="absolute inset-0 flex items-center">
                <Separator />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-white px-2 text-gray-500">Or continue with</span>
              </div>
            </div>

            {/* Google Login Button */}
            <Button
              variant="outline"
              className="w-full h-11 border-gray-300 hover:bg-gray-50"
              onClick={handleGoogleLogin}
              disabled={isLoading}
            >
              <Chrome className="w-4 h-4 mr-2" />
              Continue with Google
            </Button>

          </CardContent>
        </Card>
      </div>
    </div>
  )
}
