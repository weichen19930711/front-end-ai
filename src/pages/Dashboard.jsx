import { useState } from "react";
import * as Tabs from "@radix-ui/react-tabs";
import * as Dialog from "@radix-ui/react-dialog";
import * as Switch from "@radix-ui/react-switch";
import * as Label from "@radix-ui/react-label";

export default function Dashboard() {
  return (
    <div className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">
      <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
      <p className="mt-2 text-muted-foreground">
        Manage your settings and preferences.
      </p>

      <Tabs.Root defaultValue="overview" className="mt-8">
        <Tabs.List className="flex border-b" aria-label="Dashboard sections">
          {tabs.map((tab) => (
            <Tabs.Trigger
              key={tab.value}
              value={tab.value}
              className="group relative -mb-px px-4 py-3 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground data-[state=active]:text-primary"
            >
              {tab.label}
              <span className="absolute inset-x-0 bottom-0 h-0.5 bg-primary opacity-0 transition-opacity group-data-[state=active]:opacity-100" />
            </Tabs.Trigger>
          ))}
        </Tabs.List>

        <Tabs.Content value="overview" className="mt-6">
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
        </Tabs.Content>

        <Tabs.Content value="settings" className="mt-6">
          <SettingsPanel />
        </Tabs.Content>

        <Tabs.Content value="notifications" className="mt-6">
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
        </Tabs.Content>
      </Tabs.Root>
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

        <Dialog.Root open={dialogOpen} onOpenChange={setDialogOpen}>
          <Dialog.Trigger asChild>
            <button className="mt-4 inline-flex h-10 items-center rounded-md border border-destructive px-6 text-sm font-medium text-destructive transition-colors hover:bg-destructive hover:text-destructive-foreground">
              Delete Account
            </button>
          </Dialog.Trigger>
          <Dialog.Portal>
            <Dialog.Overlay className="fixed inset-0 z-50 bg-black/50 data-[state=open]:animate-in data-[state=closed]:animate-out" />
            <Dialog.Content className="fixed left-1/2 top-1/2 z-50 w-full max-w-md -translate-x-1/2 -translate-y-1/2 rounded-lg border bg-background p-6 shadow-lg">
              <Dialog.Title className="text-lg font-semibold">
                Are you absolutely sure?
              </Dialog.Title>
              <Dialog.Description className="mt-2 text-sm text-muted-foreground">
                This action cannot be undone. This will permanently delete your
                account and remove your data from our servers.
              </Dialog.Description>
              <div className="mt-6 flex justify-end gap-3">
                <Dialog.Close asChild>
                  <button className="inline-flex h-9 items-center rounded-md border px-4 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground">
                    Cancel
                  </button>
                </Dialog.Close>
                <button
                  onClick={() => setDialogOpen(false)}
                  className="inline-flex h-9 items-center rounded-md bg-destructive px-4 text-sm font-medium text-destructive-foreground shadow-sm transition-colors hover:bg-destructive/90"
                >
                  Delete
                </button>
              </div>
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
      </div>
    </div>
  );
}

function NotificationToggle({ id, label, description, defaultChecked }) {
  const [enabled, setEnabled] = useState(defaultChecked);
  return (
    <div className="flex items-center justify-between">
      <div>
        <Label.Root htmlFor={id} className="text-sm font-medium">
          {label}
        </Label.Root>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      <Switch.Root
        id={id}
        checked={enabled}
        onCheckedChange={setEnabled}
        className="relative h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent bg-muted transition-colors data-[state=checked]:bg-primary"
      >
        <Switch.Thumb className="block h-5 w-5 translate-x-0 rounded-full bg-background shadow-xs ring-0 transition-transform data-[state=checked]:translate-x-5" />
      </Switch.Root>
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
