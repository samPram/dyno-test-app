"use client"

import { useAuth } from "@/contexts/auth-context"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { mockMotors, mockTestRequests, mockTestResults } from "@/lib/mock-data"
import { formatDate, formatPower, formatTorque } from "@/lib/utils"
import type { Motor, TestRequest, TestResult } from "@/lib/types"
import { Permission, hasPermission, isCustomer } from "@/lib/permissions"
import Link from "next/link"
import { Plus, Car, Calendar, TrendingUp } from "lucide-react"

export default function CustomerDashboard() {
  const { user, isLoading } = useAuth()
  const router = useRouter()
  const [userMotors, setUserMotors] = useState<Motor[]>([])
  const [userTestRequests, setUserTestRequests] = useState<TestRequest[]>([])
  const [userTestResults, setUserTestResults] = useState<TestResult[]>([])

  useEffect(() => {
    if (!isLoading && (!user || !isCustomer(user))) {
      router.push("/auth/login")
      return
    }

    if (user && hasPermission(user, Permission.VIEW_OWN_MOTORS)) {
      // Filter data for current user - only show their own data
      const motors = mockMotors.filter((motor) => motor.userId === user.id)
      const requests = mockTestRequests.filter((request) => request.userId === user.id)
      const results = mockTestResults.filter((result) => motors.some((motor) => motor.id === result.motorId))

      setUserMotors(motors)
      setUserTestRequests(requests)
      setUserTestResults(results)
    }
  }, [user, isLoading, router])

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (!user || !isCustomer(user)) {
    return null
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-100 text-green-800"
      case "in-progress":
        return "bg-blue-100 text-blue-800"
      case "scheduled":
        return "bg-yellow-100 text-yellow-800"
      case "pending":
        return "bg-gray-100 text-gray-800"
      case "cancelled":
        return "bg-red-100 text-red-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <span className="text-primary-foreground font-bold text-sm">DT</span>
              </div>
              <div>
                <h1 className="text-xl font-bold text-foreground">Customer Dashboard</h1>
                <p className="text-sm text-muted-foreground">Welcome back, {user.name}</p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Button variant="outline" asChild>
                <Link href="/dashboard/customer/profile">Profile</Link>
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  localStorage.removeItem("dyno-user")
                  router.push("/")
                }}
              >
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Stats Overview */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Motors</CardTitle>
              <Car className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{userMotors.length}</div>
              <p className="text-xs text-muted-foreground">Registered vehicles</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Test Requests</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{userTestRequests.length}</div>
              <p className="text-xs text-muted-foreground">Active requests</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Completed Tests</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{userTestResults.length}</div>
              <p className="text-xs text-muted-foreground">Performance reports</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Max Power</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {userTestResults.length > 0 ? formatPower(Math.max(...userTestResults.map((r) => r.maxPower))) : "N/A"}
              </div>
              <p className="text-xs text-muted-foreground">Highest recorded</p>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
              <CardDescription>Manage your motors and test requests</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button asChild className="w-full justify-start">
                <Link href="/dashboard/customer/motors/add">
                  <Plus className="mr-2 h-4 w-4" />
                  Add New Motor
                </Link>
              </Button>
              <Button variant="outline" asChild className="w-full justify-start bg-transparent">
                <Link href="/dashboard/customer/test-requests">
                  <Calendar className="mr-2 h-4 w-4" />
                  Request Dyno Test
                </Link>
              </Button>
              <Button variant="outline" asChild className="w-full justify-start bg-transparent">
                <Link href="/dashboard/customer/results">
                  <TrendingUp className="mr-2 h-4 w-4" />
                  View Test Results
                </Link>
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
              <CardDescription>Your latest test requests and results</CardDescription>
            </CardHeader>
            <CardContent>
              {userTestRequests.length === 0 && userTestResults.length === 0 ? (
                <p className="text-muted-foreground text-sm">No recent activity. Add a motor to get started!</p>
              ) : (
                <div className="space-y-3">
                  {userTestRequests.slice(0, 3).map((request) => {
                    const motor = userMotors.find((m) => m.id === request.motorId)
                    return (
                      <div key={request.id} className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium">
                            {motor?.brand} {motor?.model}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Test request - {formatDate(request.requestDate)}
                          </p>
                        </div>
                        <Badge className={getStatusColor(request.status)}>{request.status}</Badge>
                      </div>
                    )
                  })}
                  {userTestResults.slice(0, 2).map((result) => {
                    const motor = userMotors.find((m) => m.id === result.motorId)
                    return (
                      <div key={result.id} className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium">
                            {motor?.brand} {motor?.model}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {formatPower(result.maxPower)} / {formatTorque(result.maxTorque)}
                          </p>
                        </div>
                        <Badge className="bg-green-100 text-green-800">Completed</Badge>
                      </div>
                    )
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Motors Overview */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Your Motors</CardTitle>
                <CardDescription>Manage your registered vehicles</CardDescription>
              </div>
              <Button asChild>
                <Link href="/dashboard/customer/motors/add">
                  <Plus className="mr-2 h-4 w-4" />
                  Add Motor
                </Link>
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {userMotors.length === 0 ? (
              <div className="text-center py-8">
                <Car className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium text-foreground mb-2">No motors registered</h3>
                <p className="text-muted-foreground mb-4">Add your first motor to start requesting dyno tests</p>
                <Button asChild>
                  <Link href="/dashboard/customer/motors/add">Add Your First Motor</Link>
                </Button>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {userMotors.map((motor) => (
                  <Card key={motor.id} className="hover:shadow-md transition-shadow">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-lg">
                        {motor.brand} {motor.model}
                      </CardTitle>
                      <CardDescription>
                        {motor.year} • {motor.engineType}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Displacement:</span>
                        <span>{motor.displacement}L</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Fuel Type:</span>
                        <span className="capitalize">{motor.fuelType}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Transmission:</span>
                        <span className="capitalize">{motor.transmission}</span>
                      </div>
                      {motor.modifications && (
                        <div className="pt-2">
                          <p className="text-xs text-muted-foreground">Modifications:</p>
                          <p className="text-xs">{motor.modifications}</p>
                        </div>
                      )}
                      <div className="pt-3 flex space-x-2">
                        <Button size="sm" variant="outline" asChild className="flex-1 bg-transparent">
                          <Link href={`/dashboard/customer/motors/${motor.id}`}>View</Link>
                        </Button>
                        <Button size="sm" asChild className="flex-1">
                          <Link href={`/dashboard/customer/test-requests?motorId=${motor.id}`}>Request Test</Link>
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
