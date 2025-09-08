import { cn } from "@/lib/utils";
import { HTMLAttributes, forwardRef } from "react";

const MaterialTable = forwardRef<HTMLTableElement, HTMLAttributes<HTMLTableElement>>(
  ({ className, ...props }, ref) => (
    <div className="w-full overflow-auto">
      <table
        ref={ref}
        className={cn("w-full caption-bottom text-sm", className)}
        {...props}
      />
    </div>
  )
);

MaterialTable.displayName = "MaterialTable";

const MaterialTableHeader = forwardRef<HTMLTableSectionElement, HTMLAttributes<HTMLTableSectionElement>>(
  ({ className, ...props }, ref) => (
    <thead ref={ref} className={cn("bg-muted/50", className)} {...props} />
  )
);

MaterialTableHeader.displayName = "MaterialTableHeader";

const MaterialTableBody = forwardRef<HTMLTableSectionElement, HTMLAttributes<HTMLTableSectionElement>>(
  ({ className, ...props }, ref) => (
    <tbody ref={ref} className={cn("[&_tr:last-child]:border-0", className)} {...props} />
  )
);

MaterialTableBody.displayName = "MaterialTableBody";

const MaterialTableRow = forwardRef<HTMLTableRowElement, HTMLAttributes<HTMLTableRowElement>>(
  ({ className, ...props }, ref) => (
    <tr
      ref={ref}
      className={cn(
        "border-b border-border transition-colors hover:bg-accent/30 data-[state=selected]:bg-muted",
        className
      )}
      {...props}
    />
  )
);

MaterialTableRow.displayName = "MaterialTableRow";

const MaterialTableHead = forwardRef<HTMLTableCellElement, HTMLAttributes<HTMLTableCellElement>>(
  ({ className, ...props }, ref) => (
    <th
      ref={ref}
      className={cn(
        "h-12 px-4 text-left align-middle font-medium text-foreground [&:has([role=checkbox])]:pr-0",
        className
      )}
      {...props}
    />
  )
);

MaterialTableHead.displayName = "MaterialTableHead";

const MaterialTableCell = forwardRef<HTMLTableCellElement, HTMLAttributes<HTMLTableCellElement>>(
  ({ className, ...props }, ref) => (
    <td
      ref={ref}
      className={cn("p-4 align-middle [&:has([role=checkbox])]:pr-0", className)}
      {...props}
    />
  )
);

MaterialTableCell.displayName = "MaterialTableCell";

export {
  MaterialTable,
  MaterialTableHeader,
  MaterialTableBody,
  MaterialTableRow,
  MaterialTableHead,
  MaterialTableCell,
};
