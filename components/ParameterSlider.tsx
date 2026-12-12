"use client"
import * as React from "react"
import { Slider } from "@/components/ui/slider"

interface ParameterSliderProps {
    label: string;
    value: number;
    min: number;
    max: number;
    step?: number;
    onChange: (val: number) => void;
    formatValue?: (val: number) => string;
}

export function ParameterSlider({
    label, value, min, max, step = 1, onChange, formatValue
}: ParameterSliderProps) {
    const displayValue = formatValue ? formatValue(value) : value;

    return (
        <div className="flex flex-col gap-2 py-2">
            <div className="flex items-center justify-between">
                <span className="text-sm font-medium leading-none">
                    {label}
                </span>
                <span className="text-xs text-muted-foreground w-10 text-right font-mono tabular-nums">
                    {displayValue}
                </span>
            </div>
            <Slider
                aria-label={label}
                min={min}
                max={max}
                step={step}
                value={[value]}
                onValueChange={(vals) => onChange(vals[0])}
                className="w-full"
            />
        </div>
    )
}
