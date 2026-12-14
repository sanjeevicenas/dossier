"use client";

import { useEffect, useState } from "react";

type PrintToolbarProps = {
  documentTitle: string;
  paper?: string;
};

export function PrintToolbar({ documentTitle, paper = "A4" }: PrintToolbarProps) {
  const [downloading, setDownloading] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    // If opened via autoPrint=1, wait for fonts and trigger native print dialog
    const params = new URLSearchParams(window.location.search);
    if (params.get("autoPrint") === "1" || params.get("print") === "true") {
      const runPrint = () => {
        setTimeout(() => {
          try {
            window.print();
          } catch (e) {
            console.error("Auto-print error:", e);
          }
        }, 500);
      };

      if (document.fonts?.ready) {
        document.fonts.ready.then(runPrint).catch(runPrint);
      } else {
        runPrint();
      }
    }
  }, []);

  const handleNativePrint = () => {
    window.print();
  };

  const handleDirectPdfDownload = async () => {
    setDownloading(true);
    try {
      // Ensure html2pdf is loaded
      if (!(window as any).html2pdf) {
        await new Promise((resolve, reject) => {
          const script = document.createElement("script");
          script.src = "/html2pdf.bundle.min.js";
          script.onload = resolve;
          script.onerror = () => reject(new Error("Failed to load html2pdf script"));
          document.head.appendChild(script);
        });
      }

      const element =
        document.getElementById("dossier-document") ||
        document.querySelector("article") ||
        document.querySelector("main") ||
        document.body;

      const safeTitle = (documentTitle || "document").replace(/[/\\?%*:|"<>]/g, "-");
      const isLetter = paper?.toUpperCase() === "LETTER";

      const opt = {
        margin: 0,
        filename: `${safeTitle}.pdf`,
        image: { type: "jpeg", quality: 0.98 },
        html2canvas: {
          scale: 2,
          useCORS: true,
          logging: false,
          scrollY: 0,
        },
        jsPDF: {
          unit: "mm",
          format: isLetter ? "letter" : "a4",
          orientation: "portrait",
        },
        pagebreak: { mode: ["css", "legacy", "avoid-all"] },
      };

      await (window as any).html2pdf().set(opt).from(element).save();
    } catch (err) {
      console.error("Direct PDF generation error:", err);
      // Fallback to native print dialog
      window.print();
    } finally {
      setDownloading(false);
    }
  };

  return (
    <>
      <style>{`
        @media print {
          .no-print, .no-print * {
            display: none !important;
            height: 0 !important;
            margin: 0 !important;
            padding: 0 !important;
            border: none !important;
          }
        }
        @media screen {
          body {
            padding-top: 56px !important;
            background-color: #0f172a !important;
          }
          #dossier-document {
            margin: 20px auto;
            box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.5), 0 8px 10px -6px rgba(0, 0, 0, 0.5);
            background: #ffffff;
            width: fit-content;
          }
        }
      `}</style>
      <header
        className="no-print"
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          height: "56px",
          backgroundColor: "#1e293b",
          color: "#f8fafc",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 16px",
          boxShadow: "0 2px 10px rgba(0,0,0,0.3)",
          zIndex: 999999,
          fontFamily: "system-ui, -apple-system, sans-serif",
          boxSizing: "border-box",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "10px", minWidth: 0 }}>
          <span style={{ fontSize: "20px" }}>📄</span>
          <div style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            <div style={{ fontWeight: 600, fontSize: "14px", lineHeight: "1.2" }}>
              {documentTitle || "Document"}
            </div>
            <div style={{ fontSize: "11px", color: "#94a3b8", lineHeight: "1.2" }}>
              Chrome Print: Set destination to <strong style={{ color: "#38bdf8" }}>"Save as PDF"</strong>
            </div>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <button
            type="button"
            onClick={handleNativePrint}
            title="Open system print dialog to save crisp vector PDF"
            style={{
              display: "flex",
              alignItems: "center",
              gap: "6px",
              backgroundColor: "#2563eb",
              color: "#ffffff",
              border: "none",
              borderRadius: "6px",
              padding: "7px 14px",
              fontSize: "13px",
              fontWeight: 500,
              cursor: "pointer",
            }}
          >
            <span>🖨️</span>
            <span>Save as PDF</span>
          </button>

          <button
            type="button"
            onClick={handleDirectPdfDownload}
            disabled={downloading}
            title="Download PDF directly as a .pdf file"
            style={{
              display: "flex",
              alignItems: "center",
              gap: "6px",
              backgroundColor: "#0d9488",
              color: "#ffffff",
              border: "none",
              borderRadius: "6px",
              padding: "7px 14px",
              fontSize: "13px",
              fontWeight: 500,
              cursor: downloading ? "wait" : "pointer",
              opacity: downloading ? 0.7 : 1,
            }}
          >
            <span>⬇️</span>
            <span>{downloading ? "Generating PDF…" : "Direct .pdf Download"}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (window.history.length > 1) {
                window.history.back();
              } else {
                window.close();
              }
            }}
            title="Close print preview"
            style={{
              backgroundColor: "transparent",
              color: "#94a3b8",
              border: "1px solid #475569",
              borderRadius: "6px",
              padding: "7px 10px",
              fontSize: "13px",
              cursor: "pointer",
            }}
          >
            ✕
          </button>
        </div>
      </header>
    </>
  );
}
