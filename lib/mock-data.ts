import type { User, Motor, TestRequest, TestResult, TestDataPoint, DynoConfiguration, SystemSettings } from "./types"

export const mockUsers: User[] = [
  {
    id: "1",
    name: "Super Admin",
    email: "superadmin@dynotest.com",
    role: "superadmin",
    createdAt: "2024-01-01T00:00:00Z",
    updatedAt: "2024-01-01T00:00:00Z",
    status: "active"
  },
  {
    id: "2",
    name: "John Admin",
    email: "admin@dynotest.com",
    role: "admin",
    createdAt: "2024-01-02T00:00:00Z",
    updatedAt: "2024-01-02T00:00:00Z",
    status: "active"
  },
  {
    id: "3",
    name: "Mike Operator",
    email: "operator@dynotest.com",
    role: "operator",
    createdAt: "2024-01-03T00:00:00Z",
    updatedAt: "2024-01-03T00:00:00Z",
    status: "active"
  },
  {
    id: "4",
    name: "Sarah Johnson",
    email: "customer@dynotest.com",
    role: "customer",
    createdAt: "2024-01-04T00:00:00Z",
    updatedAt: "2024-01-04T00:00:00Z",
    status: "active"
  },
  {
    id: "5",
    name: "Alex Smith",
    email: "alex@example.com",
    role: "customer",
    createdAt: "2024-01-05T00:00:00Z",
    updatedAt: "2024-01-05T00:00:00Z",
    status: "active"
  },
  {
    id: "6",
    name: "Bob Wilson",
    email: "bob@example.com",
    role: "operator",
    createdAt: "2024-01-06T00:00:00Z",
    updatedAt: "2024-01-06T00:00:00Z",
    status: "active"
  },
  {
    id: "7",
    name: "Emma Davis",
    email: "emma@example.com",
    role: "customer",
    createdAt: "2024-01-07T00:00:00Z",
    updatedAt: "2024-01-07T00:00:00Z",
    status: "pending"
  }
]

export const mockMotors: Motor[] = [
  {
    id: "m1",
    userId: "4",
    teamName: "Speed Demons",
    motorName: "Lightning Bolt",
    motorType: "4-stroke",
    displacement: 150,
    createdAt: "2024-01-10T00:00:00Z",
    updatedAt: "2024-01-10T00:00:00Z"
  },
  {
    id: "m2",
    userId: "4",
    teamName: "Speed Demons",
    motorName: "Thunder Strike",
    motorType: "2-stroke",
    displacement: 125,
    createdAt: "2024-01-11T00:00:00Z",
    updatedAt: "2024-01-11T00:00:00Z"
  },
  {
    id: "m3",
    userId: "5",
    teamName: "Racing Eagles",
    motorName: "Wind Walker",
    motorType: "4-stroke",
    displacement: 200,
    createdAt: "2024-01-12T00:00:00Z",
    updatedAt: "2024-01-12T00:00:00Z"
  },
  {
    id: "m4",
    userId: "7",
    teamName: "Velocity Riders",
    motorName: "Storm Chaser",
    motorType: "2-stroke",
    displacement: 110,
    createdAt: "2024-01-13T00:00:00Z",
    updatedAt: "2024-01-13T00:00:00Z"
  }
]

export const mockTestRequests: TestRequest[] = [
  {
    id: "tr1",
    userId: "4",
    motorId: "m1",
    status: "completed",
    requestedDate: "2024-01-15T00:00:00Z",
    scheduledDate: "2024-01-16T10:00:00Z",
    notes: "Initial performance test",
    createdAt: "2024-01-15T00:00:00Z",
    updatedAt: "2024-01-16T15:00:00Z"
  },
  {
    id: "tr2",
    userId: "4",
    motorId: "m2",
    status: "scheduled",
    requestedDate: "2024-01-20T00:00:00Z",
    scheduledDate: "2024-01-25T14:00:00Z",
    notes: "Post-modification test",
    createdAt: "2024-01-20T00:00:00Z",
    updatedAt: "2024-01-20T00:00:00Z"
  },
  {
    id: "tr3",
    userId: "5",
    motorId: "m3",
    status: "in-progress",
    requestedDate: "2024-01-18T00:00:00Z",
    scheduledDate: "2024-01-22T09:00:00Z",
    notes: "Performance validation",
    createdAt: "2024-01-18T00:00:00Z",
    updatedAt: "2024-01-22T09:30:00Z"
  },
  {
    id: "tr4",
    userId: "7",
    motorId: "m4",
    status: "pending",
    requestedDate: "2024-01-21T00:00:00Z",
    notes: "First time test",
    createdAt: "2024-01-21T00:00:00Z",
    updatedAt: "2024-01-21T00:00:00Z"
  }
]

// Generate realistic test data points
const generateTestDataPoints = (maxPower: number, maxTorque: number, maxRpm: number): TestDataPoint[] => {
  const points: TestDataPoint[] = []
  const steps = 20
  
  for (let i = 0; i <= steps; i++) {
    const rpm = (maxRpm / steps) * i + 1000 // Start from 1000 RPM
    const powerRatio = Math.sin((i / steps) * Math.PI * 0.8) * 0.9 + 0.1
    const torqueRatio = Math.sin((i / steps) * Math.PI * 0.7) * 0.85 + 0.15
    
    points.push({
      rpm: Math.round(rpm),
      power: Math.round(maxPower * powerRatio * 100) / 100,
      torque: Math.round(maxTorque * torqueRatio * 100) / 100,
      speed: Math.round((rpm * 0.05) * 100) / 100,
      timestamp: Date.now() + (i * 1000)
    })
  }
  
  return points
}

export const mockTestResults: TestResult[] = [
  {
    id: "result1",
    testRequestId: "tr1",
    motorId: "m1",
    operatorId: "3",
    testDate: "2024-01-16T10:00:00Z",
    maxPower: 18.5,
    maxTorque: 15.2,
    maxRpm: 9500,
    testDuration: 15,
    dataPoints: generateTestDataPoints(18.5, 15.2, 9500),
    status: "completed",
    notes: "Excellent performance, within expected parameters",
    createdAt: "2024-01-16T10:00:00Z",
    updatedAt: "2024-01-16T10:15:00Z"
  },
  {
    id: "result2",
    testRequestId: "tr3",
    motorId: "m3",
    operatorId: "6",
    testDate: "2024-01-22T09:00:00Z",
    maxPower: 22.8,
    maxTorque: 18.9,
    maxRpm: 8800,
    testDuration: 18,
    dataPoints: generateTestDataPoints(22.8, 18.9, 8800),
    status: "completed",
    notes: "High performance engine, good torque curve",
    createdAt: "2024-01-22T09:00:00Z",
    updatedAt: "2024-01-22T09:18:00Z"
  }
]

export const mockDynoConfiguration: DynoConfiguration = {
  id: "config1",
  rollerWeight: 45.5,
  rollerDiameter: 250,
  sensorGearDiameter: 12,
  usbPort: "COM3",
  lastCalibration: "2024-01-01T00:00:00Z",
  createdAt: "2024-01-01T00:00:00Z",
  updatedAt: "2024-01-01T00:00:00Z"
}

export const mockSystemSettings: SystemSettings = {
  id: "settings1",
  siteName: "Dyno Test Center",
  adminEmail: "admin@dynotest.com",
  maxTestDuration: 30,
  autoBackupEnabled: true,
  backupFrequency: "daily",
  maintenanceMode: false,
  createdAt: "2024-01-01T00:00:00Z",
  updatedAt: "2024-01-01T00:00:00Z"
}