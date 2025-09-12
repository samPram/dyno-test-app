/**
 * Authentication and Authorization Middleware
 * Provides route protection and component-level access control
 */

import { NextRequest, NextResponse } from 'next/server'
import jwt from 'jsonwebtoken'
import { Permission, hasPermission, isAdmin, isCustomer, UserRole } from '@/lib/permissions'

const JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-this-in-production'

interface DecodedToken {
  userId: string
  email: string
  role: UserRole
  iat?: number
  exp?: number
}

/**
 * Verify JWT token and extract user information
 */
export function verifyToken(token: string): DecodedToken | null {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as DecodedToken
    return decoded
  } catch (error) {
    return null
  }
}

/**
 * Extract token from Authorization header
 */
export function extractTokenFromHeader(authHeader: string | null): string | null {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null
  }
  return authHeader.substring(7)
}

/**
 * Middleware to protect API routes with authentication
 */
export function requireAuth(handler: (req: NextRequest, user: DecodedToken) => Promise<NextResponse>) {
  return async (req: NextRequest) => {
    const authHeader = req.headers.get('Authorization')
    const token = extractTokenFromHeader(authHeader)
    
    if (!token) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      )
    }
    
    const user = verifyToken(token)
    if (!user) {
      return NextResponse.json(
        { error: 'Invalid or expired token' },
        { status: 401 }
      )
    }
    
    return handler(req, user)
  }
}

/**
 * Middleware to protect API routes with specific role requirements
 */
export function requireRole(roles: UserRole[]) {
  return function(handler: (req: NextRequest, user: DecodedToken) => Promise<NextResponse>) {
    return async (req: NextRequest) => {
      const authHeader = req.headers.get('Authorization')
      const token = extractTokenFromHeader(authHeader)
      
      if (!token) {
        return NextResponse.json(
          { error: 'Authentication required' },
          { status: 401 }
        )
      }
      
      const user = verifyToken(token)
      if (!user) {
        return NextResponse.json(
          { error: 'Invalid or expired token' },
          { status: 401 }
        )
      }
      
      if (!roles.includes(user.role)) {
        return NextResponse.json(
          { error: 'Insufficient permissions' },
          { status: 403 }
        )
      }
      
      return handler(req, user)
    }
  }
}

/**
 * Middleware to protect API routes with specific permission requirements
 */
export function requirePermission(permission: Permission) {
  return function(handler: (req: NextRequest, user: DecodedToken) => Promise<NextResponse>) {
    return async (req: NextRequest) => {
      const authHeader = req.headers.get('Authorization')
      const token = extractTokenFromHeader(authHeader)
      
      if (!token) {
        return NextResponse.json(
          { error: 'Authentication required' },
          { status: 401 }
        )
      }
      
      const user = verifyToken(token)
      if (!user) {
        return NextResponse.json(
          { error: 'Invalid or expired token' },
          { status: 401 }
        )
      }
      
      if (!hasPermission(user, permission)) {
        return NextResponse.json(
          { error: 'Insufficient permissions' },
          { status: 403 }
        )
      }
      
      return handler(req, user)
    }
  }
}

/**
 * Middleware to protect API routes with admin access only
 */
export function requireAdmin(handler: (req: NextRequest, user: DecodedToken) => Promise<NextResponse>) {
  return async (req: NextRequest) => {
    const authHeader = req.headers.get('Authorization')
    const token = extractTokenFromHeader(authHeader)
    
    if (!token) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      )
    }
    
    const user = verifyToken(token)
    if (!user) {
      return NextResponse.json(
        { error: 'Invalid or expired token' },
        { status: 401 }
      )
    }
    
    if (!isAdmin(user)) {
      return NextResponse.json(
        { error: 'Admin access required' },
        { status: 403 }
      )
    }
    
    return handler(req, user)
  }
}

/**
 * Middleware to protect API routes with customer access only
 */
