import { toast } from "sonner";
import { Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ellipsify, copyToClipboard } from "../lib/utils";
const EllipsifiedAddress = ({ walletAddress }: { walletAddress: string }) => (
  <Button variant="outline" className="min-h-11 max-w-full border-gray-300 text-gray-800 hover:bg-gray-100 focus-visible:ring-gray-800"
    title={walletAddress} aria-label={`Copy address ${walletAddress}`}
    onClick={async () => {
      try { await copyToClipboard(walletAddress); toast.success("Address copied"); }
      catch { toast.error("Could not copy the address. Select it and copy it manually."); }
    }}>
    <span className="font-mono text-sm">{ellipsify(walletAddress)}</span><Copy aria-hidden="true" className="ml-2 h-4 w-4" />
  </Button>
);
export default EllipsifiedAddress;
