import { useState } from "react";
import { AlertCircleIcon, CheckCircle2Icon, XIcon } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Alert,
  AlertAction,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { DatePicker } from "@/components/ui/date-picker";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

function Section({ title, description, children }) {
  return (
    <section className="mt-10">
      <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
      {description && (
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      )}
      <div className="mt-4 rounded-lg border bg-card p-6 text-card-foreground shadow-xs">
        {children}
      </div>
    </section>
  );
}

export default function Components() {
  const [date, setDate] = useState(new Date());
  const [pickedDate, setPickedDate] = useState();
  const [clicks, setClicks] = useState(0);
  const [showDismissible, setShowDismissible] = useState(true);

  return (
    <div className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
      <h1 className="text-3xl font-bold tracking-tight">Components</h1>
      <p className="mt-2 text-muted-foreground">
        A living container of the shadcn-style UI components used in this
        project.
      </p>

      <Section
        title="Button"
        description="Variants and sizes from src/components/ui/button.jsx."
      >
        <div className="flex flex-wrap items-center gap-3">
          <Button onClick={() => setClicks((c) => c + 1)}>
            Clicked {clicks} times
          </Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="destructive">Destructive</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="link">Link</Button>
          <Button size="sm">Small</Button>
          <Button size="lg">Large</Button>
          <Button disabled>Disabled</Button>
        </div>
      </Section>

      <Section
        title="Card"
        description="Header, title, description, content and footer composition."
      >
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <Card>
            <CardHeader>
              <CardTitle>Project stats</CardTitle>
              <CardDescription>Updated just now</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm">
                Cards compose header, content and footer sections with shared
                border and background tokens.
              </p>
            </CardContent>
            <CardFooter>
              <Button size="sm" variant="outline">
                View details
              </Button>
            </CardFooter>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Plain card</CardTitle>
              <CardDescription>Minimal composition</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm">
                A card with only a header and content, no footer.
              </p>
            </CardContent>
          </Card>
          <Card className="bg-muted/40">
            <CardHeader>
              <CardTitle>Custom className</CardTitle>
              <CardDescription>cn() merges overrides</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm">
                This card overrides its background via className.
              </p>
            </CardContent>
          </Card>
        </div>
      </Section>

      <Section
        title="Alert"
        description="Default and destructive variants, with icon and action slots."
      >
        <div className="grid max-w-xl gap-4">
          <Alert>
            <CheckCircle2Icon />
            <AlertTitle>Heads up!</AlertTitle>
            <AlertDescription>
              You can add components to your app using the shadcn CLI.
            </AlertDescription>
          </Alert>
          <Alert variant="destructive">
            <AlertCircleIcon />
            <AlertTitle>Unable to process your payment.</AlertTitle>
            <AlertDescription>
              Please verify your billing information and try again.
            </AlertDescription>
          </Alert>
          {showDismissible ? (
            <Alert>
              <AlertTitle>Dismissible alert</AlertTitle>
              <AlertDescription>
                Use the action slot for a close button.
              </AlertDescription>
              <AlertAction>
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-6"
                  aria-label="Dismiss alert"
                  onClick={() => setShowDismissible(false)}
                >
                  <XIcon />
                </Button>
              </AlertAction>
            </Alert>
          ) : (
            <Button
              variant="outline"
              size="sm"
              className="justify-self-start"
              onClick={() => setShowDismissible(true)}
            >
              Restore dismissed alert
            </Button>
          )}
        </div>
      </Section>

      <Section
        title="Accordion"
        description="Built on Base UI (@base-ui/react/accordion)."
      >
        <Accordion defaultValue={["item-1"]} className="max-w-xl">
          <AccordionItem value="item-1">
            <AccordionTrigger>Is it accessible?</AccordionTrigger>
            <AccordionContent>
              Yes. It adheres to the WAI-ARIA design pattern.
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="item-2">
            <AccordionTrigger>Is it animated?</AccordionTrigger>
            <AccordionContent>
              Yes. Panels animate open and closed with CSS keyframes driven by
              Base UI state attributes.
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="item-3">
            <AccordionTrigger>Can multiple panels open?</AccordionTrigger>
            <AccordionContent>
              By default one at a time; pass multiple to the root to allow
              several panels open simultaneously.
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </Section>

      <Section
        title="Calendar"
        description="Single-date selection built on react-day-picker."
      >
        <div className="flex flex-wrap items-start gap-6">
          <Calendar
            mode="single"
            selected={date}
            onSelect={setDate}
            className="rounded-md border"
          />
          <div className="text-sm text-muted-foreground">
            Selected:{" "}
            <span className="font-medium text-foreground">
              {date ? date.toLocaleDateString() : "none"}
            </span>
          </div>
        </div>
      </Section>

      <Section
        title="Date Picker"
        description="Popover + Calendar input for selecting a single date."
      >
        <div className="flex max-w-sm flex-col gap-4">
          <DatePicker
            value={pickedDate}
            onChange={setPickedDate}
            placeholder="Pick a date"
          />
          <p className="text-sm text-muted-foreground">
            Selected:{" "}
            <span className="font-medium text-foreground">
              {pickedDate ? pickedDate.toLocaleDateString() : "none"}
            </span>
          </p>
        </div>
      </Section>
    </div>
  );
}
