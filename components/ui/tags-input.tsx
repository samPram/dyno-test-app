"use client"

import { useState, useRef, KeyboardEvent } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { X, Plus } from "lucide-react"
import { cn } from "@/lib/utils"

interface TagsInputProps {
  value?: string[]
  onChange: (tags: string[]) => void
  maxTags?: number
  placeholder?: string
  className?: string
  label?: string
  description?: string
  disabled?: boolean
  suggestions?: string[]
}

export function TagsInput({
  value = [],
  onChange,
  maxTags = 10,
  placeholder = "Add a tag...",
  className,
  label = "Tags",
  description = "Add tags to help organize and search your motor",
  disabled = false,
  suggestions = []
}: TagsInputProps) {
  const [inputValue, setInputValue] = useState("")
  const [showSuggestions, setShowSuggestions] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const filteredSuggestions = suggestions.filter(
    suggestion => 
      suggestion.toLowerCase().includes(inputValue.toLowerCase()) &&
      !value.includes(suggestion)
  )

  const addTag = (tag: string) => {
    const trimmedTag = tag.trim()
    
    if (!trimmedTag) return
    if (value.includes(trimmedTag)) return
    if (value.length >= maxTags) return
    
    // Basic tag validation
    if (trimmedTag.length > 30) {
      alert("Tag must not exceed 30 characters")
      return
    }
    
    if (!/^[a-zA-Z0-9\s\-_]+$/.test(trimmedTag)) {
      alert("Tags can only contain letters, numbers, spaces, hyphens, and underscores")
      return
    }

    onChange([...value, trimmedTag])
    setInputValue("")
    setShowSuggestions(false)
  }

  const removeTag = (indexToRemove: number) => {
    onChange(value.filter((_, index) => index !== indexToRemove))
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault()
      addTag(inputValue)
    } else if (e.key === "Backspace" && inputValue === "" && value.length > 0) {
      // Remove last tag if input is empty and backspace is pressed
      removeTag(value.length - 1)
    } else if (e.key === "Escape") {
      setShowSuggestions(false)
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value
    setInputValue(newValue)
    setShowSuggestions(newValue.length > 0 && filteredSuggestions.length > 0)
  }

  const handleSuggestionClick = (suggestion: string) => {
    addTag(suggestion)
  }

  return (
    <div className={cn("space-y-2", className)}>
      <div>
        <Label>{label}</Label>
        <p className="text-sm text-muted-foreground mt-1">{description}</p>
      </div>

      {/* Tags Display */}
      {value.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {value.map((tag, index) => (
            <Badge key={index} variant="secondary" className="text-sm">
              {tag}
              {!disabled && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="ml-1 h-4 w-4 p-0 hover:bg-transparent"
                  onClick={() => removeTag(index)}
                >
                  <X className="h-3 w-3" />
                </Button>
              )}
            </Badge>
          ))}
        </div>
      )}

      {/* Input Field */}
      {value.length < maxTags && !disabled && (
        <div className="relative">
          <div className="flex space-x-2">
            <Input
              ref={inputRef}
              type="text"
              value={inputValue}
              onChange={handleInputChange}
              onKeyDown={handleKeyDown}
              onFocus={() => setShowSuggestions(inputValue.length > 0 && filteredSuggestions.length > 0)}
              onBlur={() => setTimeout(() => setShowSuggestions(false), 150)}
              placeholder={placeholder}
              className="flex-1"
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => addTag(inputValue)}
              disabled={!inputValue.trim()}
            >
              <Plus className="h-4 w-4" />
            </Button>
          </div>

          {/* Suggestions Dropdown */}
          {showSuggestions && filteredSuggestions.length > 0 && (
            <div className="absolute top-full left-0 right-0 z-10 mt-1 bg-popover border border-border rounded-md shadow-md max-h-48 overflow-y-auto">
              {filteredSuggestions.map((suggestion, index) => (
                <button
                  key={index}
                  type="button"
                  className="w-full px-3 py-2 text-left text-sm hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground"
                  onClick={() => handleSuggestionClick(suggestion)}
                >
                  {suggestion}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="flex justify-between text-sm text-muted-foreground">
        <span>{value.length}/{maxTags} tags</span>
        {value.length >= maxTags && (
          <span className="text-yellow-600">Maximum tags reached</span>
        )}
      </div>
    </div>
  )
}

// Predefined motor categories and common tags
export const MOTOR_CATEGORIES = [
  "Sport",
  "Touring",
  "Cruiser", 
  "Adventure",
  "Scooter",
  "Racing",
  "Vintage",
  "Electric",
  "Dirt Bike",
  "Street",
  "Custom",
  "Prototype"
]

export const COMMON_MOTOR_TAGS = [
  // Performance
  "high-performance",
  "modified",
  "stock",
  "tuned",
  "turbocharged",
  "supercharged",
  "nitrous",
  
  // Engine modifications
  "big-bore",
  "ported",
  "polished",
  "balanced",
  "blueprinted",
  "rebuilt",
  
  // Fuel system
  "carburated",
  "fuel-injected",
  "e85",
  "race-fuel",
  
  // Exhaust
  "full-exhaust",
  "slip-on",
  "headers",
  "cat-delete",
  
  // Intake
  "cold-air-intake",
  "ram-air",
  "velocity-stacks",
  
  // Purpose
  "drag-racing",
  "track-day",
  "street",
  "show",
  "daily-rider",
  "weekend-warrior",
  
  // Condition
  "mint-condition",
  "restored",
  "barn-find",
  "project-bike",
  
  // Origin
  "japanese",
  "italian",
  "american",
  "german",
  "british"
]