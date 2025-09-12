"use client"

import type React from "react"

import { useState } from "react"
import { useAuth } from "@/contexts/auth-context"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { mockMotors } from "@/lib/mock-data"
import type { Motor } from "@/lib/types"
import { validateMotorForm } from "@/lib/validations/motor"
import { ImageUpload } from "@/components/ui/image-upload"
import { TagsInput, MOTOR_CATEGORIES, COMMON_MOTOR_TAGS } from "@/components/ui/tags-input"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"

export default function AddMotorPage() {
  const { user } = useAuth()
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState("")
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [success, setSuccess] = useState(false)

  const [formData, setFormData] = useState({
    teamName: "",
    motorName: "",
    motorType: "" as "2-stroke" | "4-stroke" | "",
    displacement: 0,
    modifications: "",
    images: [] as string[],
    specifications: "",
    category: "",
    tags: [] as string[],
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user) return

    setError("")
    setIsSubmitting(true)

    try {
      // Validate form data using Zod schema
      const validation = validateMotorForm(formData)
      
      if (!validation.success) {
        setFieldErrors(validation.errors)
        if (validation.errors.general) {
          setError(validation.errors.general)
        }
        return
      }

      // Clear any previous errors
      setFieldErrors({})
      setError("")

      // Mock API call - in real app, this would be a database insert
      const newMotor: Motor = {
        id: Date.now().toString(),
        userId: user.id,
        teamName: validation.data!.teamName,
        motorName: validation.data!.motorName,
        motorType: validation.data!.motorType,
        displacement: validation.data!.displacement,
        images: validation.data!.images,
        specifications: validation.data!.specifications,
        category: validation.data!.category,
        tags: validation.data!.tags,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }

      // Add to mock data
      mockMotors.push(newMotor)

      setSuccess(true)
      setTimeout(() => {
        router.push("/dashboard/customer")
      }, 2000)
    } catch (err) {
      setError("Failed to add motor. Please try again.")
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleInputChange = (field: string, value: string | number) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    // Clear field error when user starts typing
    if (fieldErrors[field]) {
      setFieldErrors((prev) => {
        const newErrors = { ...prev }
        delete newErrors[field]
        return newErrors
      })
    }
    // Clear general error when user makes changes
    if (error) {
      setError("")
    }
  }

  if (success) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6 text-center">
            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-green-600 text-xl">✓</span>
            </div>
            <h3 className="text-lg font-medium mb-2">Motor Added Successfully!</h3>
            <p className="text-muted-foreground mb-4">
              Your motor has been registered and you can now request dyno tests.
            </p>
            <Button asChild>
              <Link href="/dashboard/customer">Back to Dashboard</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center space-x-4">
            <Button variant="ghost" size="sm" asChild>
              <Link href="/dashboard/customer">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Dashboard
              </Link>
            </Button>
            <div>
              <h1 className="text-xl font-bold text-foreground">Add New Motor</h1>
              <p className="text-sm text-muted-foreground">Register a new vehicle for dyno testing</p>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          <Card>
            <CardHeader>
              <CardTitle>Motor Information</CardTitle>
              <CardDescription>
                Provide detailed information about your motor for accurate testing and record keeping
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="teamName">Nama Pendaftar (Tim atau Pribadi) *</Label>
                  <Input
                    id="teamName"
                    placeholder="e.g., Speed Demons, John Doe"
                    value={formData.teamName}
                    onChange={(e) => handleInputChange("teamName", e.target.value)}
                    required
                  />
                  <p className="text-xs text-muted-foreground">
                    Nama tim untuk registrasi tim, atau nama pribadi untuk registrasi individual
                  </p>
                  {fieldErrors.teamName && (
                    <p className="text-xs text-red-600">{fieldErrors.teamName}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="motorName">Nama Motor *</Label>
                  <Input
                    id="motorName"
                    placeholder="e.g., Lightning Bolt, Thunder Strike"
                    value={formData.motorName}
                    onChange={(e) => handleInputChange("motorName", e.target.value)}
                    required
                  />
                  <p className="text-xs text-muted-foreground">
                    Nama unik untuk motor yang akan ditest
                  </p>
                  {fieldErrors.motorName && (
                    <p className="text-xs text-red-600">{fieldErrors.motorName}</p>
                  )}
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="motorType">Tipe Mesin *</Label>
                    <Select 
                      value={formData.motorType} 
                      onValueChange={(value) => handleInputChange("motorType", value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Pilih tipe mesin" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="4-stroke">4-tak (Four Stroke)</SelectItem>
                        <SelectItem value="2-stroke">2-tak (Two Stroke)</SelectItem>
                      </SelectContent>
                    </Select>
                    {fieldErrors.motorType && (
                      <p className="text-xs text-red-600">{fieldErrors.motorType}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="displacement">CC (Cylinder Capacity) *</Label>
                    <Input
                      id="displacement"
                      type="number"
                      min="50"
                      max="5000"
                      placeholder="e.g., 150, 250, 1000"
                      value={formData.displacement || ""}
                      onChange={(e) => handleInputChange("displacement", Number.parseInt(e.target.value))}
                      required
                    />
                    <p className="text-xs text-muted-foreground">
                      Kapasitas silinder dalam CC
                    </p>
                    {fieldErrors.displacement && (
                      <p className="text-xs text-red-600">{fieldErrors.displacement}</p>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="modifications">Modifications (Optional)</Label>
                  <Textarea
                    id="modifications"
                    placeholder="List any modifications made to the motor (e.g., cold air intake, exhaust system, turbo upgrade)"
                    value={formData.modifications}
                    onChange={(e) => handleInputChange("modifications", e.target.value)}
                    rows={3}
                  />
                  <p className="text-xs text-muted-foreground">
                    Include any performance modifications that might affect dyno results
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="specifications">Additional Specifications (Optional)</Label>
                  <Textarea
                    id="specifications"
                    placeholder="Additional motor specifications, notes, or details (e.g., brand, model year, special features)"
                    value={formData.specifications}
                    onChange={(e) => handleInputChange("specifications", e.target.value)}
                    rows={4}
                  />
                  <p className="text-xs text-muted-foreground">
                    Include any additional details about your motor
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="category">Motor Category (Optional)</Label>
                  <Select 
                    value={formData.category} 
                    onValueChange={(value) => handleInputChange("category", value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select motor category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">No Category</SelectItem>
                      {MOTOR_CATEGORIES.map((category) => (
                        <SelectItem key={category} value={category}>
                          {category}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground">
                    Choose a category that best describes your motor
                  </p>
                </div>

                <ImageUpload
                  value={formData.images}
                  onChange={(urls) => handleInputChange("images", urls)}
                  maxImages={5}
                  label="Motor Images"
                  description="Upload photos of your motor (optional, max 5 images)"
                />

                <TagsInput
                  value={formData.tags}
                  onChange={(tags) => handleInputChange("tags", tags)}
                  maxTags={10}
                  suggestions={COMMON_MOTOR_TAGS}
                  label="Motor Tags"
                  description="Add tags to help organize and search your motor (optional)"
                />

                {error && (
                  <Alert variant="destructive">
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}

                <div className="flex space-x-4">
                  <Button type="submit" disabled={isSubmitting} className="flex-1">
                    {isSubmitting ? "Adding Motor..." : "Add Motor"}
                  </Button>
                  <Button type="button" variant="outline" asChild>
                    <Link href="/dashboard/customer">Cancel</Link>
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
