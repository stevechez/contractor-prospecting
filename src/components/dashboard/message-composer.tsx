"use client";

import { Button } from "@/components/ui/button";
import { Check, Copy } from "lucide-react";
import { useMemo, useState } from "react";
import { createDraftFollowupAction } from "@/actions/followups";

type ComposerAsset = {
  id: string;
  asset_type: string;
  title: string | null;
  content: string;
  created_at: string;
};

type MessageComposerProps = {
  prospectId: string;
  prospectName: string;
  assets: ComposerAsset[];
};

export function MessageComposer({
  prospectId,
  prospectName,
  assets,
}: MessageComposerProps) {
  const [selectedAssetId, setSelectedAssetId] = useState(assets[0]?.id ?? "");
  const [customMessage, setCustomMessage] = useState(assets[0]?.content ?? "");
  const [copied, setCopied] = useState(false);

  const selectedAsset = useMemo(
    () => assets.find((asset) => asset.id === selectedAssetId) ?? null,
    [assets, selectedAssetId],
  );

  function handleAssetChange(assetId: string) {
    setSelectedAssetId(assetId);

    const asset = assets.find((item) => item.id === assetId);
    setCustomMessage(asset?.content ?? "");
    setCopied(false);
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(customMessage);
      setCopied(true);

      window.setTimeout(() => {
        setCopied(false);
      }, 1500);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <section className="rounded-lg border bg-background p-6 lg:col-span-1">
        <h2 className="text-lg font-semibold">Choose Asset</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Pick generated copy, then edit it before sending manually.
        </p>

        {assets.length === 0 ? (
          <div className="mt-6 rounded-lg border border-dashed p-6 text-center">
            <h3 className="font-medium">No generated assets yet</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Generate outreach, report follow-up, or landing page copy first.
            </p>
          </div>
        ) : (
          <div className="mt-6 space-y-3">
            {assets.map((asset) => {
              const isSelected = asset.id === selectedAssetId;

              return (
                <button
                  key={asset.id}
                  type="button"
                  onClick={() => handleAssetChange(asset.id)}
                  className={
                    isSelected
                      ? "w-full rounded-lg border border-primary bg-primary/5 p-4 text-left"
                      : "w-full rounded-lg border p-4 text-left transition hover:bg-muted/50"
                  }
                >
                  <p className="font-medium">
                    {asset.title ?? formatAssetType(asset.asset_type)}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {formatAssetType(asset.asset_type)} •{" "}
                    {formatDate(asset.created_at)}
                  </p>
                </button>
              );
            })}
          </div>
        )}
      </section>

      <section className="rounded-lg border bg-background p-6 lg:col-span-2">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
          <div>
            <h2 className="text-lg font-semibold">Compose Message</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Finalize a message for {prospectName}.
            </p>

            {selectedAsset ? (
              <p className="mt-2 text-xs text-muted-foreground">
                Source:{" "}
                {selectedAsset.title ??
                  formatAssetType(selectedAsset.asset_type)}
              </p>
            ) : null}
          </div>

          <Button
            type="button"
            variant="outline"
            onClick={handleCopy}
            disabled={!customMessage.trim()}
          >
            {copied ? (
              <>
                <Check className="mr-2 h-4 w-4" />
                Copied
              </>
            ) : (
              <>
                <Copy className="mr-2 h-4 w-4" />
                Copy final message
              </>
            )}
          </Button>
        </div>

        <div className="mt-6">
          <label htmlFor="custom-message" className="text-sm font-medium">
            Editable message
          </label>

          <textarea
            id="custom-message"
            value={customMessage}
            onChange={(event) => {
              setCustomMessage(event.target.value);
              setCopied(false);
            }}
            rows={18}
            className="mt-2 w-full rounded-md border bg-background p-4 text-sm outline-none ring-offset-background focus-visible:ring-2 focus-visible:ring-ring"
            placeholder="Select an asset or write your own message..."
          />
        </div>

        <div className="mt-6 rounded-lg border bg-muted/30 p-4">
          <h3 className="font-medium">Manual sending workflow</h3>
          <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm text-muted-foreground">
            <li>Edit the message above.</li>
            <li>Copy the final version and send manually.</li>
            <li>
              Save it as a follow-up draft if you want it logged before sending.
            </li>
            <li>
              After sending, update the follow-up outcome from the prospect
              page.
            </li>
          </ol>
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          <Button asChild variant="outline">
            <a href={`/dashboard/prospects/${prospectId}`}>Back to prospect</a>
          </Button>

          <Button asChild variant="outline">
            <a href={`/dashboard/prospects/${prospectId}#followups`}>
              Log follow-up
            </a>
          </Button>

          <form action={createDraftFollowupAction}>
            <input type="hidden" name="prospect_id" value={prospectId} />
            <input type="hidden" name="content" value={customMessage} />

            <Button type="submit" disabled={!customMessage.trim()}>
              Save as follow-up draft
            </Button>
          </form>
        </div>
      </section>
    </div>
  );
}

function formatAssetType(value: string) {
  return value
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(value));
}
