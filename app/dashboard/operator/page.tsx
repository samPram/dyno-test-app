"use client"

import { useAuth } from "@/contexts/auth-context"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { mockUsers, mockMotors, mockTestRequests, mockTestResults } from "@/lib/mock-data"
import { formatDate } from "@/lib/utils"
import type { TestRequest, Motor, TestResult } from "@/lib/types"
import Link from "next/link"
import { Play, Pause, CheckCircle, Clock, Car, TrendingUp, Settings } from "lucide-react"

export default function OperatorDashboard() {
  const { user, isLoading } = useAuth()
  const router = useRouter()
  const [activeTests, setActiveTests] = useState<TestRequest[]>([])
  const [scheduledTests, setScheduledTests] = useState<TestRequest[]>([])
  const [completedTests, setCompletedTests] = useState<TestResult[]>([])
  const [operatorStats, setOperatorStats] = useState({
    testsToday: 0,
    testsThisWeek: 0,
    totalCompleted: 0,
    avgDuration: 0
  })

  useEffect(() => {
    if (!isLoading && (!user || user.role !== "operator")) {
      router.push("/auth/login")
      return
    }

    if (user) {
      // Filter test requests for operator
      const active = mockTestRequests.filter(request => request.status === "in-progress")
      const scheduled = mockTestRequests.filter(request => request.status === "scheduled")
      
      // Filter completed tests by this operator
      const completed = mockTestResults.filter(result => result.operatorId === user.id)
      
      setActiveTests(active)
      setScheduledTests(scheduled)
      setCompletedTests(completed)
      
      // Calculate stats
      const today = new Date().toDateString()
      const thisWeek = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
      
      const testsToday = completed.filter(test => 
        new Date(test.testDate).toDateString() === today
      ).length
      
      const testsThisWeek = completed.filter(test => 
        new Date(test.testDate) >= thisWeek
      ).length
      
      const avgDuration = completed.length > 0 
        ? completed.reduce((sum, test) => sum + test.testDuration, 0) / completed.length 
        : 0

      setOperatorStats({
        testsToday,
        testsThisWeek,
        totalCompleted: completed.length,
        avgDuration: Math.round(avgDuration)
      })
    }
  }, [user, isLoading, router])

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (!user || user.role !== "operator") {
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
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getMotorInfo = (motorId: string) => {
    return mockMotors.find(motor => motor.id === motorId)
  }

  const getUserInfo = (userId: string) => {
    return mockUsers.find(user => user.id === userId)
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
                <h1 className="text-xl font-bold text-foreground">Operator Dashboard</h1>
                <p className="text-sm text-muted-foreground">Welcome back, {user.name}</p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Button variant="outline" asChild>
                <Link href="/dashboard/operator/settings">
                  <Settings className="w-4 h-4 mr-2" />
                  Settings
                </Link>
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
              <CardTitle className="text-sm font-medium">Tests Today</CardTitle>
              <CheckCircle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{operatorStats.testsToday}</div>
              <p className="text-xs text-muted-foreground">Completed today</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">This Week</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{operatorStats.testsThisWeek}</div>
              <p className="text-xs text-muted-foreground">Tests this week</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Completed</CardTitle>
              <Car className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{operatorStats.totalCompleted}</div>
              <p className="text-xs text-muted-foreground">All time tests</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Avg Duration</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{operatorStats.avgDuration}m</div>
              <p className="text-xs text-muted-foreground">Average test time</p>
            </CardContent>
          </Card>
        </div>

        {/* Active Tests */}
        {activeTests.length > 0 && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Play className="w-5 h-5 text-blue-600" />
                Active Tests
              </CardTitle>
              <CardDescription>Tests currently in progress</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Customer</TableHead>
                    <TableHead>Motor</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Started</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {activeTests.map((test) => {
                    const motor = getMotorInfo(test.motorId)
                    const customer = getUserInfo(test.userId)
                    return (
                      <TableRow key={test.id}>
                        <TableCell>{customer?.name || "Unknown"}</TableCell>
                        <TableCell>
                          <div>
                            <div className="font-medium">{motor?.motorName}</div>
                            <div className="text-sm text-muted-foreground">{motor?.teamName}</div>
                          </div>
                        </TableCell>
                        <TableCell>{motor?.motorType} - {motor?.displacement}cc</TableCell>
                        <TableCell>{formatDate(test.scheduledDate || test.createdAt)}</TableCell>
                        <TableCell>
                          <Button size="sm">Continue Test</Button>
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        )}

        {/* Scheduled Tests */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-yellow-600" />
              Scheduled Tests
            </CardTitle>
            <CardDescription>Upcoming dyno tests</CardDescription>
          </CardHeader>
          <CardContent>
            {scheduledTests.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No scheduled tests at the moment
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Customer</TableHead>
                    <TableHead>Motor</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Scheduled Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {scheduledTests.map((test) => {
                    const motor = getMotorInfo(test.motorId)
                    const customer = getUserInfo(test.userId)
                    return (
                      <TableRow key={test.id}>
                        <TableCell>{customer?.name || "Unknown"}</TableCell>
                        <TableCell>
                          <div>
                            <div className="font-medium">{motor?.motorName}</div>
                            <div className="text-sm text-muted-foreground">{motor?.teamName}</div>
                          </div>
                        </TableCell>
                        <TableCell>{motor?.motorType} - {motor?.displacement}cc</TableCell>
                        <TableCell>{formatDate(test.scheduledDate || test.createdAt)}</TableCell>
                        <TableCell>
                          <Badge className={getStatusColor(test.status)}>
                            {test.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Button size="sm">Start Test</Button>
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        {/* Recent Completed Tests */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-green-600" />
              Recent Completed Tests
            </CardTitle>
            <CardDescription>Your recently completed dyno tests</CardDescription>
          </CardHeader>
          <CardContent>
            {completedTests.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No completed tests yet
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Motor</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Test Date</TableHead>
                    <TableHead>Max Power</TableHead>
                    <TableHead>Max Torque</TableHead>
                    <TableHead>Duration</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {completedTests.slice(0, 5).map((result) => {
                    const motor = getMotorInfo(result.motorId)
                    const customer = getUserInfo(mockTestRequests.find(req => req.id === result.testRequestId)?.userId || "")
                    return (
                      <TableRow key={result.id}>
                        <TableCell>
                          <div>
                            <div className="font-medium">{motor?.motorName}</div>
                            <div className="text-sm text-muted-foreground">{motor?.teamName}</div>
                          </div>
                        </TableCell>
                        <TableCell>{customer?.name || "Unknown"}</TableCell>
                        <TableCell>{formatDate(result.testDate)}</TableCell>
                        <TableCell>{result.maxPower} HP</TableCell>
                        <TableCell>{result.maxTorque} Nm</TableCell>
                        <TableCell>{result.testDuration}m</TableCell>
                        <TableCell>
                          <Button variant="outline" size="sm">View Report</Button>
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}