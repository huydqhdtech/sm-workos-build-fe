"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { useToast } from "@/app/shared-ui/components/ui/use-toast"
import { 
  CheckCircle, 
  XCircle, 
  AlertTriangle, 
  Info, 
  Settings,
  Zap 
} from "lucide-react"

interface ToasterTestButtonProps {
  variant?: "default" | "outline" | "secondary" | "ghost" | "link" | "destructive"
  size?: "default" | "sm" | "lg" | "icon"
  className?: string
  children?: React.ReactNode
}

export function ToasterTestButton({ 
  variant = "default", 
  size = "default", 
  className = "",
  children = "Test Toaster"
}: ToasterTestButtonProps) {
  const { toast } = useToast()
  const [isOpen, setIsOpen] = useState(false)

  const showAllToasts = () => {
    setIsOpen(true)
    
    // Success toast
    toast({
      title: "Success!",
      description: "This is a success message with a check icon.",
    })

    // Error toast
    setTimeout(() => {
      toast({
        title: "Error!",
        description: "This is an error message with a destructive variant.",
        variant: "destructive",
      })
    }, 1000)

    // Warning toast
    setTimeout(() => {
      toast({
        title: "Warning!",
        description: "This is a warning message with custom styling.",
      })
    }, 2000)

    // Info toast
    setTimeout(() => {
      toast({
        title: "Information",
        description: "This is an informational message with an info icon.",
      })
    }, 3000)

    // Action toast
    setTimeout(() => {
      toast({
        title: "Action Required",
        description: "This toast has an action button.",
        action: (
          <Button variant="outline" size="sm" onClick={() => console.log("Action clicked!")}>
            <Zap className="h-4 w-4 mr-2" />
            Action
          </Button>
        ),
      })
    }, 4000)

    // Long description toast
    setTimeout(() => {
      toast({
        title: "Long Description",
        description: "This is a toast with a very long description to test how the toaster handles text wrapping and overflow. It should display properly without breaking the layout.",
      })
    }, 5000)

    // Reset state after all toasts
    setTimeout(() => {
      setIsOpen(false)
    }, 6000)
  }

  return (
    <Button
      variant={variant}
      size={size}
      className={className}
      onClick={showAllToasts}
      disabled={isOpen}
    >
      {isOpen ? (
        <>
          <Settings className="h-4 w-4 mr-2 animate-spin" />
          Testing...
        </>
      ) : (
        <>
          <Settings className="h-4 w-4 mr-2" />
          {children}
        </>
      )}
    </Button>
  )
}

// Individual toast test buttons
export function SuccessToastButton() {
  const { toast } = useToast()
  
  return (
    <Button
      variant="outline"
      size="sm"
      onClick={() => {
        toast({
          title: "Success!",
          description: "Operation completed successfully.",
        })
      }}
    >
      <CheckCircle className="h-4 w-4 mr-2" />
      Success Toast
    </Button>
  )
}

export function ErrorToastButton() {
  const { toast } = useToast()
  
  return (
    <Button
      variant="outline"
      size="sm"
      onClick={() => {
        toast({
          title: "Error!",
          description: "Something went wrong. Please try again.",
          variant: "destructive",
        })
      }}
    >
      <XCircle className="h-4 w-4 mr-2" />
      Error Toast
    </Button>
  )
}

export function WarningToastButton() {
  const { toast } = useToast()
  
  return (
    <Button
      variant="outline"
      size="sm"
      onClick={() => {
        toast({
          title: "Warning!",
          description: "Please review your input before proceeding.",
        })
      }}
    >
      <AlertTriangle className="h-4 w-4 mr-2" />
      Warning Toast
    </Button>
  )
}

export function InfoToastButton() {
  const { toast } = useToast()
  
  return (
    <Button
      variant="outline"
      size="sm"
      onClick={() => {
        toast({
          title: "Information",
          description: "Here's some helpful information for you.",
        })
      }}
    >
      <Info className="h-4 w-4 mr-2" />
      Info Toast
    </Button>
  )
} 