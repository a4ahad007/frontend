
"use client";

import { useEffect, useState } from "react";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Check, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface ColumnMapperProps {
    filesHeaders: string[];
    onMappingChange: (mapping: Record<string, string>) => void;
}

const SYSTEM_FIELDS = [
    { value: "first_name", label: "First Name", required: false },
    { value: "last_name", label: "Last Name", required: false },
    { value: "email", label: "Email", required: false },
    { value: "phone", label: "Phone (Required)", required: true },
    { value: "country", label: "Country (Required for dedup)", required: true },
    { value: "city", label: "City", required: false },
];

export function ColumnMapper({ filesHeaders, onMappingChange }: ColumnMapperProps) {
    // Mapping: CSV Header -> System Field
    const [mapping, setMapping] = useState<Record<string, string>>({});

    // Auto-map logic
    useEffect(() => {
        const newMapping: Record<string, string> = {};
        filesHeaders.forEach(header => {
            const lower = header.toLowerCase().replace(/[^a-z]/g, '');
            const match = SYSTEM_FIELDS.find(f => {
                const fLabel = f.label.toLowerCase().replace(/[^a-z]/g, '');
                const fVal = f.value.toLowerCase().replace(/[^a-z]/g, '');
                return lower.includes(fLabel) || lower.includes(fVal) || fLabel.includes(lower);
            });
            if (match) {
                newMapping[header] = match.value;
            }
        });
        setMapping(newMapping);
        onMappingChange(newMapping);
    }, [filesHeaders]); // Run once when headers load

    const handleSelect = (csvHeader: string, sysField: string) => {
        const newMapping = { ...mapping };
        if (sysField === "ignore") {
            delete newMapping[csvHeader];
        } else {
            newMapping[csvHeader] = sysField;
        }
        setMapping(newMapping);
        onMappingChange(newMapping);
    };

    const isMapped = (header: string) => !!mapping[header];
    const requiredFieldsMissing = SYSTEM_FIELDS.filter(f => f.required).filter(f => !Object.values(mapping).includes(f.value));

    return (
        <div className="space-y-6">
            <div className="p-4 border rounded-xl bg-amber-500/10 border-amber-500/20 text-amber-200 text-sm">
                <p><strong>Note:</strong> Rows without a valid <strong>Phone</strong> and <strong>Country</strong> will be skipped.</p>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {filesHeaders.map((header) => {
                    const mappedField = mapping[header];
                    return (
                        <Card key={header} className={cn(
                            "transition-all duration-300",
                            mappedField
                                ? "bg-emerald-950/30 border-emerald-500/30 ring-1 ring-emerald-500/20"
                                : "bg-white/5 border-white/10"
                        )}>
                            <CardContent className="p-4 space-y-3">
                                <div className="flex items-center justify-between mb-2">
                                    <Label className="text-sm font-medium text-slate-300 truncate" title={header}>
                                        {header}
                                    </Label>
                                    {mappedField && <Check className="w-4 h-4 text-emerald-500" />}
                                </div>

                                <div className="flex items-center space-x-2">
                                    <ArrowRight className="w-4 h-4 text-slate-600" />
                                    <Select
                                        value={mappedField || "ignore"}
                                        onValueChange={(val) => handleSelect(header, val)}
                                    >
                                        <SelectTrigger className="bg-black/40 border-white/10 h-9">
                                            <SelectValue placeholder="Ignore" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="ignore">Ignore Column</SelectItem>
                                            {SYSTEM_FIELDS.map(f => (
                                                <SelectItem key={f.value} value={f.value}>
                                                    {f.label} {f.required && "*"}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                            </CardContent>
                        </Card>
                    );
                })}
            </div>

            {requiredFieldsMissing.length > 0 && (
                <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/20 text-red-300 text-sm text-center font-medium">
                    Missing required fields: {requiredFieldsMissing.map(f => f.label).join(", ")}
                </div>
            )}
        </div>
    );
}
