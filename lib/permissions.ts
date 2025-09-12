/**
 * Permission System for Dyno Test Application
 * Handles role-based access control for Customer and Admin roles
 */

export type UserRole = 'customer' | 'operator' | 'admin' | 'superadmin'

export interface User {
  id: string
  email: string
  name: string
  role: UserRole
  createdAt: string
}

// Define permissions for different actions
export enum Permission {
  // User management permissions
  VIEW_ALL_USERS = 'view_all_users',
  MANAGE_USERS = 'manage_users',
  ASSIGN_ROLES = 'assign_roles',
  
  // Motor management permissions
  VIEW_OWN_MOTORS = 'view_own_motors',
  MANAGE_OWN_MOTORS = 'manage_own_motors',
  VIEW_ALL_MOTORS = 'view_all_motors',
  MANAGE_ALL_MOTORS = 'manage_all_motors',
  
  // Test request permissions
  CREATE_TEST_REQUEST = 'create_test_request',
  VIEW_OWN_TESTS = 'view_own_tests',
  VIEW_ALL_TESTS = 'view_all_tests',
  MANAGE_TEST_QUEUE = 'manage_test_queue',
  
  // Test results permissions
  VIEW_OWN_RESULTS = 'view_own_results',
  VIEW_ALL_RESULTS = 'view_all_results',
  EXPORT_RESULTS = 'export_results',
  
  // System administration permissions
  SYSTEM_CONFIG = 'system_config',
  VIEW_REPORTS = 'view_reports',
  AUDIT_LOGS = 'audit_logs',
}

// Role-based permissions mapping
const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  customer: [
    // Customers can only manage their own data
    Permission.VIEW_OWN_MOTORS,
    Permission.MANAGE_OWN_MOTORS,
    Permission.CREATE_TEST_REQUEST,
    Permission.VIEW_OWN_TESTS,
    Permission.VIEW_OWN_RESULTS,
    Permission.EXPORT_RESULTS,
  ],
  operator: [
    // Operators work on desktop app primarily, limited web access
    Permission.VIEW_ALL_MOTORS,
    Permission.VIEW_ALL_TESTS,
    Permission.VIEW_ALL_RESULTS,
    Permission.MANAGE_TEST_QUEUE,
  ],
  admin: [
    // Admins have comprehensive access to manage the system
    Permission.VIEW_ALL_USERS,
    Permission.MANAGE_USERS,
    Permission.ASSIGN_ROLES,
    Permission.VIEW_ALL_MOTORS,
    Permission.MANAGE_ALL_MOTORS,
    Permission.VIEW_ALL_TESTS,
    Permission.MANAGE_TEST_QUEUE,
    Permission.VIEW_ALL_RESULTS,
    Permission.EXPORT_RESULTS,
    Permission.SYSTEM_CONFIG,
    Permission.VIEW_REPORTS,
    Permission.AUDIT_LOGS,
  ],
  superadmin: [
    // Superadmins have all permissions (includes all admin permissions)
    ...Object.values(Permission),
  ],
}

/**
 * Check if a user has a specific permission
 */
export function hasPermission(user: User | null, permission: Permission): boolean {
  if (!user) return false
  
  const userPermissions = ROLE_PERMISSIONS[user.role] || []
  return userPermissions.includes(permission)
}

/**
 * Check if a user has any of the specified permissions
 */
export function hasAnyPermission(user: User | null, permissions: Permission[]): boolean {
  if (!user) return false
  
  return permissions.some(permission => hasPermission(user, permission))
}

/**
 * Check if a user has all of the specified permissions
 */
export function hasAllPermissions(user: User | null, permissions: Permission[]): boolean {
  if (!user) return false
  
  return permissions.every(permission => hasPermission(user, permission))
}

/**
 * Get all permissions for a user role
 */
export function getRolePermissions(role: UserRole): Permission[] {
  return ROLE_PERMISSIONS[role] || []
}

/**
 * Check if user is admin or higher
 */
export function isAdmin(user: User | null): boolean {
  return user?.role === 'admin' || user?.role === 'superadmin'
}

/**
 * Check if user is customer
 */
export function isCustomer(user: User | null): boolean {
  return user?.role === 'customer'
}

/**
 * Check if user is operator
 */
export function isOperator(user: User | null): boolean {
  return user?.role === 'operator'
}

/**
 * Check if user can access a specific resource based on ownership
 * Used for checking if customer can access their own resources
 */
export function canAccessResource(
  user: User | null, 
  resourceOwnerId: string, 
  permission: Permission
): boolean {
  if (!user) return false
  
  // Admins can access all resources
  if (isAdmin(user)) return true
  
  // Check if user has the permission and owns the resource
  return hasPermission(user, permission) && user.id === resourceOwnerId
}

/**
 * Role hierarchy for determining access levels
 */
const ROLE_HIERARCHY: Record<UserRole, number> = {
  customer: 1,
  operator: 2,
  admin: 3,
  superadmin: 4,
}

/**
 * Check if user has sufficient role level
 */
export function hasRoleLevel(user: User | null, requiredRole: UserRole): boolean {
  if (!user) return false
  
  const userLevel = ROLE_HIERARCHY[user.role] || 0
  const requiredLevel = ROLE_HIERARCHY[requiredRole] || 0
  
  return userLevel >= requiredLevel
}

/**
 * Permission checking utilities for specific business logic
 */
export const PermissionUtils = {
  // Motor management
  canViewMotors: (user: User | null, ownerId?: string) => {
    if (hasPermission(user, Permission.VIEW_ALL_MOTORS)) return true
    if (ownerId && hasPermission(user, Permission.VIEW_OWN_MOTORS)) {
      return user?.id === ownerId
    }
    return false
  },
  
  canManageMotors: (user: User | null, ownerId?: string) => {
    if (hasPermission(user, Permission.MANAGE_ALL_MOTORS)) return true
    if (ownerId && hasPermission(user, Permission.MANAGE_OWN_MOTORS)) {
      return user?.id === ownerId
    }
    return false
  },
  
  // Test management
  canViewTests: (user: User | null, ownerId?: string) => {
    if (hasPermission(user, Permission.VIEW_ALL_TESTS)) return true
    if (ownerId && hasPermission(user, Permission.VIEW_OWN_TESTS)) {
      return user?.id === ownerId
    }
    return false
  },
  
  canViewResults: (user: User | null, ownerId?: string) => {
    if (hasPermission(user, Permission.VIEW_ALL_RESULTS)) return true
    if (ownerId && hasPermission(user, Permission.VIEW_OWN_RESULTS)) {
      return user?.id === ownerId
    }
    return false
  },
  
  // User management
  canManageUsers: (user: User | null) => {
    return hasPermission(user, Permission.MANAGE_USERS)
  },
  
  // System access
  canAccessAdminPanel: (user: User | null) => {
    return isAdmin(user)
  },
  
  canAccessSystemConfig: (user: User | null) => {
    return hasPermission(user, Permission.SYSTEM_CONFIG)
  },
}