// import { useState } from "react";
import { format } from "date-fns";
import { CalendarIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

function DatePicker({
  value,
  onChange,
  placeholder = "Pick a date",
  disabled,
  className,
  ...props
}) {
  // const [open, setOpen] = useState(false);

  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button
            variant="outline"
            disabled={disabled}
            className={cn(
              "w-full justify-start gap-2 font-normal",
              !value && "text-muted-foreground",
              className
            )}
          >
            <CalendarIcon className="size-4 text-muted-foreground" />
            {value ? format(value, "PPP") : <span>{placeholder}</span>}
          </Button>
        }
      />
      <PopoverContent align="start" className="w-auto p-0">
        <Calendar
          mode="single"
          selected={value}
          onSelect={(next) => {
            onChange?.(next);
            // setOpen(false);
          }}
          // autoFocus
          {...props}
        />
      </PopoverContent>
    </Popover>
  );
}

export { DatePicker };