export function requireCustomer(handler: (req: NextRequest, user: DecodedToken) => Promise<NextResponse>) {
  return async (req: NextRequest) => {
    const authHeader = req.headers.get('Authorization')
    const token = extractTokenFromHeader(authHeader)
    
    if (!token) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      )
    }
    
    const user = verifyToken(token)
    if (!user) {
      return NextResponse.json(
        { error: 'Invalid or expired token' },
        { status: 401 }
      )
    }
    
    if (!isCustomer(user)) {
      return NextResponse.json(
        { error: 'Customer access required' },
        { status: 403 }
      )
    }
    
    return handler(req, user)
  }
}

/**
 * Middleware for resource ownership validation
 * Ensures users can only access their own resources unless they have admin privileges
 */
export function requireOwnership(getResourceOwnerId: (req: NextRequest) => string | Promise<string>) {
  return function(handler: (req: NextRequest, user: DecodedToken) => Promise<NextResponse>) {
    return async (req: NextRequest) => {
      const authHeader = req.headers.get('Authorization')
      const token = extractTokenFromHeader(authHeader)
      
      if (!token) {
        return NextResponse.json(
          { error: 'Authentication required' },
          { status: 401 }
        )
      }
      
      const user = verifyToken(token)
      if (!user) {
        return NextResponse.json(
          { error: 'Invalid or expired token' },
          { status: 401 }
        )
      }
      
      // Admins can access any resource
      if (isAdmin(user)) {
        return handler(req, user)
      }
      
      // Check resource ownership
      const resourceOwnerId = await getResourceOwnerId(req)
      if (user.userId !== resourceOwnerId) {
        return NextResponse.json(
          { error: 'Access denied: Resource not owned by user' },
          { status: 403 }
        )
      }
      
      return handler(req, user)
    }
  }
}

/**
 * Client-side route protection hook
 */
export interface RouteGuardConfig {
  requiredRole?: UserRole[]
  requiredPermission?: Permission[]
  adminOnly?: boolean
  customerOnly?: boolean
  redirectTo?: string
}

/**
 * Route protection configuration for different dashboard pages
 */
export const ROUTE_GUARDS: Record<string, RouteGuardConfig> = {
  '/dashboard/customer': {
    customerOnly: true,
    redirectTo: '/auth/login'
  },
  '/dashboard/admin': {
    adminOnly: true,
    redirectTo: '/auth/login'
  },
  '/dashboard/admin/users': {
    requiredPermission: [Permission.MANAGE_USERS],
    redirectTo: '/dashboard/admin'
  },
  '/dashboard/admin/reports': {
    requiredPermission: [Permission.VIEW_REPORTS],
    redirectTo: '/dashboard/admin'
  },
  '/dashboard/admin/settings': {
    requiredPermission: [Permission.SYSTEM_CONFIG],
    redirectTo: '/dashboard/admin'
  },
  '/dashboard/customer/motors': {
    requiredPermission: [Permission.VIEW_OWN_MOTORS, Permission.MANAGE_OWN_MOTORS],
    redirectTo: '/dashboard/customer'
  },
  '/dashboard/customer/test-requests': {
    requiredPermission: [Permission.CREATE_TEST_REQUEST, Permission.VIEW_OWN_TESTS],
    redirectTo: '/dashboard/customer'
  },
  '/dashboard/customer/results': {
    requiredPermission: [Permission.VIEW_OWN_RESULTS],
    redirectTo: '/dashboard/customer'
  }
}

/**
 * Check if user can access a specific route
 */
export function canAccessRoute(user: any, route: string): boolean {
  const guard = ROUTE_GUARDS[route]
  if (!guard) return true // No guard means public access
  
  if (guard.adminOnly && !isAdmin(user)) return false
  if (guard.customerOnly && !isCustomer(user)) return false
  
  if (guard.requiredRole && !guard.requiredRole.includes(user.role)) return false
  
  if (guard.requiredPermission) {
    const hasAnyPermission = guard.requiredPermission.some(permission => 
      hasPermission(user, permission)
    )
    if (!hasAnyPermission) return false
  }
  
  return true
}