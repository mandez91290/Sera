import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const badgeVariants = cva(
    "inline-flex items-center rounded-full border px-4 py-1.5 text-[10px] font-black uppercase tracking-[0.2em] transition-all focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 select-none",
    {
        variants: {
            variant: {
                default:
                    "border-transparent bg-navy-950 text-gold-400 spatial-2 shadow-navy-900/10",
                secondary:
                    "border-transparent bg-stone-100 text-navy-600 hover:bg-stone-200",
                destructive:
                    "border-transparent bg-red-500 text-white shadow-lg shadow-red-100",
                outline: "text-navy-900 border-navy-100 bg-white/50 backdrop-blur-md",
                sage: "border-transparent bg-sage-100 text-sage-800",
                glass: "bg-white/10 backdrop-blur-md border border-white/20 text-white",
            },
        },
        defaultVariants: {
            variant: "default",
        },
    }
)

export interface BadgeProps
    extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> { }

function Badge({ className, variant, ...props }: BadgeProps) {
    return (
        <div className={cn(badgeVariants({ variant }), className)} {...props} />
    )
}

export { Badge, badgeVariants }
