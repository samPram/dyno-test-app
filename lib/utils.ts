import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(dateString: string): string {
  const date = new Date(dateString)
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

export function formatPower(power: number): string {
  return `${power.toFixed(1)} HP`
}

export function formatTorque(torque: number): string {
  return `${torque.toFixed(1)} Nm`
}

export function hasPermission(userRole: string, requiredRole: string): boolean {
  const roleHierarchy = {
    customer: 1,
    operator: 2,
    admin: 3,
    superadmin: 4
  }
  
  const userLevel = roleHierarchy[userRole as keyof typeof roleHierarchy] || 0
  const requiredLevel = roleHierarchy[requiredRole as keyof typeof roleHierarchy] || 0
  
  return userLevel >= requiredLevel
}
