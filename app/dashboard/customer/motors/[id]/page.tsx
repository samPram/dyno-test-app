"use client"

import { useAuth } from "@/contexts/auth-context"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { mockMotors, mockTestRequests, mockTestResults } from "@/lib/mock-data"
import { formatDate, formatPower, formatTorque } from "@/lib/utils"
import type { Motor, TestRequest, TestResult } from "@/lib/types"
import { Permission, hasPermission, isCustomer } from "@/lib/permissions"
import Link from "next/link"
import { ArrowLeft, Edit, Trash2, Calendar, TrendingUp, Settings } from "lucide-react"

interface MotorDetailsPageProps {
  params: {
    id: string
  }
}

export default function MotorDetailsPage({ params }: MotorDetailsPageProps) {
  const { user, isLoading } = useAuth()
  const router = useRouter()
  const [motor, setMotor] = useState<Motor | null>(null)
  const [testRequests, setTestRequests] = useState<TestRequest[]>([])
  const [testResults, setTestResults] = useState<TestResult[]>([])
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
    if (!isLoading && (!user || !isCustomer(user))) {
      router.push("/auth/login")
      return
    }

    if (user && hasPermission(user, Permission.VIEW_OWN_MOTORS)) {
      // Find the motor by ID and check ownership
      const foundMotor = mockMotors.find(m => m.id === params.id && m.userId === user.id)
      
      if (!foundMotor) {
        setNotFound(true)
        return
      }

      setMotor(foundMotor)

      // Get test requests for this motor
      const requests = mockTestRequests.filter(r => r.motorId === params.id)
      setTestRequests(requests)

      // Get test results for this motor
      const results = mockTestResults.filter(r => r.motorId === params.id)
      setTestResults(results)
    }
  }, [user, isLoading, router, params.id])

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

  if (notFound) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="w-96">
          <CardHeader>
            <CardTitle>Motor Not Found</CardTitle>
            <CardDescription>The motor you're looking for doesn't exist or you don't have permission to view it.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild>
              <Link href="/dashboard/customer/motors">Back to Motors</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (!motor) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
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

  const getMotorTypeBadge = (type: string) => {
    return type === "4-stroke" 
      ? "bg-blue-100 text-blue-800" 
      : "bg-green-100 text-green-800"
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Button variant="ghost" asChild>
                <Link href="/dashboard/customer/motors">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back to Motors
                </Link>
              </Button>
              <div>
                <h1 className="text-xl font-bold text-foreground">{motor.motorName}</h1>
                <p className="text-sm text-muted-foreground">Motor details and history</p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Button variant="outline" asChild>
                <Link href={`/dashboard/customer/motors/${motor.id}/edit`}>
                  <Edit className="w-4 h-4 mr-2" />
                  Edit Motor
                </Link>
              </Button>
              <Button variant="outline" className="text-red-600 hover:text-red-700">
                <Trash2 className="w-4 h-4 mr-2" />
                Delete Motor
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Motor Information */}
          <div className="lg:col-span-2">
            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Settings className="w-5 h-5 mr-2" />
                  Motor Specifications
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-medium mb-3">Basic Information</h4>
                    <dl className="space-y-2">
                      <div>
                        <dt className="text-sm text-muted-foreground">Motor Name</dt>
                        <dd className="font-medium">{motor.motorName}</dd>
                      </div>
                      <div>
                        <dt className="text-sm text-muted-foreground">Team/Owner</dt>
                        <dd className="font-medium">{motor.teamName}</dd>
                      </div>
                      <div>
                        <dt className="text-sm text-muted-foreground">Motor Type</dt>
                        <dd>
                          <Badge className={getMotorTypeBadge(motor.motorType)}>
                            {motor.motorType === "4-stroke" ? "4-tak (Four Stroke)" : "2-tak (Two Stroke)"}
                          </Badge>
                        </dd>
                      </div>
                      <div>
                        <dt className="text-sm text-muted-foreground">Displacement</dt>
                        <dd className="font-medium">{motor.displacement} CC</dd>
                      </div>
                    </dl>
                  </div>
                  <div>
                    <h4 className="font-medium mb-3">Registration Details</h4>
                    <dl className="space-y-2">
                      <div>
                        <dt className="text-sm text-muted-foreground">Created</dt>
                        <dd className="font-medium">{formatDate(motor.createdAt)}</dd>
                      </div>
                      <div>
                        <dt className="text-sm text-muted-foreground">Last Updated</dt>
                        <dd className="font-medium">{formatDate(motor.updatedAt)}</dd>
                      </div>
                      <div>
                        <dt className="text-sm text-muted-foreground">Total Tests</dt>
                        <dd className="font-medium">{testResults.length}</dd>
                      </div>
                      <div>
                        <dt className="text-sm text-muted-foreground">Pending Requests</dt>
                        <dd className="font-medium">{testRequests.filter(r => r.status === "pending").length}</dd>
                      </div>
                    </dl>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Test History */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <TrendingUp className="w-5 h-5 mr-2" />
                  Test History
                </CardTitle>
                <CardDescription>
                  Previous dyno test results for this motor
                </CardDescription>
              </CardHeader>
              <CardContent>
                {testResults.length === 0 ? (
                  <div className="text-center py-8">
                    <TrendingUp className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                    <h4 className="font-medium mb-2">No test results yet</h4>
                    <p className="text-muted-foreground mb-4">
                      This motor hasn't been tested yet. Request a dyno test to see performance data.
                    </p>
                    <Button asChild>
                      <Link href="/dashboard/customer/test-requests/new">Request Test</Link>
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {testResults.map((result) => (
                      <Card key={result.id}>
                        <CardContent className="pt-4">
                          <div className="flex justify-between items-start mb-2">
                            <div>
                              <p className="font-medium">Test #{result.id}</p>
                              <p className="text-sm text-muted-foreground">
                                {formatDate(result.testDate)}
                              </p>
                            </div>
                            <Badge className={getStatusColor(result.status)}>
                              {result.status}
                            </Badge>
                          </div>
                          <div className="grid grid-cols-3 gap-4 mt-4">
                            <div>
                              <p className="text-sm text-muted-foreground">Max Power</p>
                              <p className="font-medium">{formatPower(result.maxPower)}</p>
                            </div>
                            <div>
                              <p className="text-sm text-muted-foreground">Max Torque</p>
                              <p className="font-medium">{formatTorque(result.maxTorque)}</p>
                            </div>
                            <div>
                              <p className="text-sm text-muted-foreground">Max RPM</p>
                              <p className="font-medium">{result.maxRpm.toLocaleString()}</p>
                            </div>
                          </div>
                          {result.notes && (
                            <div className="mt-3">
                              <p className="text-sm text-muted-foreground">Notes</p>
                              <p className="text-sm">{result.notes}</p>
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Test Requests Sidebar */}
          <div>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Calendar className="w-5 h-5 mr-2" />
                  Test Requests
                </CardTitle>
                <CardDescription>
                  Active and scheduled test requests
                </CardDescription>
              </CardHeader>
              <CardContent>
                {testRequests.length === 0 ? (
                  <div className="text-center py-6">
                    <Calendar className="w-8 h-8 text-muted-foreground mx-auto mb-3" />
                    <p className="text-sm text-muted-foreground mb-3">
                      No test requests for this motor
                    </p>
                    <Button size="sm" asChild>
                      <Link href="/dashboard/customer/test-requests/new">
                        Request Test
                      </Link>
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {testRequests.map((request) => (
                      <div key={request.id} className="border rounded-lg p-3">
                        <div className="flex justify-between items-start mb-2">
                          <p className="font-medium text-sm">Request #{request.id}</p>
                          <Badge className={getStatusColor(request.status)} size="sm">
                            {request.status}
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          Requested: {formatDate(request.requestedDate)}
                        </p>
                        {request.scheduledDate && (
                          <p className="text-xs text-muted-foreground">
                            Scheduled: {formatDate(request.scheduledDate)}
                          </p>
                        )}
                        {request.notes && (
                          <p className="text-xs mt-2">{request.notes}</p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}