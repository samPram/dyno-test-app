"use client"

import { useAuth } from "@/contexts/auth-context"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { mockMotors, mockTestRequests, mockTestResults } from "@/lib/mock-data"
import { formatDate } from "@/lib/utils"
import type { Motor } from "@/lib/types"
import { Permission, hasPermission, isCustomer } from "@/lib/permissions"
import Link from "next/link"
import { ArrowLeft, Plus, Search, Edit, Trash2, Eye } from "lucide-react"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { toast } from "sonner"

export default function MotorsPage() {
  const { user, isLoading } = useAuth()
  const router = useRouter()
  const [motors, setMotors] = useState<Motor[]>([])
  const [filteredMotors, setFilteredMotors] = useState<Motor[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [filterType, setFilterType] = useState<string>("all")
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [motorToDelete, setMotorToDelete] = useState<Motor | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  useEffect(() => {
    if (!isLoading && (!user || !isCustomer(user))) {
      router.push("/auth/login")
      return
    }

    if (user && hasPermission(user, Permission.VIEW_OWN_MOTORS)) {
      // Filter motors for current user - customers can only see their own motors
      const userMotors = mockMotors.filter((motor) => motor.userId === user.id)
      setMotors(userMotors)
      setFilteredMotors(userMotors)
    }
  }, [user, isLoading, router])

  // Filter motors based on search query and motor type
  useEffect(() => {
    let filtered = motors

    if (searchQuery) {
      filtered = filtered.filter(motor => 
        motor.motorName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        motor.teamName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        motor.displacement.toString().includes(searchQuery)
      )
    }

    if (filterType !== "all") {
      filtered = filtered.filter(motor => motor.motorType === filterType)
    }

    setFilteredMotors(filtered)
  }, [motors, searchQuery, filterType])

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

  const getMotorTypeBadge = (type: string) => {
    return type === "4-stroke" 
      ? "bg-blue-100 text-blue-800" 
      : "bg-green-100 text-green-800"
  }

  const handleDeleteClick = (motor: Motor) => {
    setMotorToDelete(motor)
    setDeleteDialogOpen(true)
  }

  const handleDeleteMotor = async () => {
    if (!motorToDelete || !user) return

    setIsDeleting(true)

    try {
      // Check for dependencies - test requests or results
      const relatedTestRequests = mockTestRequests.filter(r => r.motorId === motorToDelete.id)
      const relatedTestResults = mockTestResults.filter(r => r.motorId === motorToDelete.id)

      if (relatedTestRequests.length > 0 || relatedTestResults.length > 0) {
        toast.error(`Cannot delete motor "${motorToDelete.motorName}"`, {
          description: `This motor has ${relatedTestRequests.length} test request(s) and ${relatedTestResults.length} test result(s). Please remove associated data first.`
        })
        setDeleteDialogOpen(false)
        setMotorToDelete(null)
        return
      }

      // Remove from mock data
      const motorIndex = mockMotors.findIndex(m => m.id === motorToDelete.id)
      if (motorIndex !== -1) {
        mockMotors.splice(motorIndex, 1)
      }

      // Update local state
      const updatedMotors = motors.filter(m => m.id !== motorToDelete.id)
      setMotors(updatedMotors)

      toast.success(`Motor "${motorToDelete.motorName}" deleted successfully`)
      setDeleteDialogOpen(false)
      setMotorToDelete(null)
    } catch (error) {
      toast.error("Failed to delete motor. Please try again.")
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Button variant="ghost" asChild>
                <Link href="/dashboard/customer">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back to Dashboard
                </Link>
              </Button>
              <div>
                <h1 className="text-xl font-bold text-foreground">My Motors</h1>
                <p className="text-sm text-muted-foreground">Manage your registered motors</p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Button asChild>
                <Link href="/dashboard/customer/motors/add">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Motor
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Filters */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Filter Motors</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-4">
              <div>
                <Label htmlFor="search">Search Motors</Label>
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="search"
                    placeholder="Search by name, team, or CC..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-9"
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="type">Filter by Type</Label>
                <Select value={filterType} onValueChange={setFilterType}>
                  <SelectTrigger id="type">
                    <SelectValue placeholder="All Types" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    <SelectItem value="4-stroke">4-tak (Four Stroke)</SelectItem>
                    <SelectItem value="2-stroke">2-tak (Two Stroke)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-end">
                <Button 
                  variant="outline" 
                  onClick={() => {
                    setSearchQuery("")
                    setFilterType("all")
                  }}
                >
                  Clear Filters
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Motors List */}
        <Card>
          <CardHeader>
            <CardTitle>Motors ({filteredMotors.length})</CardTitle>
            <CardDescription>
              {filteredMotors.length === 0 && motors.length === 0
                ? "You haven't registered any motors yet. Add your first motor to get started."
                : `Showing ${filteredMotors.length} of ${motors.length} motors`}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {filteredMotors.length === 0 && motors.length === 0 ? (
              <div className="text-center py-8">
                <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                  <Plus className="w-8 h-8 text-muted-foreground" />
                </div>
                <h3 className="text-lg font-medium mb-2">No motors registered</h3>
                <p className="text-muted-foreground mb-4">
                  Register your first motor to start dyno testing.
                </p>
                <Button asChild>
                  <Link href="/dashboard/customer/motors/add">
                    <Plus className="w-4 h-4 mr-2" />
                    Add Your First Motor
                  </Link>
                </Button>
              </div>
            ) : filteredMotors.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-muted-foreground">No motors match your search criteria.</p>
                <Button 
                  variant="outline" 
                  className="mt-2"
                  onClick={() => {
                    setSearchQuery("")
                    setFilterType("all")
                  }}
                >
                  Clear Filters
                </Button>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Motor Name</TableHead>
                    <TableHead>Team/Owner</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>CC</TableHead>
                    <TableHead>Created</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredMotors.map((motor) => (
                    <TableRow key={motor.id}>
                      <TableCell>
                        <div className="font-medium">{motor.motorName}</div>
                      </TableCell>
                      <TableCell>{motor.teamName}</TableCell>
                      <TableCell>
                        <Badge className={getMotorTypeBadge(motor.motorType)}>
                          {motor.motorType === "4-stroke" ? "4-tak" : "2-tak"}
                        </Badge>
                      </TableCell>
                      <TableCell>{motor.displacement} CC</TableCell>
                      <TableCell>{formatDate(motor.createdAt)}</TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            asChild
                          >
                            <Link href={`/dashboard/customer/motors/${motor.id}`}>
                              <Eye className="w-4 h-4" />
                            </Link>
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            asChild
                          >
                            <Link href={`/dashboard/customer/motors/${motor.id}/edit`}>
                              <Edit className="w-4 h-4" />
                            </Link>
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-red-600 hover:text-red-700"
                            onClick={() => handleDeleteClick(motor)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        {/* Delete Confirmation Dialog */}
        <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Delete Motor</DialogTitle>
              <DialogDescription>
                Are you sure you want to delete "{motorToDelete?.motorName}"? This action cannot be undone.
              </DialogDescription>
            </DialogHeader>
            {motorToDelete && (
              <div className="py-4">
                <div className="bg-muted rounded-lg p-4">
                  <h4 className="font-medium mb-2">Motor Details:</h4>
                  <ul className="text-sm space-y-1">
                    <li><strong>Name:</strong> {motorToDelete.motorName}</li>
                    <li><strong>Team/Owner:</strong> {motorToDelete.teamName}</li>
                    <li><strong>Type:</strong> {motorToDelete.motorType === "4-stroke" ? "4-tak" : "2-tak"}</li>
                    <li><strong>CC:</strong> {motorToDelete.displacement} CC</li>
                  </ul>
                </div>
                <div className="mt-3 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <p className="text-sm text-yellow-800">
                    <strong>Warning:</strong> Deletion will be prevented if this motor has any test requests or results.
                  </p>
                </div>
              </div>
            )}
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => {
                  setDeleteDialogOpen(false)
                  setMotorToDelete(null)
                }}
                disabled={isDeleting}
              >
                Cancel
              </Button>
              <Button
                variant="destructive"
                onClick={handleDeleteMotor}
                disabled={isDeleting}
              >
                {isDeleting ? "Deleting..." : "Delete Motor"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  )
}