"use client"

import { useAuth } from "@/contexts/auth-context"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { mockUsers, mockTestResults } from "@/lib/mock-data"
import { formatDate } from "@/lib/utils"
import Link from "next/link"
import { Users, Shield, Database, Settings, Activity, AlertTriangle } from "lucide-react"

export default function SuperAdminDashboard() {
  const { user, isLoading } = useAuth()
  const router = useRouter()
  const [systemStats, setSystemStats] = useState({
    totalUsers: 0,
    adminUsers: 0,
    operatorUsers: 0,
    customerUsers: 0,
    systemHealth: "healthy",
    databaseSize: "2.4 GB",
    activeConnections: 45,
  })

  useEffect(() => {
    if (!isLoading && (!user || user.role !== "superadmin")) {
      router.push("/auth/login")
      return
    }

    // Calculate system statistics
    const totalUsers = mockUsers.length
    const adminUsers = mockUsers.filter((u) => u.role === "admin" || u.role === "superadmin").length
    const operatorUsers = mockUsers.filter((u) => u.role === "operator").length
    const customerUsers = mockUsers.filter((u) => u.role === "customer").length

    setSystemStats({
      totalUsers,
      adminUsers,
      operatorUsers,
      customerUsers,
      systemHealth: "healthy",
      databaseSize: "2.4 GB",
      activeConnections: 45,
    })
  }, [user, isLoading, router])

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (!user || user.role !== "superadmin") {
    return null
  }

  const adminUsers = mockUsers.filter((u) => u.role === "admin" || u.role === "superadmin")
  const operatorUsers = mockUsers.filter((u) => u.role === "operator")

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
                <h1 className="text-xl font-bold text-foreground">Super Admin Dashboard</h1>
                <p className="text-sm text-muted-foreground">System administration and configuration</p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Button variant="outline" asChild>
                <Link href="/dashboard/admin">Admin Panel</Link>
              </Button>
              <Button variant="outline" asChild>
                <Link href="/dashboard/superadmin/settings">System Settings</Link>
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
        {/* System Health Overview */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">System Health</CardTitle>
              <Activity className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">Healthy</div>
              <p className="text-xs text-muted-foreground">All systems operational</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Database Size</CardTitle>
              <Database className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{systemStats.databaseSize}</div>
              <p className="text-xs text-muted-foreground">Storage used</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Connections</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{systemStats.activeConnections}</div>
              <p className="text-xs text-muted-foreground">Current sessions</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Users</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{systemStats.totalUsers}</div>
              <p className="text-xs text-muted-foreground">All roles</p>
            </CardContent>
          </Card>
        </div>

        {/* User Role Distribution */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader>
              <CardTitle>Admin Users</CardTitle>
              <CardDescription>System administrators and super admins</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold mb-4">{systemStats.adminUsers}</div>
              <Button asChild className="w-full">
                <Link href="/dashboard/superadmin/admins">
                  <Shield className="mr-2 h-4 w-4" />
                  Manage Admins
                </Link>
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Operators</CardTitle>
              <CardDescription>Dyno test operators and technicians</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold mb-4">{systemStats.operatorUsers}</div>
              <Button asChild className="w-full">
                <Link href="/dashboard/superadmin/operators">
                  <Users className="mr-2 h-4 w-4" />
                  Manage Operators
                </Link>
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Customers</CardTitle>
              <CardDescription>End users requesting dyno services</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold mb-4">{systemStats.customerUsers}</div>
              <Button asChild className="w-full">
                <Link href="/dashboard/superadmin/customers">
                  <Users className="mr-2 h-4 w-4" />
                  Manage Customers
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* System Management */}
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <Card>
            <CardHeader>
              <CardTitle>System Configuration</CardTitle>
              <CardDescription>Platform settings and configuration management</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button asChild className="w-full justify-start">
                <Link href="/dashboard/superadmin/settings">
                  <Settings className="mr-2 h-4 w-4" />
                  System Settings
                </Link>
              </Button>
              <Button variant="outline" asChild className="w-full justify-start bg-transparent">
                <Link href="/dashboard/superadmin/backup">
                  <Database className="mr-2 h-4 w-4" />
                  Database Backup
                </Link>
              </Button>
              <Button variant="outline" asChild className="w-full justify-start bg-transparent">
                <Link href="/dashboard/superadmin/logs">
                  <Activity className="mr-2 h-4 w-4" />
                  System Logs
                </Link>
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Security & Monitoring</CardTitle>
              <CardDescription>Security settings and system monitoring</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button asChild className="w-full justify-start">
                <Link href="/dashboard/superadmin/security">
                  <Shield className="mr-2 h-4 w-4" />
                  Security Settings
                </Link>
              </Button>
              <Button variant="outline" asChild className="w-full justify-start bg-transparent">
                <Link href="/dashboard/superadmin/monitoring">
                  <Activity className="mr-2 h-4 w-4" />
                  System Monitoring
                </Link>
              </Button>
              <Button variant="outline" asChild className="w-full justify-start bg-transparent">
                <Link href="/dashboard/superadmin/alerts">
                  <AlertTriangle className="mr-2 h-4 w-4" />
                  Alert Management
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Staff Management Tables */}
        <div className="grid md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Admin Staff</CardTitle>
              <CardDescription>System administrators and their access levels</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Last Login</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {adminUsers.map((admin) => (
                    <TableRow key={admin.id}>
                      <TableCell className="font-medium">{admin.name}</TableCell>
                      <TableCell>
                        <Badge variant={admin.role === "superadmin" ? "default" : "secondary"}>
                          {admin.role === "superadmin" ? "Super Admin" : "Admin"}
                        </Badge>
                      </TableCell>
                      <TableCell>{formatDate(admin.updatedAt)}</TableCell>
                      <TableCell>
                        <Badge className="bg-green-100 text-green-800">Active</Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Operators</CardTitle>
              <CardDescription>Dyno test operators and technicians</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Tests Completed</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {operatorUsers.map((operator) => {
                    const testsCompleted = mockTestResults.filter((r) => r.operatorId === operator.id).length
                    return (
                      <TableRow key={operator.id}>
                        <TableCell className="font-medium">{operator.name}</TableCell>
                        <TableCell>{operator.email}</TableCell>
                        <TableCell>{testsCompleted}</TableCell>
                        <TableCell>
                          <Badge className="bg-green-100 text-green-800">Active</Badge>
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
