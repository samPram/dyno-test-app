"use client"

import { useState, useEffect } from "react"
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
import { Permission, hasPermission, isCustomer } from "@/lib/permissions"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"

interface EditMotorPageProps {
  params: {
    id: string
  }
}

export default function EditMotorPage({ params }: EditMotorPageProps) {
  const { user } = useAuth()
  const router = useRouter()
  const [motor, setMotor] = useState<Motor | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState("")
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [success, setSuccess] = useState(false)
  const [notFound, setNotFound] = useState(false)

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

  useEffect(() => {
    if (!user || !isCustomer(user)) {
      router.push("/auth/login")
      return
    }

    if (user && hasPermission(user, Permission.MANAGE_OWN_MOTORS)) {
      // Find the motor by ID and check ownership
      const foundMotor = mockMotors.find(m => m.id === params.id && m.userId === user.id)
      
      if (!foundMotor) {
        setNotFound(true)
        return
      }

      setMotor(foundMotor)
      setFormData({
        teamName: foundMotor.teamName,
        motorName: foundMotor.motorName,
        motorType: foundMotor.motorType,
        displacement: foundMotor.displacement,
        modifications: "",
        images: foundMotor.images || [],
        specifications: foundMotor.specifications || "",
        category: foundMotor.category || "",
        tags: foundMotor.tags || [],
      })
    }
  }, [user, router, params.id])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user || !motor) return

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

      // Mock API call - in real app, this would be a database update
      const updatedMotor: Motor = {
        ...motor,
        teamName: validation.data!.teamName,
        motorName: validation.data!.motorName,
        motorType: validation.data!.motorType,
        displacement: validation.data!.displacement,
        images: validation.data!.images,
        specifications: validation.data!.specifications,
        category: validation.data!.category,
        tags: validation.data!.tags,
        updatedAt: new Date().toISOString(),
      }

      // Update in mock data
      const motorIndex = mockMotors.findIndex(m => m.id === motor.id)
      if (motorIndex !== -1) {
        mockMotors[motorIndex] = updatedMotor
      }

      setSuccess(true)
      setTimeout(() => {
        router.push(`/dashboard/customer/motors/${motor.id}`)
      }, 2000)
    } catch (err) {
      setError("Failed to update motor. Please try again.")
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

  if (notFound) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="w-96">
          <CardHeader>
            <CardTitle>Motor Not Found</CardTitle>
            <CardDescription>The motor you're trying to edit doesn't exist or you don't have permission to edit it.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild>
              <Link href="/dashboard/customer/motors">Back to Motors</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (!motor) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (success) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6 text-center">
            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-green-600 text-xl">✓</span>
            </div>
            <h3 className="text-lg font-medium mb-2">Motor Updated Successfully!</h3>
            <p className="text-muted-foreground mb-4">
              Your motor information has been updated.
            </p>
            <Button asChild>
              <Link href={`/dashboard/customer/motors/${motor.id}`}>View Motor Details</Link>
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
              <Link href={`/dashboard/customer/motors/${motor.id}`}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Motor Details
              </Link>
            </Button>
            <div>
              <h1 className="text-xl font-bold text-foreground">Edit Motor</h1>
              <p className="text-sm text-muted-foreground">Update motor information for {motor.motorName}</p>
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
                Update the details for your motor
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
                    {isSubmitting ? "Updating Motor..." : "Update Motor"}
                  </Button>
                  <Button type="button" variant="outline" asChild>
                    <Link href={`/dashboard/customer/motors/${motor.id}`}>Cancel</Link>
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