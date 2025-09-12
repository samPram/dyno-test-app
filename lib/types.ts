export interface User {
  id: string
  name: string
  email: string
  role: "superadmin" | "admin" | "operator" | "customer"
  createdAt: string
  updatedAt: string
  status: "active" | "inactive" | "pending"
}

export interface Motor {
  id: string
  userId: string
  teamName: string
  motorName: string
  motorType: "2-stroke" | "4-stroke"
  displacement: number // CC
  images?: string[] // URLs to motor images
  specifications?: string // Additional motor specifications/notes
  category?: string // Motor category for organization
  tags?: string[] // Tags for better organization and searching
  createdAt: string
  updatedAt: string
}

export interface TestRequest {
  id: string
  userId: string
  motorId: string
  status: "pending" | "scheduled" | "in-progress" | "completed" | "cancelled"
  requestedDate: string
  scheduledDate?: string
  notes?: string
  createdAt: string
  updatedAt: string
}

export interface TestResult {
  id: string
  testRequestId: string
  motorId: string
  operatorId: string
  testDate: string
  maxPower: number // HP
  maxTorque: number // Nm
  maxRpm: number
  testDuration: number // minutes
  dataPoints: TestDataPoint[]
  status: "completed" | "failed" | "partial"
  notes?: string
  createdAt: string
  updatedAt: string
}

export interface TestDataPoint {
  rpm: number
  power: number // HP
  torque: number // Nm
  speed?: number // km/h
  timestamp: number
}

export interface DynoConfiguration {
  id: string
  rollerWeight: number // kg
  rollerDiameter: number // mm
  sensorGearDiameter: number // mm
  usbPort: string
  lastCalibration: string
  createdAt: string
  updatedAt: string
}

export interface SystemSettings {
  id: string
  siteName: string
  adminEmail: string
  maxTestDuration: number // minutes
  autoBackupEnabled: boolean
  backupFrequency: "daily" | "weekly" | "monthly"
  maintenanceMode: boolean
  createdAt: string
  updatedAt: string
}