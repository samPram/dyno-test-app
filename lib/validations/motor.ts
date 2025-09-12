import { z } from "zod"

export const motorSchema = z.object({
  teamName: z
    .string()
    .min(2, "Team name must be at least 2 characters")
    .max(100, "Team name must not exceed 100 characters")
    .regex(/^[a-zA-Z0-9\s\-_\.]+$/, "Team name can only contain letters, numbers, spaces, hyphens, underscores, and dots"),
  
  motorName: z
    .string()
    .min(2, "Motor name must be at least 2 characters")
    .max(50, "Motor name must not exceed 50 characters")
    .regex(/^[a-zA-Z0-9\s\-_\.]+$/, "Motor name can only contain letters, numbers, spaces, hyphens, underscores, and dots"),
  
  motorType: z
    .enum(["2-stroke", "4-stroke"], {
      required_error: "Please select a motor type",
      invalid_type_error: "Motor type must be either 2-stroke or 4-stroke"
    }),
  
  displacement: z
    .number({
      required_error: "Displacement is required",
      invalid_type_error: "Displacement must be a number"
    })
    .min(50, "Displacement must be at least 50 CC")
    .max(5000, "Displacement must not exceed 5000 CC")
    .int("Displacement must be a whole number"),
  
  modifications: z
    .string()
    .max(500, "Modifications description must not exceed 500 characters")
    .optional(),
  
  images: z
    .array(z.string().url("Invalid image URL"))
    .max(5, "Maximum 5 images allowed")
    .optional(),
  
  specifications: z
    .string()
    .max(1000, "Specifications must not exceed 1000 characters")
    .optional(),
  
  category: z
    .string()
    .max(50, "Category must not exceed 50 characters")
    .optional(),
  
  tags: z
    .array(z.string().min(1, "Tag cannot be empty").max(30, "Tag must not exceed 30 characters"))
    .max(10, "Maximum 10 tags allowed")
    .optional()
})

export type MotorFormData = z.infer<typeof motorSchema>

// Validation function
export const validateMotorForm = (data: any) => {
  try {
    const validatedData = motorSchema.parse(data)
    return { success: true, data: validatedData, errors: {} }
  } catch (error) {
    if (error instanceof z.ZodError) {
      const fieldErrors: Record<string, string> = {}
      error.errors.forEach((err) => {
        if (err.path.length > 0) {
          fieldErrors[err.path[0] as string] = err.message
        }
      })
      return { success: false, data: null, errors: fieldErrors }
    }
    return { success: false, data: null, errors: { general: "Validation failed" } }
  }
}

// Helper function to check if form data is valid for submission
export const isMotorFormValid = (data: any): boolean => {
  const result = validateMotorForm(data)
  return result.success
}