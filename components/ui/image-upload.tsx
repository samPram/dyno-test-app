"use client"

import { useState, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { X, Upload, Image as ImageIcon } from "lucide-react"
import { cn } from "@/lib/utils"

interface ImageUploadProps {
  value?: string[]
  onChange: (urls: string[]) => void
  maxImages?: number
  className?: string
  label?: string
  description?: string
  disabled?: boolean
}

export function ImageUpload({
  value = [],
  onChange,
  maxImages = 5,
  className,
  label = "Motor Images",
  description = "Upload photos of your motor (max 5 images)",
  disabled = false
}: ImageUploadProps) {
  const [isUploading, setIsUploading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || [])
    
    if (files.length === 0) return
    
    // Check if adding these files would exceed the limit
    if (value.length + files.length > maxImages) {
      alert(`Maximum ${maxImages} images allowed. You can upload ${maxImages - value.length} more image(s).`)
      return
    }

    setIsUploading(true)

    try {
      // Mock image upload - in production, this would upload to a storage service
      // For now, we'll create mock URLs using the file names and current timestamp
      const mockUrls = files.map((file, index) => {
        const timestamp = Date.now() + index
        const extension = file.name.split('.').pop()
        return `https://mock-storage.example.com/motors/${timestamp}.${extension}`
      })

      // In a real implementation, you would upload files to a service like:
      // - Supabase Storage
      // - AWS S3
      // - Cloudinary
      // - Vercel Blob
      // etc.

      // Add new URLs to existing ones
      onChange([...value, ...mockUrls])
      
      // Clear the file input
      if (fileInputRef.current) {
        fileInputRef.current.value = ""
      }
    } catch (error) {
      console.error("Error uploading images:", error)
      alert("Failed to upload images. Please try again.")
    } finally {
      setIsUploading(false)
    }
  }

  const removeImage = (indexToRemove: number) => {
    onChange(value.filter((_, index) => index !== indexToRemove))
  }

  const openFileDialog = () => {
    fileInputRef.current?.click()
  }

  return (
    <div className={cn("space-y-4", className)}>
      <div>
        <Label>{label}</Label>
        <p className="text-sm text-muted-foreground mt-1">{description}</p>
      </div>

      {/* Image Grid */}
      {value.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {value.map((url, index) => (
            <Card key={index} className="relative group">
              <CardContent className="p-2">
                <div className="aspect-square relative rounded-md overflow-hidden bg-muted">
                  <img
                    src={url}
                    alt={`Motor image ${index + 1}`}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      // Show placeholder if image fails to load
                      const target = e.target as HTMLImageElement
                      target.src = "data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100' viewBox='0 0 24 24'%3e%3cpath fill='%23ccc' d='m21 19-5-5-2 2-3-3-6 6v1c0 .55.45 1 1 1h14c.55 0 1-.45 1-1v-1zM5 3c-.55 0-1 .45-1 1v12l4-4c.56-.56 1.44-.56 2 0l3 3 2-2c.56-.56 1.44-.56 2 0l5 5V4c0-.55-.45-1-1-1H5zm3.5 6C7.67 9 7 8.33 7 7.5S7.67 6 8.5 6 10 6.67 10 7.5 9.33 9 8.5 9z'/%3e%3c/svg%3e"
                    }}
                  />
                  {!disabled && (
                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      className="absolute top-1 right-1 h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                      onClick={() => removeImage(index)}
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Upload Button */}
      {value.length < maxImages && !disabled && (
        <Card className="border-dashed border-2 hover:border-primary/50 transition-colors">
          <CardContent className="p-6">
            <div className="flex flex-col items-center justify-center space-y-2">
              <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center">
                <ImageIcon className="w-6 h-6 text-muted-foreground" />
              </div>
              <div className="text-center">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={openFileDialog}
                  disabled={isUploading}
                  className="text-primary hover:text-primary/80"
                >
                  {isUploading ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary mr-2" />
                      Uploading...
                    </>
                  ) : (
                    <>
                      <Upload className="w-4 h-4 mr-2" />
                      Upload Images
                    </>
                  )}
                </Button>
                <p className="text-sm text-muted-foreground">
                  {value.length}/{maxImages} images uploaded
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={handleFileSelect}
        disabled={disabled || isUploading}
      />

      {value.length >= maxImages && (
        <p className="text-sm text-muted-foreground text-center">
          Maximum number of images reached ({maxImages}/{maxImages})
        </p>
      )}
    </div>
  )
}