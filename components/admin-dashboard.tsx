"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { TopNavBar } from "@/components/top-nav-bar"
import { useToast } from "@/hooks/use-toast"
import { useLanguage } from "@/hooks/use-language" // Declare the useLanguage hook
import axios from "axios"
import Cookies from "js-cookie"
import { RegisterUserForm } from "@/components/dialogs/register-user-form"
import { AddDoctorForm } from "@/components/dialogs/add-doctor-form"
import { EditUserForm } from "@/components/dialogs/edit-user-form"
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu"


interface User {
  id: string
  username: string
  first_name: string
  last_name: string
  email: string
  role: "doctor" | "secretary" | "patient"
  status: "active" | "inactive"
  joinDate: string
}



export function AdminDashboard() {
  const router = useRouter()
  const { t } = useLanguage() // Use the declared hook
  const { toast } = useToast()
  const [activeTab, setActiveTab] = useState<"overview" | "users" | "system">("overview")
  const [searchTerm, setSearchTerm] = useState("")
  const [users, setUsers] = useState<User[]>([])
  const [stats, setStats] = useState<{ label: string; value: number; color: string }[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const [showRegisterUser, setShowRegisterUser] = useState(false)
  const [showAddDoctor, setShowAddDoctor] = useState(false)
  const [showEditUserDialog, setShowEditUserDialog] = useState(false)
  const [selectedUser, setSelectedUser] = useState<User | null>(null)


  const filteredUsers = users.filter(
    (user) =>
      user.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const getRoleColor = (role: string) => {
    switch (role) {
      case "doctor":
        return "bg-accent/20 text-accent border-accent/30"
      case "secretary":
        return "bg-secondary/20 text-secondary border-secondary/30"
      case "patient":
        return "bg-green-500/20 text-green-400 border-green-500/30"
      default:
        return "bg-muted"
    }
  }

  const getStatusColor = (status: string) => {
    return status === "active"
      ? "bg-green-500/20 text-green-400 border-green-500/30"
      : "bg-red-500/20 text-red-400 border-red-500/30"
  }

  const fetchUsers = async () => {
    try {
      // Use the correct endpoint from Django URLs with auth token
      const token = Cookies.get("access_token");
      const response = await axios.get('http://localhost:8000/api/accounts/users/', {
        headers: {
          "Authorization": token ? `Bearer ${token}` : "",
        },
      });
      const usersData = response.data.map((user: any) => ({
        id: user.id.toString(),
        username: user.username,
        first_name: user.first_name || "",
        last_name: user.last_name || "",
        email: user.email || "",
        role: user.role,
        status: "active",
        joinDate: new Date(user.date_joined).toLocaleDateString(),
      }));
      setUsers(usersData);
    } catch (error) {
      console.error('Error fetching users:', error);
      toast({
        title: 'Error',
        description: 'Failed to fetch users',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
  try {
    // Use the correct endpoint from Django URLs with auth token
    const token = Cookies.get("access_token");
    const response = await axios.get('http://localhost:8000/api/accounts/stats/', {
      headers: {
        "Authorization": token ? `Bearer ${token}` : "",
      },
    });
    setStats(response.data);
  } catch (error) {
    console.error('Error fetching stats:', error);
    toast({
      title: 'Error',
      description: 'Failed to fetch stats',
      variant: 'destructive',
    });
  }
};

const handleEditUser = (user: User) => {
  setSelectedUser(user);
  setShowEditUserDialog(true);
};

const handleDeleteUser = async (userId: string) => {
  try {
    const token = Cookies.get("access_token");
    await axios.delete(`http://localhost:8000/api/accounts/users/${userId}/`, {
      headers: {
        "Authorization": token ? `Bearer ${token}` : "",
      },
    });
    setUsers(users.filter(user => user.id !== userId));
    toast({
      title: "User Deleted",
      description: "User has been successfully deleted.",
    });
  } catch (error) {
    console.error('Error deleting user:', error);
    toast({
      title: 'Error',
      description: 'Failed to delete user',
      variant: 'destructive',
    });
  }
};

const handleUpdateUser = async (updatedUser: User) => {
  try {
    const token = Cookies.get("access_token");
    const response = await axios.patch(
      `http://localhost:8000/api/accounts/users/${updatedUser.id}/`,
      updatedUser,
      {
        headers: {
          "Authorization": token ? `Bearer ${token}` : "",
        },
      }
    );
    setUsers(users.map(user => user.id === updatedUser.id ? response.data : user));
    toast({
      title: "User Updated",
      description: "User details have been successfully updated.",
    });
  } catch (error) {
    console.error('Error updating user:', error);
    toast({
      title: 'Error',
      description: 'Failed to update user',
      variant: 'destructive',
    });
  }
};

useEffect(() => {
    fetchUsers();
    fetchStats();
  }, []);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <TopNavBar title="Admin Dashboard" subtitle="System Administration & User Management" />

      {/* Navigation tabs */}
      <div className="border-b border-border bg-card/50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex gap-8">
            {(["overview", "users", "system"] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`py-4 px-2 font-medium text-sm transition-colors relative ${
                  activeTab === tab ? "text-primary" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
                {activeTab === tab && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary neon-glow" />}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        {activeTab === "overview" && (
          <div className="space-y-6">
            {/* System stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {stats.map((stat) => (
                <Card key={stat.label} className="cyber-border p-6">
                  <p className="text-muted-foreground text-sm">{stat.label}</p>
                  <p className={`text-3xl font-bold mt-2 ${stat.color}`}>{stat.value}</p>
                </Card>
              ))}
            </div>

            {/* Quick actions */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Button
                onClick={() => setShowAddDoctor(true)}
                className="bg-primary hover:bg-primary/90 text-primary-foreground neon-glow py-6 text-base"
              >
                Register Doctor
              </Button>
              <Button onClick={() => setShowRegisterUser(true)}
                variant="outline"
                className="border-border bg-transparent py-6 text-base"
              >
                Add Secretary
              </Button>
              <Button variant="outline" className="border-border bg-transparent py-6 text-base">
                System Settings
              </Button>
            </div>

            {/* Recent activity */}
            <Card className="cyber-border p-6">
              <h2 className="text-xl font-bold mb-4">Recent User Activity</h2>
              <div className="space-y-3">
                {users.slice(0, 3).map((user) => (
                  <div
                    key={user.id}
                    className="flex justify-between items-center p-4 bg-card/50 border border-border rounded"
                  >
                    <div>
                      <p className="font-medium">{user.username}</p>
                      <p className="text-sm text-muted-foreground">{user.email}</p>
                    </div>
                    <span className={`px-3 py-1 rounded text-xs font-medium border ${getRoleColor(user.role)}`}>
                      {user.role}
                    </span>
                  </div>
                ))}
              </div>
            </Card>

            {/* System health */}
            <Card className="cyber-border p-6">
              <h2 className="text-xl font-bold mb-4">System Health</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <p className="text-muted-foreground text-sm">API Status</p>
                  <div className="mt-2 flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-green-400 animate-pulse" />
                    <p className="font-medium">Operational</p>
                  </div>
                </div>
                <div>
                  <p className="text-muted-foreground text-sm">Database Status</p>
                  <div className="mt-2 flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-green-400 animate-pulse" />
                    <p className="font-medium">Healthy</p>
                  </div>
                </div>
                <div>
                  <p className="text-muted-foreground text-sm">Uptime</p>
                  <p className="font-medium mt-2">99.8%</p>
                </div>
              </div>
            </Card>
          </div>
        )}

        {activeTab === "users" && (
          <div className="space-y-4">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold">User Management</h2>
              <Button onClick={() => setShowRegisterUser(true)}
                variant="outline"
                className="border-border bg-transparent py-6 text-base"
              >
                Register New User
              </Button>
            </div>

            <div className="mb-4">
              <Input
                placeholder="Search users by name or email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="bg-input border-border focus:border-primary"
              />
            </div>

            <div className="space-y-3">
              {filteredUsers.map((user) => (
                <Card key={user.id} className="cyber-border p-6">
                  <div className="flex justify-between items-start md:items-center gap-4">
                    <div className="flex-1">
                      <h3 className="font-semibold">{user.username}</h3>
                      <p className="text-sm text-muted-foreground">{user.email}</p>
                      <p className="text-xs text-muted-foreground mt-1">Joined: {user.joinDate}</p>
                    </div>
                    <div className="flex gap-2 items-center flex-col md:flex-row">
                      <span className={`px-3 py-1 rounded text-xs font-medium border ${getRoleColor(user.role)}`}>
                        {user.role}
                      </span>
                      <span className={`px-3 py-1 rounded text-xs font-medium border ${getStatusColor(user.status)}`}>
                        {user.status}
                      </span>
                      <Button
                        variant="outline"
                        size="sm"
                        className="border-border bg-transparent"
                        onClick={() => router.push(`/profile/${user.id}`)}
                      >
                        View Profile
                      </Button>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="outline" size="sm" className="border-border bg-transparent">
                            Manage
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent className="w-40">
                          <DropdownMenuItem onClick={() => handleEditUser(user)}>
                            Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleDeleteUser(user.id)} className="text-red-500">
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}

        {activeTab === "system" && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold mb-6">System Settings</h2>

            <Card className="cyber-border p-6">
              <h3 className="text-lg font-bold mb-4">Application Configuration</h3>
              <div className="space-y-4">
                <div className="p-4 bg-card/50 border border-border rounded">
                  <p className="text-muted-foreground text-sm">API Endpoint</p>
                  <p className="font-medium">https://api.medicare-hub.local</p>
                </div>
                <div className="p-4 bg-card/50 border border-border rounded">
                  <p className="text-muted-foreground text-sm">Database Version</p>
                  <p className="font-medium">PostgreSQL 15.2</p>
                </div>
                <div className="p-4 bg-card/50 border border-border rounded">
                  <p className="text-muted-foreground text-sm">System Version</p>
                  <p className="font-medium">MediCare Hub v1.0.0</p>
                </div>
              </div>
            </Card>

            <Card className="cyber-border p-6">
              <h3 className="text-lg font-bold mb-4">Security Settings</h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center p-4 bg-card/50 border border-border rounded">
                  <div>
                    <p className="font-medium">Two-Factor Authentication</p>
                    <p className="text-sm text-muted-foreground">Enabled for all admin accounts</p>
                  </div>
                  <span className="px-3 py-1 rounded text-xs font-medium bg-green-500/20 text-green-400 border border-green-500/30">
                    Active
                  </span>
                </div>
                <div className="flex justify-between items-center p-4 bg-card/50 border border-border rounded">
                  <div>
                    <p className="font-medium">SSL/TLS Encryption</p>
                    <p className="text-sm text-muted-foreground">All data encrypted in transit</p>
                  </div>
                  <span className="px-3 py-1 rounded text-xs font-medium bg-green-500/20 text-green-400 border border-green-500/30">
                    Active
                  </span>
                </div>
                <div className="flex justify-between items-center p-4 bg-card/50 border border-border rounded">
                  <div>
                    <p className="font-medium">Backup System</p>
                    <p className="text-sm text-muted-foreground">Last backup: Today at 02:00 AM</p>
                  </div>
                  <span className="px-3 py-1 rounded text-xs font-medium bg-green-500/20 text-green-400 border border-green-500/30">
                    Active
                  </span>
                </div>
              </div>
            </Card>

            <Card className="cyber-border p-6">
              <h3 className="text-lg font-bold mb-4">Maintenance</h3>
              <div className="space-y-3">
                <Button variant="outline" className="w-full border-border bg-transparent justify-start">
                  Clear Cache
                </Button>
                <Button variant="outline" className="w-full border-border bg-transparent justify-start">
                  Generate System Report
                </Button>
                <Button variant="outline" className="w-full border-border bg-transparent justify-start">
                  View Logs
                </Button>
              </div>
            </Card>
          </div>
        )}
      </div>
      {/* Dialog components */}
    <RegisterUserForm open={showRegisterUser} onOpenChange={setShowRegisterUser} />
    <AddDoctorForm open={showAddDoctor} onOpenChange={setShowAddDoctor} />
    <EditUserForm
      open={showEditUserDialog}
      onOpenChange={setShowEditUserDialog}
      user={selectedUser}
      onUpdate={handleUpdateUser}
    />
    </div>
  )
}
