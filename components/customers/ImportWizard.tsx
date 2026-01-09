
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { importApi } from "@/lib/api/import";
import { FileDropZone } from "./FileDropZone";
import { ColumnMapper } from "./ColumnMapper";
import { Button } from "@/components/ui/button";
import { Loader2, ArrowRight, CheckCircle2, AlertCircle, FileWarning } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export function ImportWizard({ storeId }: { storeId: string }) {
    const router = useRouter();
    const [step, setStep] = useState<1 | 2 | 3>(1);
    const [file, setFile] = useState<File | null>(null);
    const [headers, setHeaders] = useState<string[]>([]);
    const [mapping, setMapping] = useState<Record<string, string>>({});
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState<{ imported: number; skipped: number; errors: number } | null>(null);
    const [defaultPlatform, setDefaultPlatform] = useState("Manual");

    // Error dialog state
    const [errorDialogOpen, setErrorDialogOpen] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");
    const [errorTitle, setErrorTitle] = useState("");

    const showError = (title: string, message: string) => {
        setErrorTitle(title);
        setErrorMessage(message);
        setErrorDialogOpen(true);
    };

    const handleFileSelect = async (selectedFile: File) => {
        setLoading(true);
        try {
            const res = await importApi.uploadParser(selectedFile);
            setFile(selectedFile);
            setHeaders(res.headers);
            toast.success(`File "${selectedFile.name}" parsed successfully!`);
            setStep(2);
        } catch (error: any) {
            console.error("Parse Error", error);
            showError(
                "CSV Parse Error",
                error.message || "Failed to parse CSV. Please check the file format and ensure it contains valid data."
            );
        } finally {
            setLoading(false);
        }
    };

    const handleImport = async () => {
        if (!file || !storeId) return;
        setLoading(true);
        try {
            const res = await importApi.importData({
                file,
                mapping,
                store_id: storeId,
                default_platform: defaultPlatform
            });
            setResult(res);
            setStep(3);
            toast.success(`Import complete! ${res.imported} customers added.`);
        } catch (error: any) {
            console.error("Import Error", error);
            showError(
                "Import Failed",
                error.message || "Failed to import customers. Please check your mapping and try again."
            );
        } finally {
            setLoading(false);
        }
    };

    const reset = () => {
        setStep(1);
        setFile(null);
        setResult(null);
        setMapping({});
    };

    if (!storeId) {
        return (
            <div className="p-6 rounded-2xl bg-red-500/10 border border-red-500/20 text-center">
                <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-4" />
                <p className="text-red-300 font-medium">No Store Connected</p>
                <p className="text-red-400/70 text-sm mt-2">Please connect a store before importing customers.</p>
            </div>
        );
    }

    return (
        <>
            <div className="w-full max-w-4xl mx-auto space-y-8">
                {/* Steps Indicator */}
                <div className="flex items-center justify-center space-x-4 text-sm font-medium text-slate-400">
                    <span className={step >= 1 ? "text-emerald-400" : ""}>1. Upload</span>
                    <span className="w-8 h-[1px] bg-white/10" />
                    <span className={step >= 2 ? "text-emerald-400" : ""}>2. Map Columns</span>
                    <span className="w-8 h-[1px] bg-white/10" />
                    <span className={step >= 3 ? "text-emerald-400" : ""}>3. Finish</span>
                </div>

                {step === 1 && (
                    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
                        <div>
                            <h1 className="text-3xl font-bold text-white font-sora">Import Customers</h1>
                            <p className="text-slate-400 mt-2">Upload a CSV file to add customers from other platforms like TikTok or Facebook.</p>
                        </div>

                        <div className="p-8 border rounded-2xl bg-slate-900/40 border-white/5 backdrop-blur-xl shadow-2xl">
                            {loading ? (
                                <div className="flex flex-col items-center justify-center py-20 space-y-4">
                                    <Loader2 className="w-10 h-10 text-emerald-500 animate-spin" />
                                    <p className="text-slate-300">Parsing file...</p>
                                </div>
                            ) : (
                                <FileDropZone onFileSelect={handleFileSelect} />
                            )}
                        </div>
                    </div>
                )}

                {step === 2 && (
                    <div className="space-y-6 animate-in fade-in slide-in-from-right-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <h1 className="text-2xl font-bold text-white font-sora">Map Columns</h1>
                                <p className="text-slate-400 mt-1">Match your CSV headers to our system fields.</p>
                            </div>
                            <div className="flex items-center gap-4">
                                <div className="w-[200px]">
                                    <Select value={defaultPlatform} onValueChange={setDefaultPlatform}>
                                        <SelectTrigger className="bg-black/40 border-white/10">
                                            <SelectValue placeholder="Source Platform" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="Manual">Manual</SelectItem>
                                            <SelectItem value="TikTok">TikTok</SelectItem>
                                            <SelectItem value="Facebook">Facebook</SelectItem>
                                            <SelectItem value="Instagram">Instagram</SelectItem>
                                            <SelectItem value="Other">Other</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>
                        </div>

                        <ColumnMapper filesHeaders={headers} onMappingChange={setMapping} />

                        <div className="flex justify-end space-x-4 pt-6">
                            <Button variant="ghost" onClick={() => setStep(1)} className="hover:bg-white/5">
                                Back
                            </Button>
                            <Button
                                onClick={handleImport}
                                disabled={loading}
                                className="bg-emerald-500 hover:bg-emerald-400 text-white shadow-[0_0_20px_rgba(16,185,129,0.3)]"
                            >
                                {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                                Run Import
                            </Button>
                        </div>
                    </div>
                )}

                {step === 3 && result && (
                    <div className="flex flex-col items-center justify-center py-12 space-y-6 text-center animate-in zoom-in-95 duration-300">
                        <div className="p-4 rounded-full bg-emerald-500/20 text-emerald-400 shadow-[0_0_40px_rgba(16,185,129,0.2)]">
                            <CheckCircle2 className="w-16 h-16" />
                        </div>
                        <h2 className="text-3xl font-bold text-white font-sora">Import Complete!</h2>

                        <div className="grid grid-cols-3 gap-6 w-full max-w-lg mt-8">
                            <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                                <p className="text-3xl font-bold text-white">{result.imported}</p>
                                <p className="text-xs font-medium text-emerald-400 uppercase tracking-wider mt-1">Imported</p>
                            </div>
                            <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                                <p className="text-3xl font-bold text-white">{result.skipped}</p>
                                <p className="text-xs font-medium text-amber-400 uppercase tracking-wider mt-1">Skipped</p>
                            </div>
                            <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                                <p className="text-3xl font-bold text-white">{result.errors}</p>
                                <p className="text-xs font-medium text-red-400 uppercase tracking-wider mt-1">Errors</p>
                            </div>
                        </div>

                        <div className="flex gap-4 pt-8">
                            <Button variant="outline" onClick={reset} className="border-white/10 hover:bg-white/5 text-slate-300">
                                Import Another
                            </Button>
                            <Button onClick={() => router.push('/dashboard/customers')} className="bg-emerald-500 hover:bg-emerald-400 text-white">
                                View Customers <ArrowRight className="w-4 h-4 ml-2" />
                            </Button>
                        </div>
                    </div>
                )}
            </div>

            {/* Error Dialog - Emerald Glass Style */}
            <AlertDialog open={errorDialogOpen} onOpenChange={setErrorDialogOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <div className="flex items-center gap-3 mb-2">
                            <div className="p-2 rounded-full bg-red-500/10 border border-red-500/20">
                                <FileWarning className="w-5 h-5 text-red-400" />
                            </div>
                            <AlertDialogTitle className="text-xl font-bold font-sora">
                                {errorTitle}
                            </AlertDialogTitle>
                        </div>
                        <AlertDialogDescription className="text-slate-400 leading-relaxed">
                            {errorMessage}
                            <span className="text-slate-500 text-xs mt-3 block">
                                Please ensure your CSV has proper headers and valid data formats.
                            </span>
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter className="mt-4">
                        <AlertDialogAction
                            onClick={() => setErrorDialogOpen(false)}
                            className="bg-slate-700 hover:bg-slate-600 text-white"
                        >
                            Try Again
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    );
}
