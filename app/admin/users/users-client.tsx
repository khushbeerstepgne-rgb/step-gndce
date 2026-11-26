"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Plus,
  Search,
  Shield,
  KeyRound,
  Trash2,
  Edit,
  MoreHorizontal,
  CheckCircle2,
  Lock,
  UserCheck,
  ShieldAlert,
  Loader2,
} from "lucide-react"
import { toast } from "sonner"
import { UserRole } from "@prisma/client"
import {
  createAdminUser,
  updateAdminUser,
  resetUserPassword,
  changeOwnPassword,
  updateOwnProfile,
  deleteAdminUser,
} from "@/app/actions/users"
import { useRouter } from "next/navigation"

export interface AdminUserItem {
  id: string
  name: string
  email: string
  role: UserRole
  createdAt: Date | string
  updatedAt: Date | string
}

interface UsersClientProps {
  initialUsers: AdminUserItem[]
  currentUser: {
    id: string
    name?: string | null
    email?: string | null
    role: UserRole
  }
}

export function UsersClient({ initialUsers, currentUser }: UsersClientProps) {
  const router = useRouter()
  const isSuperAdmin = currentUser.role === "SUPER_ADMIN"

  // Search & Filter State
  const [search, setSearch] = useState("")
  const [roleFilter, setRoleFilter] = useState<string>("ALL")

  // Modal States
  const [isAddUserOpen, setIsAddUserOpen] = useState(false)
  const [editingUser, setEditingUser] = useState<AdminUserItem | null>(null)
  const [resettingUser, setResettingUser] = useState<AdminUserItem | null>(null)

  // Loading States
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Add User Form State
  const [newUserData, setNewUserData] = useState({
    name: "",
    email: "",
    password: "",
    role: "CONTENT_EDITOR" as UserRole,
  })

  // Edit User Form State
  const [editUserData, setEditUserData] = useState({
    name: "",
    email: "",
    role: "CONTENT_EDITOR" as UserRole,
  })

  // Reset Password State
  const [newPasswordForUser, setNewPasswordForUser] = useState("")

  // Own Password Form State
  const [ownPasswordData, setOwnPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  })

  // Own Profile Form State
  const [ownProfileData, setOwnProfileData] = useState({
    name: currentUser.name || "",
    email: currentUser.email || "",
  })

  // Filtered Users
  const filteredUsers = initialUsers.filter((u) => {
    const matchesSearch =
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase())
    const matchesRole = roleFilter === "ALL" || u.role === roleFilter
    return matchesSearch && matchesRole
  })

  // Handlers for Super Admin
  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    const res = await createAdminUser(newUserData)
    setIsSubmitting(false)

    if (res.error) {
      toast.error(res.error)
    } else {
      toast.success(`Account for ${newUserData.name} created successfully!`)
      setIsAddUserOpen(false)
      setNewUserData({ name: "", email: "", password: "", role: "CONTENT_EDITOR" })
      router.refresh()
    }
  }

  const handleUpdateUser = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingUser) return
    setIsSubmitting(true)
    const res = await updateAdminUser(editingUser.id, editUserData)
    setIsSubmitting(false)

    if (res.error) {
      toast.error(res.error)
    } else {
      toast.success("User updated successfully!")
      setEditingUser(null)
      router.refresh()
    }
  }

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!resettingUser) return
    setIsSubmitting(true)
    const res = await resetUserPassword(resettingUser.id, newPasswordForUser)
    setIsSubmitting(false)

    if (res.error) {
      toast.error(res.error)
    } else {
      toast.success(`Password for ${resettingUser.name} updated successfully!`)
      setResettingUser(null)
      setNewPasswordForUser("")
    }
  }

  const handleDeleteUser = async (user: AdminUserItem) => {
    if (!confirm(`Are you sure you want to permanently delete the account for "${user.name}"?`)) {
      return
    }
    const res = await deleteAdminUser(user.id)
    if (res.error) {
      toast.error(res.error)
    } else {
      toast.success("Account deleted successfully.")
      router.refresh()
    }
  }

  // Handlers for Any User (Personal Account)
  const handleChangeOwnPassword = async (e: React.FormEvent) => {
    e.preventDefault()
    if (ownPasswordData.newPassword !== ownPasswordData.confirmPassword) {
      toast.error("New password and confirm password do not match.")
      return
    }
    setIsSubmitting(true)
    const res = await changeOwnPassword({
      currentPassword: ownPasswordData.currentPassword,
      newPassword: ownPasswordData.newPassword,
    })
    setIsSubmitting(false)

    if (res.error) {
      toast.error(res.error)
    } else {
      toast.success("Your password has been changed successfully!")
      setOwnPasswordData({ currentPassword: "", newPassword: "", confirmPassword: "" })
    }
  }

  const handleUpdateOwnProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    const res = await updateOwnProfile(ownProfileData)
    setIsSubmitting(false)

    if (res.error) {
      toast.error(res.error)
    } else {
      toast.success("Profile details updated successfully!")
      router.refresh()
    }
  }

  const getRoleBadge = (role: UserRole) => {
    switch (role) {
      case "SUPER_ADMIN":
        return <Badge className="bg-purple-600 hover:bg-purple-700 text-white gap-1"><Shield className="w-3 h-3" /> Super Admin</Badge>
      case "ACADEMIC_STAFF":
        return <Badge className="bg-blue-600 hover:bg-blue-700 text-white gap-1"><UserCheck className="w-3 h-3" /> Academic Staff</Badge>
      case "CONTENT_EDITOR":
      default:
        return <Badge variant="secondary" className="gap-1">Content Editor</Badge>
    }
  }

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Admin Accounts & Security</h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Manage admin users, assign system roles, and control account security credentials.
          </p>
        </div>
        {isSuperAdmin && (
          <Button onClick={() => setIsAddUserOpen(true)} className="gap-2 shrink-0">
            <Plus className="w-4 h-4" /> Add Admin User
          </Button>
        )}
      </div>

      {/* Main Tabs */}
      <Tabs defaultValue={isSuperAdmin ? "users" : "my-account"} className="w-full">
        <TabsList className="grid w-full sm:w-[420px] grid-cols-2">
          <TabsTrigger value="users">Manage Accounts</TabsTrigger>
          <TabsTrigger value="my-account">My Account & Password</TabsTrigger>
        </TabsList>

        {/* TAB 1: ACCOUNTS LISTING (SUPER ADMIN) */}
        <TabsContent value="users" className="space-y-6 mt-6">
          {!isSuperAdmin ? (
            <Card className="border-amber-200 bg-amber-500/10">
              <CardContent className="pt-6 flex items-start gap-3">
                <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-semibold text-amber-900 dark:text-amber-200">Restricted Section</h4>
                  <p className="text-sm text-amber-800 dark:text-amber-300 mt-1">
                    Only users with the <span className="font-bold">SUPER_ADMIN</span> role can manage or reset credentials for other admin accounts. You can update your own password and profile under the &ldquo;My Account &amp; Password&rdquo; tab.
                  </p>
                </div>
              </CardContent>
            </Card>
          ) : (
            <>
              {/* Quick Stats */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-xs uppercase tracking-wider text-muted-foreground">Total Accounts</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{initialUsers.length}</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-xs uppercase tracking-wider text-muted-foreground">Super Admins</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-purple-600">
                      {initialUsers.filter((u) => u.role === "SUPER_ADMIN").length}
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-xs uppercase tracking-wider text-muted-foreground">Staff & Editors</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-blue-600">
                      {initialUsers.filter((u) => u.role !== "SUPER_ADMIN").length}
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Filters & Search */}
              <Card>
                <CardHeader className="pb-3">
                  <div className="flex flex-col md:flex-row gap-4 justify-between items-start md:items-center">
                    <div className="relative w-full md:w-80">
                      <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                      <Input
                        placeholder="Search by name or email..."
                        className="pl-9"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                      />
                    </div>
                    <div className="flex items-center gap-2 w-full md:w-auto">
                      <span className="text-xs font-medium text-muted-foreground whitespace-nowrap">Filter Role:</span>
                      <Select value={roleFilter} onValueChange={setRoleFilter}>
                        <SelectTrigger className="w-[180px]">
                          <SelectValue placeholder="All Roles" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="ALL">All Roles</SelectItem>
                          <SelectItem value="SUPER_ADMIN">Super Admin</SelectItem>
                          <SelectItem value="ACADEMIC_STAFF">Academic Staff</SelectItem>
                          <SelectItem value="CONTENT_EDITOR">Content Editor</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="p-0">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>User / Admin</TableHead>
                        <TableHead>Email Address</TableHead>
                        <TableHead>Assigned Role</TableHead>
                        <TableHead>Created</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredUsers.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                            No admin users found matching the search criteria.
                          </TableCell>
                        </TableRow>
                      ) : (
                        filteredUsers.map((user) => (
                          <TableRow key={user.id}>
                            <TableCell className="font-semibold">
                              <div className="flex items-center gap-2">
                                <span>{user.name}</span>
                                {user.id === currentUser.id && (
                                  <Badge variant="outline" className="text-[10px] uppercase font-mono border-primary text-primary">
                                    You
                                  </Badge>
                                )}
                              </div>
                            </TableCell>
                            <TableCell className="text-sm font-mono text-muted-foreground">{user.email}</TableCell>
                            <TableCell>{getRoleBadge(user.role)}</TableCell>
                            <TableCell className="text-xs text-muted-foreground">
                              {new Date(user.createdAt).toLocaleDateString()}
                            </TableCell>
                            <TableCell className="text-right">
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button variant="ghost" size="icon" className="h-8 w-8">
                                    <MoreHorizontal className="h-4 w-4" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                  <DropdownMenuItem
                                    onClick={() => {
                                      setEditingUser(user)
                                      setEditUserData({
                                        name: user.name,
                                        email: user.email,
                                        role: user.role,
                                      })
                                    }}
                                  >
                                    <Edit className="w-4 h-4 mr-2" /> Edit Details & Role
                                  </DropdownMenuItem>

                                  <DropdownMenuItem
                                    onClick={() => {
                                      setResettingUser(user)
                                      setNewPasswordForUser("")
                                    }}
                                  >
                                    <KeyRound className="w-4 h-4 mr-2" /> Reset Password
                                  </DropdownMenuItem>

                                  <DropdownMenuSeparator />

                                  <DropdownMenuItem
                                    disabled={user.id === currentUser.id}
                                    onClick={() => handleDeleteUser(user)}
                                    className="text-destructive focus:text-destructive"
                                  >
                                    <Trash2 className="w-4 h-4 mr-2" /> Delete Account
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </>
          )}
        </TabsContent>

        {/* TAB 2: PERSONAL ACCOUNT & PASSWORD MANAGEMENT */}
        <TabsContent value="my-account" className="space-y-6 mt-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Change Password Card */}
            <Card className="border-2 shadow-xs">
              <CardHeader>
                <div className="flex items-center gap-2">
                  <KeyRound className="w-5 h-5 text-primary" />
                  <CardTitle className="text-xl">Update Your Password</CardTitle>
                </div>
                <CardDescription>
                  Keep your account secure by using a strong, unique password.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleChangeOwnPassword} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="curr-pass">Current Password *</Label>
                    <Input
                      id="curr-pass"
                      type="password"
                      placeholder="••••••••"
                      value={ownPasswordData.currentPassword}
                      onChange={(e) =>
                        setOwnPasswordData({ ...ownPasswordData, currentPassword: e.target.value })
                      }
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="new-pass">New Password *</Label>
                    <Input
                      id="new-pass"
                      type="password"
                      placeholder="At least 6 characters"
                      value={ownPasswordData.newPassword}
                      onChange={(e) =>
                        setOwnPasswordData({ ...ownPasswordData, newPassword: e.target.value })
                      }
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="conf-pass">Confirm New Password *</Label>
                    <Input
                      id="conf-pass"
                      type="password"
                      placeholder="Repeat new password"
                      value={ownPasswordData.confirmPassword}
                      onChange={(e) =>
                        setOwnPasswordData({ ...ownPasswordData, confirmPassword: e.target.value })
                      }
                      required
                    />
                  </div>

                  <Button type="submit" disabled={isSubmitting} className="w-full gap-2 mt-2">
                    {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Lock className="w-4 h-4" />}
                    Update My Password
                  </Button>
                </form>
              </CardContent>
            </Card>

            {/* Profile & Role Info Card */}
            <div className="space-y-6">
              <Card className="border-2 shadow-xs">
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <UserCheck className="w-5 h-5 text-primary" />
                    <CardTitle className="text-xl">Profile Information</CardTitle>
                  </div>
                  <CardDescription>
                    Update your display name and login email address.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleUpdateOwnProfile} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="prof-name">Full Name *</Label>
                      <Input
                        id="prof-name"
                        value={ownProfileData.name}
                        onChange={(e) =>
                          setOwnProfileData({ ...ownProfileData, name: e.target.value })
                        }
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="prof-email">Email Address *</Label>
                      <Input
                        id="prof-email"
                        type="email"
                        value={ownProfileData.email}
                        onChange={(e) =>
                          setOwnProfileData({ ...ownProfileData, email: e.target.value })
                        }
                        required
                      />
                    </div>

                    <Button type="submit" disabled={isSubmitting} variant="outline" className="w-full">
                      Save Profile Changes
                    </Button>
                  </form>
                </CardContent>
              </Card>

              {/* Role Permissions Card */}
              <Card className="border bg-muted/30">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-base">Current Access Role</CardTitle>
                    {getRoleBadge(currentUser.role)}
                  </div>
                </CardHeader>
                <CardContent className="text-xs text-muted-foreground space-y-2">
                  {currentUser.role === "SUPER_ADMIN" ? (
                    <p className="leading-relaxed">
                      You possess <strong>Super Administrator</strong> authority with full rights to manage users, reset any password, publish courses, configure faculty, and handle student results.
                    </p>
                  ) : currentUser.role === "ACADEMIC_STAFF" ? (
                    <p className="leading-relaxed">
                      You have <strong>Academic Staff</strong> permissions to manage results, notices, courses, and review student applications.
                    </p>
                  ) : (
                    <p className="leading-relaxed">
                      You have <strong>Content Editor</strong> permissions to draft and publish blogs, announcements, and events.
                    </p>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>
      </Tabs>

      {/* DIALOG 1: ADD NEW USER */}
      <Dialog open={isAddUserOpen} onOpenChange={setIsAddUserOpen}>
        <DialogContent>
          <form onSubmit={handleCreateUser}>
            <DialogHeader>
              <DialogTitle>Add New Admin Account</DialogTitle>
              <DialogDescription>
                Create credentials for a staff member, trainer, or co-administrator.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="user-name">Full Name *</Label>
                <Input
                  id="user-name"
                  placeholder="e.g. Jaspreet Kaur"
                  value={newUserData.name}
                  onChange={(e) => setNewUserData({ ...newUserData, name: e.target.value })}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="user-email">Email Address *</Label>
                <Input
                  id="user-email"
                  type="email"
                  placeholder="name@stepgndec.in"
                  value={newUserData.email}
                  onChange={(e) => setNewUserData({ ...newUserData, email: e.target.value })}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="user-role">System Role *</Label>
                <Select
                  value={newUserData.role}
                  onValueChange={(val) => setNewUserData({ ...newUserData, role: val as UserRole })}
                >
                  <SelectTrigger id="user-role">
                    <SelectValue placeholder="Select role" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="SUPER_ADMIN">Super Administrator (Full System Control)</SelectItem>
                    <SelectItem value="ACADEMIC_STAFF">Academic Staff (Courses & Results)</SelectItem>
                    <SelectItem value="CONTENT_EDITOR">Content Editor (Blogs & Events)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="user-pass">Initial Password *</Label>
                <Input
                  id="user-pass"
                  type="password"
                  placeholder="Minimum 6 characters"
                  value={newUserData.password}
                  onChange={(e) => setNewUserData({ ...newUserData, password: e.target.value })}
                  required
                />
                <p className="text-[11px] text-muted-foreground">The user can change this later from their dashboard.</p>
              </div>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsAddUserOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                Create Account
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* DIALOG 2: EDIT USER DETAILS & ROLE */}
      <Dialog open={!!editingUser} onOpenChange={(open) => !open && setEditingUser(null)}>
        <DialogContent>
          <form onSubmit={handleUpdateUser}>
            <DialogHeader>
              <DialogTitle>Edit Admin Account</DialogTitle>
              <DialogDescription>
                Update profile details or change assigned role for {editingUser?.name}.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="edit-name">Full Name *</Label>
                <Input
                  id="edit-name"
                  value={editUserData.name}
                  onChange={(e) => setEditUserData({ ...editUserData, name: e.target.value })}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit-email">Email Address *</Label>
                <Input
                  id="edit-email"
                  type="email"
                  value={editUserData.email}
                  onChange={(e) => setEditUserData({ ...editUserData, email: e.target.value })}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit-role">Assigned Role *</Label>
                <Select
                  value={editUserData.role}
                  onValueChange={(val) => setEditUserData({ ...editUserData, role: val as UserRole })}
                >
                  <SelectTrigger id="edit-role">
                    <SelectValue placeholder="Select role" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="SUPER_ADMIN">Super Administrator</SelectItem>
                    <SelectItem value="ACADEMIC_STAFF">Academic Staff</SelectItem>
                    <SelectItem value="CONTENT_EDITOR">Content Editor</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setEditingUser(null)}>
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                Save Changes
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* DIALOG 3: RESET USER PASSWORD */}
      <Dialog open={!!resettingUser} onOpenChange={(open) => !open && setResettingUser(null)}>
        <DialogContent>
          <form onSubmit={handleResetPassword}>
            <DialogHeader>
              <DialogTitle>Reset Account Password</DialogTitle>
              <DialogDescription>
                Assign a new password for account: <strong>{resettingUser?.email}</strong>.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="reset-pass">New Password *</Label>
                <Input
                  id="reset-pass"
                  type="password"
                  placeholder="Minimum 6 characters"
                  value={newPasswordForUser}
                  onChange={(e) => setNewPasswordForUser(e.target.value)}
                  required
                />
              </div>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setResettingUser(null)}>
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                Confirm &amp; Update Password
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
