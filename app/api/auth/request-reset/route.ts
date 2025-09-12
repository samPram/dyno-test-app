import { NextRequest, NextResponse } from 'next/server'
import jwt from 'jsonwebtoken'

// Mock user database - in production this would be replaced with actual database
const MOCK_USERS = [
  {
    id: '1',
    email: 'customer@test.com',
    password: '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewgBKE6DlNm5rJqK',
    name: 'Customer User',
    role: 'customer' as const,
    createdAt: '2024-01-01T00:00:00.000Z'
  },
  {
    id: '2',
    email: 'admin@test.com',
    password: '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewgBKE6DlNm5rJqK',
    name: 'Admin User',
    role: 'admin' as const,
    createdAt: '2024-01-01T00:00:00.000Z'
  }
]

const JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-this-in-production'

// Mock email service - in production this would use a real email service like Nodemailer
const sendResetEmail = async (email: string, resetToken: string, userName: string) => {
  // In production, this would send an actual email with the reset link
  console.log(`
    ===========================================
    PASSWORD RESET EMAIL (MOCK)
    ===========================================
    To: ${email}
    Subject: Password Reset Request - Dyno Test App
    
    Hello ${userName},
    
    You have requested a password reset for your Dyno Test account.
    
    Click the link below to reset your password (valid for 1 hour):
    ${process.env.FRONTEND_URL || 'http://localhost:3000'}/auth/reset-password?token=${resetToken}
    
    If you didn't request this reset, please ignore this email.
    
    Best regards,
    Dyno Test Team
    ===========================================
  `)
  
  return { success: true }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { email } = body

    // Validate input
    if (!email) {
      return NextResponse.json(
        { error: 'Email is required' },
        { status: 400 }
      )
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: 'Invalid email format' },
        { status: 400 }
      )
    }

    // Find user by email
    const user = MOCK_USERS.find(u => u.email === email)
    
    // Always return success for security (don't reveal if email exists)
    // But only send email if user actually exists
    if (user) {
      // Generate password reset token (expires in 1 hour)
      const resetToken = jwt.sign(
        {
          userId: user.id,
          type: 'password-reset'
        },
        JWT_SECRET,
        { expiresIn: '1h' }
      )

      // Send reset email (mock implementation)
      await sendResetEmail(user.email, resetToken, user.name)
    }

    // Always return the same response for security
    return NextResponse.json({
      success: true,
      message: 'If an account with that email exists, a password reset link has been sent.'
    })

  } catch (error) {
    console.error('Request password reset error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}