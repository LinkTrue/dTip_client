import { useState } from "react";
import { Copy } from "lucide-react";
import { toast } from "sonner";
import { copyToClipboard } from "@/lib/utils";
import { Button } from "./button";
interface CopyButtonProps { title: string; textToCopy: string }
export function CopyButton({ title, textToCopy }: CopyButtonProps) {
  const [copiedText, setCopiedText] = useState<string | null>(null);
  return <Button variant="outline" className="min-h-11 border-gray-300 text-gray-800 focus-visible:ring-gray-800" onClick={async () => {
    try { await copyToClipboard(textToCopy); setCopiedText(textToCopy); }
    catch { setCopiedText(null); toast.error("Could not copy. Select the text and copy it manually."); }
  }}><Copy className="mr-2 h-4 w-4" aria-hidden="true" />{copiedText === textToCopy ? "Copied" : title}</Button>;
}
