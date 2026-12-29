"use client";
import { useMemo, useState } from "react";
import { Ruler } from "lucide-react";
import { sizeChart } from "@/lib/seed";

export default function SizeGuide() {
  const [unit, setUnit] = useState<"cm" | "inch">("cm");
  const [value, setValue] = useState("26.0");
  const result = useMemo(() => {
    const n = parseFloat(value);
    if (!n) return null;
    const cm = unit === "cm" ? n : n * 2.54;
    const row = sizeChart.reduce((best, r) => Math.abs(parseFloat(r.cm) - cm) < Math.abs(parseFloat(best.cm) - cm) ? r : best, sizeChart[0]);
    return { ...row, range: `${(parseFloat(row.cm) - 0.3).toFixed(1)} - ${(parseFloat(row.cm) + 0.3).toFixed(1)} cm` };
  }, [value, unit]);
  return (
    <section className="mx-auto max-w-[900px] px-4 pb-16">
      <div className="pt-14 text-center fade-up">
        <p className="eyebrow">Workshop Fit Consultation</p>
        <h1 className="font-serif mt-3 text-4xl leading-tight md:text-5xl">আপনার জুতার সাইজ কি শুধু<br />একটি সংখ্যা?</h1>
        <p className="mx-auto mt-4 max-w-xl text-[15px] text-[#7d6a58]">A properly fitted leather shoe conforms to your foot contours over time. Measure with precision for maximum comfort.</p>
      </div>
      <div className="mt-10 rounded-lg border border-[#291a10]/10 bg-[#f8f3ea] p-6 shadow-sm">
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-full bg-[#291a10] text-[#e8d5b5]"><Ruler size={18} /></span>
          <div><h2 className="font-serif text-2xl">Find My Recommended Size</h2>
          <p className="text-[13px] text-[#7d6a58]">Measure your foot length from heel to the longest toe. Enter it below to discover your size recommendation.</p></div>
        </div>
        <div className="mt-6 grid items-end gap-4 md:grid-cols-[1fr_auto_auto]">
          <div><label className="label">Foot Length</label>
            <div className="flex gap-2">
              <input value={value} onChange={(e) => setValue(e.target.value)} inputMode="decimal" className="input" />
              <span className="flex overflow-hidden rounded border border-[#291a10]/25 text-sm font-bold">
                <button onClick={() => setUnit("cm")} className={`px-3 ${unit === "cm" ? "bg-[#291a10] text-white" : "bg-[#fdfaf4]"}`}>cm</button>
                <button onClick={() => setUnit("inch")} className={`px-3 ${unit === "inch" ? "bg-[#291a10] text-white" : "bg-[#fdfaf4]"}`}>inch</button>
              </span>
            </div>
          </div>
          <span className="btn-dark px-6 py-3 text-center text-[12px] uppercase">Calculate<br />Recommendation</span>
          {result && (
            <div className="rounded-md border border-[#b08a4f]/40 bg-[#f1e8d8] px-5 py-3">
              <p className="text-[10px] font-bold tracking-[.16em] text-[#a97c46]">RECOMMENDED SIZE</p>
              <p className="font-serif text-2xl">BD / EU {result.bd} <span className="float-right text-sm text-[#a97c46]">UK {result.uk}<br />{result.range}</span></p>
            </div>
          )}
        </div>
      </div>
      <div className="mt-6 rounded-lg border border-[#291a10]/10 bg-[#f8f3ea] p-6 shadow-sm">
        <h2 className="font-serif text-2xl">Standard Size Conversion Chart</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead><tr className="border-b border-[#291a10]/15 text-[11px] uppercase tracking-wider text-[#7d6a58]">
              <th className="py-2">BD Size</th><th>UK Size</th><th>EU Size</th><th>Foot Length (Approx) (cm)</th><th>Foot Length (Approx) (inches)</th></tr></thead>
            <tbody>{sizeChart.map((r) => (
              <tr key={r.bd} className={`border-b border-[#291a10]/5 ${result?.bd === r.bd ? "bg-[#f1e8d8] font-bold" : ""}`}>
                <td className="py-2.5">{r.bd}</td><td>{r.uk}</td><td>{r.eu}</td><td>{r.cm}</td><td>{r.inch}</td></tr>
            ))}</tbody>
          </table>
        </div>
      </div>
      <div className="mt-6 grid gap-4 md:grid-cols-3">
        {[
          ["1. Stand on paper", "Place a sheet of paper on a hard floor and stand on it with full weight, wearing socks."],
          ["2. Mark heel to toe", "Mark the back of your heel and the tip of your longest toe, then measure the distance."],
          ["3. Measure both feet", "Feet differ slightly — use the larger measurement. Between sizes? Take the larger size."],
        ].map(([t, d]) => (
          <article key={t} className="rounded-lg border border-[#291a10]/10 bg-[#f8f3ea] p-5"><h3 className="font-serif text-lg">{t}</h3><p className="mt-2 text-sm text-[#7d6a58]">{d}</p></article>
        ))}
      </div>
    </section>
  );
}
