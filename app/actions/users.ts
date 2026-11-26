"use server"

import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import bcrypt from "bcryptjs"
import { revalidatePath } from "next/cache"
import { UserRole } from "@prisma/client"

/**
 * Super Admin: Create a new admin account
 */
export async function createAdminUser(formData: {
  name: string
  email: string
  password: string
  role: UserRole
}) {
  try {
    const session = await auth()
    if (!session?.user || session.user.role !== "SUPER_ADMIN") {
      return { error: "Unauthorized: Only Super Admins can create user accounts." }
    }

    const { name, email, password, role } = formData

    if (!name?.trim() || !email?.trim() || !password?.trim()) {
      return { error: "Name, email, and password are required." }
    }

    if (password.length < 6) {
      return { error: "Password must be at least 6 characters long." }
    }

    const normalizedEmail = email.toLowerCase().trim()

    // Check if user already exists
    const existing = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    })

    if (existing) {
      return { error: "An account with this email already exists." }
    }

    const passwordHash = await bcrypt.hash(password, 10)

    const newUser = await prisma.user.create({
      data: {
        name: name.trim(),
        email: normalizedEmail,
        passwordHash,
        role: role || "CONTENT_EDITOR",
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
      },
    })

    revalidatePath("/admin/users")
    return { success: true, user: newUser }
  } catch (error) {
    console.error("Error creating admin user:", error)
    return { error: "Failed to create user account." }
  }
}

/**
 * Super Admin: Update user details (name, email, role)
 */
export async function updateAdminUser(
  userId: string,
  data: {
    name: string
    email: string
    role: UserRole
  }
) {
  try {
    const session = await auth()
    if (!session?.user || session.user.role !== "SUPER_ADMIN") {
      return { error: "Unauthorized: Only Super Admins can update accounts." }
    }

    const normalizedEmail = data.email.toLowerCase().trim()

    // Check if email taken by another user
    const existing = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    })

    if (existing && existing.id !== userId) {
      return { error: "This email address is already in use by another user." }
    }

    const updated = await prisma.user.update({
      where: { id: userId },
      data: {
        name: data.name.trim(),
        email: normalizedEmail,
        role: data.role,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
      },
    })

    revalidatePath("/admin/users")
    return { success: true, user: updated }
  } catch (error) {
    console.error("Error updating user:", error)
    return { error: "Failed to update user." }
  }
}

/**
 * Super Admin: Reset password for any account
 */
export async function resetUserPassword(userId: string, newPassword: string) {
  try {
    const session = await auth()
    if (!session?.user || session.user.role !== "SUPER_ADMIN") {
      return { error: "Unauthorized: Only Super Admins can reset other users' passwords." }
    }

    if (!newPassword || newPassword.length < 6) {
      return { error: "Password must be at least 6 characters long." }
    }

    const passwordHash = await bcrypt.hash(newPassword, 10)

    await prisma.user.update({
      where: { id: userId },
      data: { passwordHash },
    })

    revalidatePath("/admin/users")
    return { success: true }
  } catch (error) {
    console.error("Error resetting password:", error)
    return { error: "Failed to reset password." }
  }
}

/**
 * Any Authenticated Admin: Change own password
 */
export async function changeOwnPassword(data: {
  currentPassword: string
  newPassword: string
}) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return { error: "Unauthorized: Please log in first." }
    }

    const { currentPassword, newPassword } = data

    if (!currentPassword || !newPassword) {
      return { error: "Both current and new passwords are required." }
    }

    if (newPassword.length < 6) {
      return { error: "New password must be at least 6 characters long." }
    }

    // Fetch user from DB
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
    })

    if (!user) {
      return { error: "User not found." }
    }

    // Verify current password
    const isValid = await bcrypt.compare(currentPassword, user.passwordHash)
    if (!isValid) {
      return { error: "Current password is incorrect." }
    }

    // Hash and update
    const passwordHash = await bcrypt.hash(newPassword, 10)
    await prisma.user.update({
      where: { id: user.id },
      data: { passwordHash },
    })

    return { success: true }
  } catch (error) {
    console.error("Error changing password:", error)
    return { error: "Failed to change password." }
  }
}

/**
 * Any Authenticated Admin: Update own profile details
 */
export async function updateOwnProfile(data: { name: string; email: string }) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return { error: "Unauthorized: Please log in first." }
    }

    const normalizedEmail = data.email.toLowerCase().trim()

    const existing = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    })

    if (existing && existing.id !== session.user.id) {
      return { error: "This email is already in use by another user." }
    }

    const updated = await prisma.user.update({
      where: { id: session.user.id },
      data: {
        name: data.name.trim(),
        email: normalizedEmail,
      },
      select: {
        id: true,
        name: true,
        email: true,
      },
    })

    revalidatePath("/admin/users")
    return { success: true, user: updated }
  } catch (error) {
    console.error("Error updating profile:", error)
    return { error: "Failed to update profile." }
  }
}

/**
 * Super Admin: Delete an admin account
 */
export async function deleteAdminUser(userId: string) {
  try {
    const session = await auth()
    if (!session?.user || session.user.role !== "SUPER_ADMIN") {
      return { error: "Unauthorized: Only Super Admins can delete accounts." }
    }

    // Cannot delete yourself
    if (session.user.id === userId) {
      return { error: "You cannot delete your own account." }
    }

    await prisma.user.delete({
      where: { id: userId },
    })

    revalidatePath("/admin/users")
    return { success: true }
  } catch (error) {
    console.error("Error deleting user:", error)
    return { error: "Failed to delete user account." }
  }
}
