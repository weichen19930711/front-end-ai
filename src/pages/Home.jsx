import { Link } from "react-router-dom";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";

export default function Home() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-4 text-center">
      <h1 className="max-w-2xl text-5xl font-extrabold tracking-tight sm:text-6xl">
        Build modern interfaces with{" "}
        <span className="bg-linear-to-r from-blue-600 to-cyan-500 bg-clip-text text-transparent">
          Radix UI
        </span>
      </h1>
      <p className="mt-6 max-w-xl text-lg text-muted-foreground">
        A production-ready React starter with Tailwind CSS, React Router, and
        Radix UI primitives. Accessible, customizable, and fast.
      </p>
      <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
        <Link
          to="/dashboard"
          className="inline-flex h-11 items-center rounded-md bg-primary px-8 text-sm font-medium text-primary-foreground shadow-sm transition-colors hover:bg-primary/90"
        >
          Get Started
        </Link>
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger
              render={
                <Link
                  to="/about"
                  className="inline-flex h-11 items-center rounded-md border px-8 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground"
                >
                  Learn More
                </Link>
              }
            />
            <TooltipContent className="rounded-md bg-popover px-3 py-1.5 text-sm text-popover-foreground shadow-md">
              <p>Find out more about this project</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
        <Button
          variant="outline"
          onClick={() =>
            toast.add({
              title: "Hello!",
              description: "The toast component is working.",
            })
          }
        >
          Show Toast
        </Button>
      </div>
    </div>
  );
}
