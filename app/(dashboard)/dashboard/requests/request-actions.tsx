"use client";

import { useState } from "react";
import { Copy, Check, MessageCircle, QrCode } from "lucide-react";

import { Button } from "@/components/ui/button";
import { generateQRDataUrl } from "@/lib/qr";
import { appCopy } from "@/lib/constants/copy";

type RequestActionsProps = {
  token: string;
  feedbackUrl: string;
  waMessage: string;
};

export function RequestActions({ token, feedbackUrl, waMessage }: RequestActionsProps) {
  const [copied, setCopied] = useState(false);
  const [qrLoading, setQrLoading] = useState(false);

  async function handleCopy() {
    await navigator.clipboard.writeText(feedbackUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  async function handleDownloadQr() {
    setQrLoading(true);
    try {
      const dataUrl = await generateQRDataUrl(feedbackUrl);
      const a = document.createElement("a");
      a.href = dataUrl;
      a.download = `reviewkaro-${token.slice(0, 8)}.png`;
      a.click();
    } finally {
      setQrLoading(false);
    }
  }

  return (
    <div className="flex flex-wrap gap-2">
      <Button size="sm" variant="outline" onClick={handleCopy}>
        {copied ? (
          <Check className="mr-1.5 h-3.5 w-3.5 text-green-600" />
        ) : (
          <Copy className="mr-1.5 h-3.5 w-3.5" />
        )}
        {copied ? appCopy.pages.requests.copied : appCopy.pages.requests.copyLink}
      </Button>

      <Button size="sm" variant="outline" asChild>
        <a
          href={`https://wa.me/?text=${encodeURIComponent(waMessage)}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          <MessageCircle className="mr-1.5 h-3.5 w-3.5" />
          {appCopy.pages.requests.whatsapp}
        </a>
      </Button>

      <Button
        size="sm"
        variant="outline"
        onClick={handleDownloadQr}
        disabled={qrLoading}
      >
        <QrCode className="mr-1.5 h-3.5 w-3.5" />
        {appCopy.pages.requests.downloadQr}
      </Button>
    </div>
  );
}
