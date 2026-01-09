
"use client";

import { useState, useCallback, useRef } from "react";
import { UploadCloud, FileText, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface FileDropZoneProps {
    onFileSelect: (file: File) => void;
    accept?: string;
    maxSize?: number; // bytes
}

export function FileDropZone({ onFileSelect, accept = ".csv", maxSize = 5 * 1024 * 1024 }: FileDropZoneProps) {
    const [dragActive, setDragActive] = useState(false);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    const handleDrag = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === "dragenter" || e.type === "dragover") {
            setDragActive(true);
        } else if (e.type === "dragleave") {
            setDragActive(false);
        }
    }, []);

    const validateAndSetFile = (file: File) => {
        if (maxSize && file.size > maxSize) {
            alert(`File too large. Max size is ${Math.round(maxSize / 1024 / 1024)}MB`);
            return;
        }
        // Simple extension check
        if (accept && !file.name.endsWith(accept.replace('*', ''))) {
            // Allow it for now but warn?
        }

        setSelectedFile(file);
        onFileSelect(file);
    };

    const handleDrop = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            validateAndSetFile(e.dataTransfer.files[0]);
        }
    }, []);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            validateAndSetFile(e.target.files[0]);
        }
    };

    const clearFile = () => {
        setSelectedFile(null);
        if (inputRef.current) inputRef.current.value = "";
    };

    return (
        <div className="w-full">
            {!selectedFile ? (
                <label
                    onDragEnter={handleDrag}
                    onDragLeave={handleDrag}
                    onDragOver={handleDrag}
                    onDrop={handleDrop}
                    className={cn(
                        "relative flex flex-col items-center justify-center w-full min-h-[250px] p-8 transition-all duration-200 border-2 border-dashed rounded-xl cursor-pointer group",
                        // Emerald Glass Style
                        "bg-white/5 border-white/10 hover:border-emerald-500/50 hover:bg-white/10",
                        dragActive && "border-emerald-500 bg-emerald-500/10"
                    )}
                >
                    <input
                        ref={inputRef}
                        type="file"
                        className="hidden"
                        accept={accept}
                        onChange={handleChange}
                    />
                    <div className="flex flex-col items-center space-y-4 text-center">
                        <div className={cn(
                            "p-4 rounded-full bg-slate-900/50 transition-colors duration-200",
                            "group-hover:bg-emerald-500/20 group-hover:text-emerald-400"
                        )}>
                            <UploadCloud className="w-8 h-8 text-slate-400 group-hover:text-emerald-400" />
                        </div>
                        <div>
                            <h3 className="text-lg font-semibold text-white">
                                Drag & Drop your CSV
                            </h3>
                            <p className="mt-2 text-sm text-slate-400">
                                or click to browse from your device
                            </p>
                        </div>
                        <p className="text-xs text-slate-500">
                            Max file size: {Math.round(maxSize / 1024 / 1024)}MB
                        </p>
                    </div>
                </label>
            ) : (
                <div className="flex items-center justify-between p-4 border rounded-xl bg-white/5 border-white/10">
                    <div className="flex items-center space-x-4">
                        <div className="p-3 rounded-lg bg-emerald-500/20 text-emerald-400">
                            <FileText className="w-6 h-6" />
                        </div>
                        <div>
                            <h4 className="font-medium text-white truncate max-w-[200px] sm:max-w-md">
                                {selectedFile.name}
                            </h4>
                            <p className="text-xs text-slate-400">
                                {(selectedFile.size / 1024).toFixed(2)} KB
                            </p>
                        </div>
                    </div>
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={clearFile}
                        className="text-slate-400 hover:text-red-400 hover:bg-red-500/10"
                    >
                        <X className="w-5 h-5" />
                    </Button>
                </div>
            )}
        </div>
    );
}
