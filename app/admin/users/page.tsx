import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import { prisma } from "@/lib/prisma"
import { UsersClient } from "./users-client"

export const metadata = {
  title: "Admin Accounts & Security - STEP Institute",
  description: "Manage admin users, roles, and account security credentials",
}

export default async function ManageUsersPage() {
  const session = await auth()

  if (!session?.user) {
    redirect("/login")
  }

  // Fetch real admin users from PostgreSQL
  const users = await prisma.user.findMany({
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      createdAt: true,
      updatedAt: true,
    },
    orderBy: { createdAt: "desc" },
  })

  return (
    <UsersClient
      initialUsers={users}
      currentUser={{
        id: session.user.id,
        name: session.user.name,
        email: session.user.email,
        role: session.user.role,
      }}
    />
  )
}
