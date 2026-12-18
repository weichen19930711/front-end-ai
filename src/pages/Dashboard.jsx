import { useState } from "react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Dialog, DialogTrigger, DialogContent, DialogTitle, DialogDescription, DialogClose } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import UserCountryBarChart from "@/components/UserCountryBarChart";
import UserCountryLineChart from "@/components/UserCountryLineChart";
import UserCountryPieChart from "@/components/UserCountryPieChart";
import UserBirthMonthBarChart from "@/components/UserBirthMonthBarChart";
import UserBirthMonthLineChart from "@/components/UserBirthMonthLineChart";
import UserContinentStackBarChart from "@/components/UserContinentStackBarChart";

export default function Dashboard() {
  return (
    <div className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">
      <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
      <p className="mt-2 text-muted-foreground">
        Manage your settings and preferences.
      </p>

      <Tabs defaultValue="overview" className="mt-8">
        <TabsList variant="line" className="w-full justify-start" aria-label="Dashboard sections">
          {tabs.map((tab) => (
            <TabsTrigger
              key={tab.value}
              value={tab.value}
              className="px-4 py-3 data-active:text-primary after:bg-primary"
            >
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="overview" className="mt-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="rounded-lg border bg-card p-6 text-card-foreground shadow-xs"
              >
                <p className="text-sm text-muted-foreground">{stat.label}</p>
                <p className="mt-2 text-3xl font-bold">{stat.value}</p>
              </div>
            ))}
          </div>

          <div className="mt-8">
            <UserCountryBarChart />
          </div>

          <div className="mt-8">
            <UserCountryLineChart />
          </div>

          <div className="mt-8">
            <UserCountryPieChart />
          </div>

          <div className="mt-8">
            <UserBirthMonthBarChart />
          </div>

          <div className="mt-8">
            <UserBirthMonthLineChart />
          </div>

          <div className="mt-8">
            <UserContinentStackBarChart />
          </div>
        </TabsContent>

        <TabsContent value="settings" className="mt-6">
          <SettingsPanel />
        </TabsContent>

        <TabsContent value="notifications" className="mt-6">
          <div className="rounded-lg border bg-card p-6 text-card-foreground shadow-xs">
            <h3 className="text-lg font-semibold">Notifications</h3>
            <p className="mt-2 text-muted-foreground">
              Configure how you receive notifications.
            </p>
            <div className="mt-6 space-y-4">
              {notificationOptions.map((option) => (
                <NotificationToggle key={option.id} {...option} />
              ))}
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function SettingsPanel() {
  const [dialogOpen, setDialogOpen] = useState(false);

  return (
    <div className="space-y-6">
      <div className="rounded-lg border bg-card p-6 text-card-foreground shadow-xs">
        <h3 className="text-lg font-semibold">Profile Settings</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Update your personal information.
        </p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="text-sm font-medium">Name</label>
            <input
              type="text"
              defaultValue="John Doe"
              className="mt-1.5 block w-full rounded-md border bg-transparent px-3 py-2 text-sm shadow-xs outline-hidden focus:ring-2 focus:ring-ring"
            />
          </div>
          <div>
            <label className="text-sm font-medium">Email</label>
            <input
              type="email"
              defaultValue="john@example.com"
              className="mt-1.5 block w-full rounded-md border bg-transparent px-3 py-2 text-sm shadow-xs outline-hidden focus:ring-2 focus:ring-ring"
            />
          </div>
        </div>
        <button className="mt-6 inline-flex h-10 items-center rounded-md bg-primary px-6 text-sm font-medium text-primary-foreground shadow-sm transition-colors hover:bg-primary/90">
          Save Changes
        </button>
      </div>

      <div className="rounded-lg border bg-card p-6 text-card-foreground shadow-xs">
        <h3 className="text-lg font-semibold">Danger Zone</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Irreversible actions for your account.
        </p>

        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger
            render={
              <button className="mt-4 inline-flex h-10 items-center rounded-md border border-destructive px-6 text-sm font-medium text-destructive transition-colors hover:bg-destructive hover:text-destructive-foreground">
                Delete Account
              </button>
            }
          />
          <DialogContent showCloseButton={false}>
            <DialogTitle className="text-lg font-semibold">
              Are you absolutely sure?
            </DialogTitle>
            <DialogDescription className="mt-2 text-sm text-muted-foreground">
              This action cannot be undone. This will permanently delete your
              account and remove your data from our servers.
            </DialogDescription>
            <div className="mt-6 flex justify-end gap-3">
              <DialogClose
                render={
                  <button className="inline-flex h-9 items-center rounded-md border px-4 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground">
                    Cancel
                  </button>
                }
              />
              <button
                onClick={() => setDialogOpen(false)}
                className="inline-flex h-9 items-center rounded-md bg-destructive px-4 text-sm font-medium text-destructive-foreground shadow-sm transition-colors hover:bg-destructive/90"
              >
                Delete
              </button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}

function NotificationToggle({ id, label, description, defaultChecked }) {
  const [enabled, setEnabled] = useState(defaultChecked);
  return (
    <div className="flex items-center justify-between">
      <div>
        <Label htmlFor={id} className="text-sm font-medium">
          {label}
        </Label>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      <Switch id={id} checked={enabled} onCheckedChange={setEnabled} />
    </div>
  );
}

const tabs = [
  { value: "overview", label: "Overview" },
  { value: "settings", label: "Settings" },
  { value: "notifications", label: "Notifications" },
];

const stats = [
  { label: "Total Users", value: "12,543" },
  { label: "Active Sessions", value: "1,234" },
  { label: "Revenue", value: "$45,678" },
  { label: "Projects", value: "87" },
  { label: "Tasks Completed", value: "2,341" },
  { label: "Uptime", value: "99.9%" },
];

const notificationOptions = [
  {
    id: "email-notif",
    label: "Email Notifications",
    description: "Receive email updates about your account activity.",
    defaultChecked: true,
  },
  {
    id: "push-notif",
    label: "Push Notifications",
    description: "Receive push notifications in your browser.",
    defaultChecked: false,
  },
  {
    id: "marketing-notif",
    label: "Marketing Emails",
    description: "Receive emails about new features and promotions.",
    defaultChecked: false,
  },
];
