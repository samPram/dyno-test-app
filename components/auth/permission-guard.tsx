"use client"

import { ReactNode } from "react"
import { useAuth } from "@/contexts/auth-context"
import { Permission, hasPermission, isAdmin, isCustomer, PermissionUtils } from "@/lib/permissions"

interface PermissionGuardProps {
  children: ReactNode
  permission?: Permission | Permission[]
  adminOnly?: boolean
  customerOnly?: boolean
  requireAll?: boolean // For multiple permissions: require all (AND) vs any (OR)
  fallback?: ReactNode
  ownerId?: string // For resource ownership checks
}

/**
 * Component-level permission guard that conditionally renders content
 * based on user permissions and roles
 */
export function PermissionGuard({
  children,
  permission,
  adminOnly,
  customerOnly,
  requireAll = false,
  fallback = null,
  ownerId
}: PermissionGuardProps) {
  const { user } = useAuth()

  // If no user is logged in, don't render protected content
  if (!user) {
    return <>{fallback}</>
  }

  // Check admin-only access
  if (adminOnly && !isAdmin(user)) {
    return <>{fallback}</>
  }

  // Check customer-only access
  if (customerOnly && !isCustomer(user)) {
    return <>{fallback}</>
  }

  // Check specific permissions
  if (permission) {
    const permissions = Array.isArray(permission) ? permission : [permission]
    
    if (requireAll) {
      // Require ALL permissions (AND logic)
      const hasAllPermissions = permissions.every(p => hasPermission(user, p))
      if (!hasAllPermissions) {
        return <>{fallback}</>
      }
    } else {
      // Require ANY permission (OR logic)
      const hasAnyPermission = permissions.some(p => hasPermission(user, p))
      if (!hasAnyPermission) {
        return <>{fallback}</>
      }
    }
  }

  // Check resource ownership for customer-specific resources
  if (ownerId && !isAdmin(user) && user.id !== ownerId) {
    return <>{fallback}</>
  }

  // All checks passed, render the protected content
  return <>{children}</>
}

/**
 * Specialized permission guards for common use cases
 */

interface AdminOnlyProps {
  children: ReactNode
  fallback?: ReactNode
}

export function AdminOnly({ children, fallback = null }: AdminOnlyProps) {
  return (
    <PermissionGuard adminOnly fallback={fallback}>
      {children}
    </PermissionGuard>
  )
}

interface CustomerOnlyProps {
  children: ReactNode
  fallback?: ReactNode
}

export function CustomerOnly({ children, fallback = null }: CustomerOnlyProps) {
  return (
    <PermissionGuard customerOnly fallback={fallback}>
      {children}
    </PermissionGuard>
  )
}

interface UserManagementGuardProps {
  children: ReactNode
  fallback?: ReactNode
}

export function UserManagementGuard({ children, fallback = null }: UserManagementGuardProps) {
  return (
    <PermissionGuard permission={Permission.MANAGE_USERS} fallback={fallback}>
      {children}
    </PermissionGuard>
  )
}

interface MotorManagementGuardProps {
  children: ReactNode
  fallback?: ReactNode
  ownerId?: string
  adminCanAccess?: boolean
}

export function MotorManagementGuard({ 
  children, 
  fallback = null, 
  ownerId,
  adminCanAccess = true 
}: MotorManagementGuardProps) {
  const { user } = useAuth()
  
  if (!user) return <>{fallback}</>
  
  // Admins can access all motors if adminCanAccess is true
  if (adminCanAccess && isAdmin(user)) {
    return <>{children}</>
  }
  
  // Check if user can manage their own motors
  if (hasPermission(user, Permission.MANAGE_OWN_MOTORS)) {
    // If ownerId is provided, check ownership
    if (ownerId && user.id !== ownerId) {
      return <>{fallback}</>
    }
    return <>{children}</>
  }
  
  return <>{fallback}</>
}

interface TestResultsGuardProps {
  children: ReactNode
  fallback?: ReactNode
  ownerId?: string
}

export function TestResultsGuard({ 
  children, 
  fallback = null, 
  ownerId 
}: TestResultsGuardProps) {
  const { user } = useAuth()
  
  if (!user) return <>{fallback}</>
  
  // Admins can view all results
  if (hasPermission(user, Permission.VIEW_ALL_RESULTS)) {
    return <>{children}</>
  }
  
  // Users can view their own results
  if (hasPermission(user, Permission.VIEW_OWN_RESULTS)) {
    if (ownerId && user.id !== ownerId) {
      return <>{fallback}</>
    }
    return <>{children}</>
  }
  
  return <>{fallback}</>
}

interface SystemConfigGuardProps {
  children: ReactNode
  fallback?: ReactNode
}

export function SystemConfigGuard({ children, fallback = null }: SystemConfigGuardProps) {
  return (
    <PermissionGuard permission={Permission.SYSTEM_CONFIG} fallback={fallback}>
      {children}
    </PermissionGuard>
  )
}

interface ReportsGuardProps {
  children: ReactNode
  fallback?: ReactNode
}

export function ReportsGuard({ children, fallback = null }: ReportsGuardProps) {
  return (
    <PermissionGuard permission={Permission.VIEW_REPORTS} fallback={fallback}>
      {children}
    </PermissionGuard>
  )
}

/**
 * Hook to check permissions in components
 */
export function usePermissions() {
  const { user } = useAuth()

  return {
    user,
    canManageUsers: PermissionUtils.canManageUsers(user),
    canViewMotors: (ownerId?: string) => PermissionUtils.canViewMotors(user, ownerId),
    canManageMotors: (ownerId?: string) => PermissionUtils.canManageMotors(user, ownerId),
    canViewTests: (ownerId?: string) => PermissionUtils.canViewTests(user, ownerId),
    canViewResults: (ownerId?: string) => PermissionUtils.canViewResults(user, ownerId),
    canAccessAdminPanel: PermissionUtils.canAccessAdminPanel(user),
    canAccessSystemConfig: PermissionUtils.canAccessSystemConfig(user),
    isAdmin: isAdmin(user),
    isCustomer: isCustomer(user),
    hasPermission: (permission: Permission) => hasPermission(user, permission),
  }
}