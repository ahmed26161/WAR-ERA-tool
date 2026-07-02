import React, { useState, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Globe,
  Sword,
  Calendar,
  Sparkles,
  Download,
  Plus,
  Trash2,
  RefreshCw,
  FileText,
  AlertCircle,
  HelpCircle,
  TrendingUp,
  Award,
  Users
} from "lucide-react";
import { CountryData, MUData } from "./types";
import { generateWordReport, parseDamage, formatDamage } from "./reportGenerator";

// Initial mock data mirroring the user's uploaded image exactly
const initialCountries: CountryData[] = [
  {
    id: "1",
    name: "Egypt",
    nameAr: "مصر",
    dailyDamage: "M109.99",
    topDailyDamage: "M109.99",
    pilledPlayers: 186,
    warPlayers: 269,
  },
  {
    id: "2",
    name: "Benin",
    nameAr: "بنين",
    dailyDamage: "M2.94",
    topDailyDamage: "m29.28",
    pilledPlayers: 5,
    warPlayers: 9,
  },
];

const initialMUs: MUData[] = [
  {
    id: "1",
    name: "EGY Asqlan Army",
    dailyDamage: "M16.4",
    topDailyDamage: "M37.90",
    pilledPlayers: 22,
    warPlayers: 24,
  },
  {
    id: "2",
    name: "EGY Black Flags",
    dailyDamage: "M16.3",
    topDailyDamage: "M24.29",
    pilledPlayers: 23,
    warPlayers: 24,
  },
  {
    id: "3",
    name: "EGY Strike",
    dailyDamage: "M14.2",
    topDailyDamage: "M23.15",
    pilledPlayers: 19,
    warPlayers: 23,
  },
  {
    id: "4",
    name: "The Islamic Caliphat",
    dailyDamage: "M10.9",
    topDailyDamage: "M17.42",
    pilledPlayers: 15,
    warPlayers: 18,
  },
  {
    id: "5",
    name: "Sheikhdom",
    dailyDamage: "M8.4",
    topDailyDamage: "M19.30",
    pilledPlayers: 13,
    warPlayers: 17,
  },
  {
    id: "6",
    name: "EGY SAKA Forces",
    dailyDamage: "M7.7",
    topDailyDamage: "M17.37",
    pilledPlayers: 15,
    warPlayers: 21,
  },
];

export default function App() {
  const [countries, setCountries] = useState<CountryData[]>(initialCountries);
  const [mus, setMus] = useState<MUData[]>(initialMUs);
  const [reportDate, setReportDate] = useState<string>(
    new Date().toISOString().split("T")[0]
  );

  // Form input states
  const [countryForm, setCountryForm] = useState({
    name: "",
    nameAr: "",
    dailyDamage: "",
    topDailyDamage: "",
    pilledPlayers: 0,
    warPlayers: 0,
  });

  const [muForm, setMuForm] = useState({
    name: "",
    dailyDamage: "",
    topDailyDamage: "",
    pilledPlayers: 0,
    warPlayers: 0,
  });

  // UI Active tabs & states
  const [activeTab, setActiveTab] = useState<"countries" | "mus" | "options">("countries");
  const [aiAnalysis, setAiAnalysis] = useState<string>("");
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>("");
  const [previewZoom, setPreviewZoom] = useState<number>(100);

  // Calculated totals for Combined Overview
  const combinedStats = useMemo(() => {
    let totalDamageVal = 0;
    let totalPilled = 0;
    let totalWar = 0;

    countries.forEach((c) => {
      totalDamageVal += parseDamage(c.dailyDamage);
      totalPilled += Number(c.pilledPlayers) || 0;
      totalWar += Number(c.warPlayers) || 0;
    });

    return {
      formattedDamage: formatDamage(totalDamageVal),
      pilled: totalPilled,
      war: totalWar,
      ratio: totalWar > 0 ? ((totalPilled / totalWar) * 100).toFixed(1) : "0",
    };
  }, [countries]);

  // Handle adding a country
  const handleAddCountry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!countryForm.name.trim()) {
      setErrorMsg("الرجاء كتابة اسم الدولة بالإنجليزية");
      return;
    }
    const newCountry: CountryData = {
      id: Date.now().toString(),
      name: countryForm.name.trim(),
      nameAr: countryForm.nameAr.trim() || countryForm.name.trim(),
      dailyDamage: countryForm.dailyDamage.trim() || "M0.00",
      topDailyDamage: countryForm.topDailyDamage.trim() || "M0.00",
      pilledPlayers: Number(countryForm.pilledPlayers) || 0,
      warPlayers: Number(countryForm.warPlayers) || 0,
    };

    setCountries([...countries, newCountry]);
    setCountryForm({
      name: "",
      nameAr: "",
      dailyDamage: "",
      topDailyDamage: "",
      pilledPlayers: 0,
      warPlayers: 0,
    });
    setErrorMsg("");
  };

  // Handle deleting a country
  const handleDeleteCountry = (id: string) => {
    setCountries(countries.filter((c) => c.id !== id));
  };

  // Handle adding an MU
  const handleAddMU = (e: React.FormEvent) => {
    e.preventDefault();
    if (!muForm.name.trim()) {
      setErrorMsg("الرجاء كتابة اسم الوحدة العسكرية");
      return;
    }
    const newMU: MUData = {
      id: Date.now().toString(),
      name: muForm.name.trim(),
      dailyDamage: muForm.dailyDamage.trim() || "M0.0",
      topDailyDamage: muForm.topDailyDamage.trim() || "M0.0",
      pilledPlayers: Number(muForm.pilledPlayers) || 0,
      warPlayers: Number(muForm.warPlayers) || 0,
    };

    setMus([...mus, newMU]);
    setMuForm({
      name: "",
      dailyDamage: "",
      topDailyDamage: "",
      pilledPlayers: 0,
      warPlayers: 0,
    });
    setErrorMsg("");
  };

  // Handle deleting an MU
  const handleDeleteMU = (id: string) => {
    setMus(mus.filter((m) => m.id !== id));
  };

  // Sort MUs strongest to weakest based on parsed daily damage
  const sortMUsByStrength = () => {
    const sorted = [...mus].sort((a, b) => {
      return parseDamage(b.dailyDamage) - parseDamage(a.dailyDamage);
    });
    setMus(sorted);
  };

  // Trigger Gemini AI Performance Analysis
  const runAIAnalysis = async () => {
    setIsAnalyzing(true);
    setAiAnalysis("");
    setErrorMsg("");
    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ countries, mus }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "فشل تحليل البيانات من الخادم");
      }
      setAiAnalysis(data.analysis);
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "حدث خطأ غير متوقع أثناء تشغيل الذكاء الاصطناعي.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Trigger Word Report generation & download
  const downloadDocx = async () => {
    try {
      const blob = await generateWordReport(countries, mus, reportDate);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `War_Era_Daily_Report_${reportDate}.docx`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error(err);
      alert("حدث خطأ أثناء تحميل ملف الوورد.");
    }
  };

  return (
    <div className="min-h-screen bg-[#0f1115] text-[#e0e0e0] font-sans p-4 md:p-6 flex flex-col" id="app-root">
      {/* Top Banner / Navigation */}
      <header className="flex flex-col sm:flex-row justify-between items-center mb-6 border-b border-[#2d3139] pb-4 gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-[#e63946] flex items-center justify-center rounded-sm font-bold text-white text-xl tracking-tighter">
            WE
          </div>
          <div>
            <h1 className="text-2xl font-black tracking-tighter uppercase leading-none text-white flex items-center gap-2">
              War Era <span className="text-[10px] bg-[#e63946]/10 text-[#e63946] font-mono px-2 py-0.5 rounded border border-[#e63946]/20">حرب العصور</span>
            </h1>
            <p className="text-[10px] uppercase tracking-widest text-[#6c757d] font-mono">Tactical Intelligence Operations</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto justify-end">
          <div className="bg-[#1c1f26] border border-[#2d3139] px-3 py-1.5 rounded flex items-center gap-2">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-xs font-mono text-green-400">SYSTEM ONLINE</span>
          </div>
          <div className="flex items-center gap-2 bg-[#1c1f26] border border-[#2d3139] px-3 py-1.5 rounded text-xs">
            <Calendar className="h-3.5 w-3.5 text-[#e63946]" />
            <input
              type="date"
              value={reportDate}
              onChange={(e) => setReportDate(e.target.value)}
              className="bg-transparent border-none text-[#e0e0e0] focus:outline-none font-mono"
            />
          </div>
          <button
            onClick={downloadDocx}
            className="bg-white hover:bg-[#e0e0e0] text-black px-5 py-2 rounded text-xs font-bold uppercase tracking-wider cursor-pointer shadow-md transition-all active:scale-95 duration-150 flex items-center gap-2"
            id="download-btn"
          >
            <Download className="h-4 w-4" />
            Word Report (.docx)
          </button>
        </div>
      </header>

      {/* Main Content Workspace */}
      <main className="max-w-7xl mx-auto p-4 grid grid-cols-1 lg:grid-cols-12 gap-6 pb-20">
        
        {/* Error Notifications */}
        {errorMsg && (
          <div className="col-span-12 bg-red-950/40 border border-red-500/50 text-red-200 px-4 py-3 rounded-xl flex items-center gap-3 text-sm animate-pulse">
            <AlertCircle className="h-5 w-5 text-red-400 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* LEFT COLUMN: Controls & Input Forms (Lg: 5/12 cols) */}
        <section className="col-span-12 lg:col-span-5 flex flex-col gap-6" id="inputs-panel">
          
          {/* Section Selector Tabs */}
          <div className="bg-[#1c1f26] p-1 rounded border border-[#2d3139] flex gap-1">
            <button
              onClick={() => setActiveTab("countries")}
              className={`flex-1 py-2.5 px-3 rounded text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer transition-all duration-150 ${
                activeTab === "countries"
                  ? "bg-[#e63946] text-white shadow"
                  : "text-[#6c757d] hover:text-[#e0e0e0] hover:bg-[#16191e]"
              }`}
            >
              <Globe className="h-3.5 w-3.5" />
              الدول (Countries)
            </button>
            <button
              onClick={() => setActiveTab("mus")}
              className={`flex-1 py-2.5 px-3 rounded text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer transition-all duration-150 ${
                activeTab === "mus"
                  ? "bg-[#e63946] text-white shadow"
                  : "text-[#6c757d] hover:text-[#e0e0e0] hover:bg-[#16191e]"
              }`}
            >
              <Sword className="h-3.5 w-3.5" />
              الوحدات (MUs)
            </button>
            <button
              onClick={() => setActiveTab("options")}
              className={`flex-1 py-2.5 px-3 rounded text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer transition-all duration-150 ${
                activeTab === "options"
                  ? "bg-[#e63946] text-white shadow"
                  : "text-[#6c757d] hover:text-[#e0e0e0] hover:bg-[#16191e]"
              }`}
            >
              <Users className="h-3.5 w-3.5" />
              الخلاصة
            </button>
          </div>

          {/* Tab 1: Countries Inputs */}
          {activeTab === "countries" && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-[#16191e] p-5 rounded-lg border border-[#2d3139] flex flex-col gap-5"
            >
              <div className="border-b border-[#2d3139] pb-3">
                <h2 className="text-xs font-bold uppercase tracking-widest text-[#a8b2bd] flex items-center gap-2">
                  <Globe className="h-4 w-4 text-[#e63946]" />
                  إضافة وإدارة الدول
                </h2>
                <p className="text-[10px] uppercase font-mono text-[#6c757d] mt-1">Country Metrics & War Readiness Data</p>
              </div>

              <form onSubmit={handleAddCountry} className="grid grid-cols-2 gap-4">
                <div className="col-span-1">
                  <label className="block text-[11px] font-mono text-[#6c757d] mb-1.5 uppercase">اسم الدولة بالإنجليزية</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Egypt"
                    value={countryForm.name}
                    onChange={(e) => setCountryForm({ ...countryForm, name: e.target.value })}
                    className="w-full bg-[#0f1115] border border-[#2d3139] rounded px-3 py-2 text-xs focus:outline-none focus:border-[#e63946] text-white"
                  />
                </div>
                <div className="col-span-1">
                  <label className="block text-[11px] font-mono text-[#6c757d] mb-1.5 uppercase">اسم الدولة بالعربية</label>
                  <input
                    type="text"
                    placeholder="مثال: مصر"
                    value={countryForm.nameAr}
                    onChange={(e) => setCountryForm({ ...countryForm, nameAr: e.target.value })}
                    className="w-full bg-[#0f1115] border border-[#2d3139] rounded px-3 py-2 text-xs text-right focus:outline-none focus:border-[#e63946] text-white"
                  />
                </div>
                <div className="col-span-1">
                  <label className="block text-[11px] font-mono text-[#6c757d] mb-1.5 uppercase">الدمج اليومي الحالي</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. M109.99"
                    value={countryForm.dailyDamage}
                    onChange={(e) => setCountryForm({ ...countryForm, dailyDamage: e.target.value })}
                    className="w-full bg-[#0f1115] border border-[#2d3139] rounded px-3 py-2 text-xs focus:outline-none focus:border-[#e63946] text-white"
                  />
                </div>
                <div className="col-span-1">
                  <label className="block text-[11px] font-mono text-[#6c757d] mb-1.5 uppercase">أعلى دمج تم الوصول له</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. M109.99"
                    value={countryForm.topDailyDamage}
                    onChange={(e) => setCountryForm({ ...countryForm, topDailyDamage: e.target.value })}
                    className="w-full bg-[#0f1115] border border-[#2d3139] rounded px-3 py-2 text-xs focus:outline-none focus:border-[#e63946] text-white"
                  />
                </div>
                <div className="col-span-1">
                  <label className="block text-[11px] font-mono text-[#6c757d] mb-1.5 uppercase">لاعبين أخذوا حبوب</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={countryForm.pilledPlayers}
                    onChange={(e) => setCountryForm({ ...countryForm, pilledPlayers: parseInt(e.target.value) || 0 })}
                    className="w-full bg-[#0f1115] border border-[#2d3139] rounded px-3 py-2 text-xs focus:outline-none focus:border-[#e63946] text-white"
                  />
                </div>
                <div className="col-span-1">
                  <label className="block text-[11px] font-mono text-[#6c757d] mb-1.5 uppercase">إجمالي اللاعبين في الحرب</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={countryForm.warPlayers}
                    onChange={(e) => setCountryForm({ ...countryForm, warPlayers: parseInt(e.target.value) || 1 })}
                    className="w-full bg-[#0f1115] border border-[#2d3139] rounded px-3 py-2 text-xs focus:outline-none focus:border-[#e63946] text-white"
                  />
                </div>
                <button
                  type="submit"
                  className="col-span-2 bg-[#e63946] hover:bg-[#f24e5a] text-white text-xs font-bold py-2.5 rounded uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer shadow transition-all duration-150"
                >
                  <Plus className="h-4 w-4" />
                  إضافة الدولة للتقرير
                </button>
              </form>

              {/* Country List table inside config */}
              <div className="mt-4 border-t border-[#2d3139] pt-4">
                <h3 className="text-xs font-bold uppercase tracking-widest text-[#a8b2bd] mb-3">الدول المسجلة حالياً:</h3>
                <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                  {countries.map((c) => (
                    <div key={c.id} className="bg-[#1a1e24] p-3 rounded border border-[#2d3139] border-l-4 border-[#e63946] flex justify-between items-center text-xs">
                      <div>
                        <div className="font-bold text-white flex items-center gap-2">
                          <span>{c.name} ({c.nameAr})</span>
                        </div>
                        <div className="grid grid-cols-2 gap-x-4 gap-y-1 mt-1 text-[11px] font-mono text-[#6c757d]">
                          <span>الدمج: <span className="text-white font-bold">{c.dailyDamage}</span></span>
                          <span>أعلى دمج: <span className="text-white">{c.topDailyDamage}</span></span>
                          <span className="col-span-2">الحبوب/الحرب: <span className="text-green-400 font-bold">{c.pilledPlayers}</span> / <span className="text-[#e63946] font-bold">{c.warPlayers}</span> ({c.warPlayers > 0 ? ((c.pilledPlayers / c.warPlayers) * 100).toFixed(0) : 0}%)</span>
                        </div>
                      </div>
                      <button
                        onClick={() => handleDeleteCountry(c.id)}
                        className="text-[#6c757d] hover:text-[#e63946] p-1.5 rounded hover:bg-[#0f1115]/80 transition-colors cursor-pointer"
                        title="حذف"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                  {countries.length === 0 && (
                    <div className="text-center py-6 text-[#6c757d] italic text-xs font-mono">NO ACTIVE COUNTRIES RECORDED.</div>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {/* Tab 2: Military Units Inputs */}
          {activeTab === "mus" && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-[#16191e] p-5 rounded-lg border border-[#2d3139] flex flex-col gap-5"
            >
              <div className="flex justify-between items-center border-b border-[#2d3139] pb-3">
                <div>
                  <h2 className="text-xs font-bold uppercase tracking-widest text-[#a8b2bd] flex items-center gap-2">
                    <Sword className="h-4 w-4 text-[#e63946]" />
                    الوحدات العسكرية (MU)
                  </h2>
                  <p className="text-[10px] uppercase font-mono text-[#6c757d] mt-1">Military Unit Performance Breakdown</p>
                </div>
                <button
                  onClick={sortMUsByStrength}
                  className="bg-[#1c1f26] hover:bg-[#2d3139] text-[#e0e0e0] border border-[#2d3139] px-2.5 py-1.5 rounded text-[10px] font-mono uppercase tracking-wider flex items-center gap-1 transition-all cursor-pointer"
                  title="الترتيب التلقائي بناءً على الدمج اليومي"
                >
                  <TrendingUp className="h-3.5 w-3.5" />
                  ترتيب تلقائي
                </button>
              </div>

              <form onSubmit={handleAddMU} className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-[11px] font-mono text-[#6c757d] mb-1.5 uppercase">اسم الوحدة العسكرية (MU Name)</label>
                  <input
                    type="text"
                    required
                    placeholder="مثال: EGY Asqlan Army"
                    value={muForm.name}
                    onChange={(e) => setMuForm({ ...muForm, name: e.target.value })}
                    className="w-full bg-[#0f1115] border border-[#2d3139] rounded px-3 py-2 text-xs focus:outline-none focus:border-[#e63946] text-white"
                  />
                </div>
                <div className="col-span-1">
                  <label className="block text-[11px] font-mono text-[#6c757d] mb-1.5 uppercase">الدمج اليومي</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. M16.4"
                    value={muForm.dailyDamage}
                    onChange={(e) => setMuForm({ ...muForm, dailyDamage: e.target.value })}
                    className="w-full bg-[#0f1115] border border-[#2d3139] rounded px-3 py-2 text-xs focus:outline-none focus:border-[#e63946] text-white"
                  />
                </div>
                <div className="col-span-1">
                  <label className="block text-[11px] font-mono text-[#6c757d] mb-1.5 uppercase">أعلى دمج للوحدة</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. M37.90"
                    value={muForm.topDailyDamage}
                    onChange={(e) => setMuForm({ ...muForm, topDailyDamage: e.target.value })}
                    className="w-full bg-[#0f1115] border border-[#2d3139] rounded px-3 py-2 text-xs focus:outline-none focus:border-[#e63946] text-white"
                  />
                </div>
                <div className="col-span-1">
                  <label className="block text-[11px] font-mono text-[#6c757d] mb-1.5 uppercase">لاعبين أخذوا حبوب</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={muForm.pilledPlayers}
                    onChange={(e) => setMuForm({ ...muForm, pilledPlayers: parseInt(e.target.value) || 0 })}
                    className="w-full bg-[#0f1115] border border-[#2d3139] rounded px-3 py-2 text-xs focus:outline-none focus:border-[#e63946] text-white"
                  />
                </div>
                <div className="col-span-1">
                  <label className="block text-[11px] font-mono text-[#6c757d] mb-1.5 uppercase">إجمالي اللاعبين في الحرب</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={muForm.warPlayers}
                    onChange={(e) => setMuForm({ ...muForm, warPlayers: parseInt(e.target.value) || 1 })}
                    className="w-full bg-[#0f1115] border border-[#2d3139] rounded px-3 py-2 text-xs focus:outline-none focus:border-[#e63946] text-white"
                  />
                </div>
                <button
                  type="submit"
                  className="col-span-2 bg-[#e63946] hover:bg-[#f24e5a] text-white text-xs font-bold py-2.5 rounded uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer shadow transition-all duration-150"
                >
                  <Plus className="h-4 w-4" />
                  إضافة الوحدة للتقرير
                </button>
              </form>

              <div className="mt-4 border-t border-[#2d3139] pt-4">
                <h3 className="text-xs font-bold uppercase tracking-widest text-[#a8b2bd] mb-3">الوحدات العسكرية المسجلة (من الأقوى للأضعف):</h3>
                <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                  {mus.map((m, index) => (
                    <div key={m.id} className="bg-[#1a1e24] p-3 rounded border border-[#2d3139] flex justify-between items-center text-xs">
                      <div>
                        <div className="font-bold text-white flex items-center gap-2">
                          <span className="text-[10px] bg-[#1c1f26] border border-[#2d3139] px-2 py-0.5 rounded text-[#e63946] font-mono font-bold">RANK {index + 1}</span>
                          <span>{m.name}</span>
                        </div>
                        <div className="grid grid-cols-2 gap-x-4 gap-y-1 mt-1 text-[11px] font-mono text-[#6c757d]">
                          <span>الدمج اليومي: <span className="text-white font-bold">{m.dailyDamage}</span></span>
                          <span>أعلى دمج: <span className="text-white">{m.topDailyDamage}</span></span>
                          <span className="col-span-2">الحبوب/الحرب: <span className="text-green-400 font-bold">{m.pilledPlayers}</span> / <span className="text-[#e63946] font-bold">{m.warPlayers}</span> ({m.warPlayers > 0 ? ((m.pilledPlayers / m.warPlayers) * 100).toFixed(0) : 0}%)</span>
                        </div>
                      </div>
                      <button
                        onClick={() => handleDeleteMU(m.id)}
                        className="text-[#6c757d] hover:text-[#e63946] p-1.5 rounded hover:bg-[#0f1115]/80 transition-colors cursor-pointer"
                        title="حذف"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                  {mus.length === 0 && (
                    <div className="text-center py-6 text-[#6c757d] italic text-xs font-mono">NO MILITARY UNITS RECORDED.</div>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {/* Tab 3: Options & Aggregations Summary */}
          {activeTab === "options" && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-[#16191e] p-5 rounded-lg border border-[#2d3139] flex flex-col gap-5"
            >
              <div className="border-b border-[#2d3139] pb-3">
                <h2 className="text-xs font-bold uppercase tracking-widest text-[#a8b2bd] flex items-center gap-2">
                  <Award className="h-4 w-4 text-[#e63946]" />
                  ملخص الإحصائيات التراكمية
                </h2>
                <p className="text-[10px] uppercase font-mono text-[#6c757d] mt-1">Aggregated Stats & Combat Performance</p>
              </div>

              <div className="grid grid-cols-1 gap-4">
                <div className="bg-[#1a1e24] p-4 rounded border border-[#2d3139] flex flex-col gap-1.5">
                  <span className="text-[10px] uppercase font-bold text-[#6c757d]">Aggregated Damage</span>
                  <div className="text-3xl font-mono font-bold text-white tracking-tighter">{combinedStats.formattedDamage}</div>
                  <div className="text-[10px] text-green-500 font-mono">+12% FROM PEAK AVG</div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-[#1a1e24] p-4 rounded border border-[#2d3139] flex flex-col justify-between">
                    <span className="text-[10px] uppercase font-bold text-[#6c757d]">Total War Ready</span>
                    <div className="text-3xl font-mono font-bold text-[#e63946] mt-1">{combinedStats.war}</div>
                    <div className="text-[10px] text-gray-500 font-mono">ACROSS ALL NATIONS</div>
                  </div>
                  <div className="bg-[#1a1e24] p-4 rounded border border-[#2d3139] flex flex-col justify-between">
                    <span className="text-[10px] uppercase font-bold text-[#6c757d]">Buff Active Count</span>
                    <div className="text-3xl font-mono font-bold text-green-400 mt-1">{combinedStats.pilled}</div>
                    <div className="text-[10px] text-gray-500 font-mono">TOTAL PILLS CONSUMED</div>
                  </div>
                </div>

                <div className="bg-[#1a1e24] p-4 rounded border border-[#2d3139] flex flex-col gap-2">
                  <div className="flex justify-between text-xs font-mono uppercase tracking-wider">
                    <span className="text-[#6c757d]">معدل تفعيل الحبوب العام</span>
                    <span className="text-green-400 font-bold">{combinedStats.ratio}%</span>
                  </div>
                  <div className="w-full bg-[#0f1115] h-2 rounded overflow-hidden">
                    <div
                      className="bg-green-400 h-full rounded transition-all duration-500"
                      style={{ width: `${Math.min(100, parseFloat(combinedStats.ratio))}%` }}
                    />
                  </div>
                </div>

                <div className="bg-[#1c1f26] p-3 rounded border border-[#2d3139] text-[11px] text-[#6c757d] font-mono leading-relaxed flex gap-2">
                  <HelpCircle className="h-4 w-4 text-[#6c757d] shrink-0 mt-0.5" />
                  <span>
                    SECURE METRIC PROTOCOL: Calculations auto-generated based on logged war operational intelligence records.
                  </span>
                </div>
              </div>
            </motion.div>
          )}

          {/* AI Analysis Triggers */}
          <div className="bg-[#16191e] p-5 rounded-lg border border-[#2d3139] flex flex-col gap-4">
            <div>
              <h2 className="text-xs font-bold uppercase tracking-widest text-[#a8b2bd] flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[#e63946]" />
                التحليل الاستراتيجي بالذكاء الاصطناعي
              </h2>
              <p className="text-[10px] uppercase font-mono text-[#6c757d] mt-1">AI-Powered Combat & Performance Intelligence</p>
            </div>

            <button
              onClick={runAIAnalysis}
              disabled={isAnalyzing}
              className="w-full bg-white hover:bg-[#e0e0e0] text-black font-bold text-xs py-3 rounded uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg transition-all active:scale-98 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              id="analyze-btn"
            >
              {isAnalyzing ? (
                <>
                  <RefreshCw className="h-4 w-4 animate-spin text-black" />
                  جاري جرد التقارير وتحليل الجبهات...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4 text-black" />
                  تشغيل التحليل الذكي (Gemini API)
                </>
              )}
            </button>
          </div>
        </section>

        {/* RIGHT COLUMN: Live Interactive Document Canvas (Lg: 7/12 cols) */}
        <section className="col-span-12 lg:col-span-7 flex flex-col gap-4" id="preview-panel">
          
          {/* Preview toolbar Controls */}
          <div className="bg-[#16191e] px-4 py-3 rounded border border-[#2d3139] flex justify-between items-center text-xs">
            <span className="font-bold uppercase tracking-wider text-[#a8b2bd] flex items-center gap-2">
              <FileText className="h-4 w-4 text-[#e63946]" />
              المعاينة الحية لتقرير العصور (.docx)
            </span>
            <div className="flex items-center gap-2">
              <span className="text-[#6c757d] text-[10px] uppercase font-mono">Zoom:</span>
              <button
                onClick={() => setPreviewZoom(Math.max(50, previewZoom - 10))}
                className="bg-[#1c1f26] border border-[#2d3139] px-2 py-1 rounded text-[#e0e0e0] hover:bg-[#2d3139] cursor-pointer font-bold"
              >
                -
              </button>
              <span className="font-mono text-[#e0e0e0] w-8 text-center text-[10px]">{previewZoom}%</span>
              <button
                onClick={() => setPreviewZoom(Math.min(150, previewZoom + 10))}
                className="bg-[#1c1f26] border border-[#2d3139] px-2 py-1 rounded text-[#e0e0e0] hover:bg-[#2d3139] cursor-pointer font-bold"
              >
                +
              </button>
            </div>
          </div>

          {/* Interactive Document Sheet mimicking the PDF exactly */}
          <div className="w-full overflow-x-auto rounded border border-[#2d3139] bg-[#0f1115] p-6 flex justify-center">
            <div
              style={{
                transform: `scale(${previewZoom / 100})`,
                transformOrigin: "top center",
                width: "794px", // Default letter format proportional ratio width
              }}
              className="bg-white text-slate-900 shadow-2xl transition-all duration-300 shrink-0 p-12 relative flex flex-col font-sans"
              id="report-sheet-view"
            >
              
              {/* Header section with blue bar */}
              <div className="border-b-2 border-[#113a70] pb-2 flex justify-between items-center">
                <span className="text-[11px] font-semibold text-[#113a70]">📋 Daily Report | التقرير اليومي</span>
                <span className="text-[10px] text-slate-400 font-mono">{reportDate}</span>
              </div>

              {/* COUNTRY REPORT Title */}
              <div className="text-center mt-10 mb-6">
                <h1 className="text-2xl font-black text-[#113a70] tracking-wider font-sans">COUNTRY REPORT</h1>
                <p className="text-[11px] italic text-slate-500 font-sans">Daily Performance Summary by Country</p>
              </div>

              {/* Country Table */}
              <table className="w-full border-collapse border border-[#A0ABBA] text-xs mb-8" id="countries-preview-table">
                <thead>
                  <tr className="bg-[#113a70] text-white">
                    <th className="border border-[#113a70] py-2 px-3 text-center font-bold">Country</th>
                    <th className="border border-[#113a70] py-2 px-3 text-center font-bold">Daily Damage</th>
                    <th className="border border-[#113a70] py-2 px-3 text-center font-bold">Top Daily Damage</th>
                    <th className="border border-[#113a70] py-2 px-3 text-center font-bold">Players Pilled/WAR</th>
                  </tr>
                </thead>
                <tbody>
                  {countries.map((c) => (
                    <tr key={c.id} className="hover:bg-slate-50 transition-colors">
                      <td className="border border-[#A0ABBA] py-2 px-3 text-center text-slate-800 font-medium">{c.name}</td>
                      <td className="border border-[#A0ABBA] py-2 px-3 text-center text-slate-800 font-mono font-medium">{c.dailyDamage}</td>
                      <td className="border border-[#A0ABBA] py-2 px-3 text-center text-slate-800 font-mono font-medium">{c.topDailyDamage}</td>
                      <td className="border border-[#A0ABBA] py-2 px-3 text-center text-slate-800 font-mono font-medium">{c.pilledPlayers}/{c.warPlayers}</td>
                    </tr>
                  ))}
                  {countries.length === 0 && (
                    <tr>
                      <td colSpan={4} className="border border-[#A0ABBA] py-6 text-center text-slate-400 italic">لا توجد بيانات دولة.</td>
                    </tr>
                  )}
                </tbody>
              </table>

              {/* Combined Overview Header with double line design */}
              <div className="text-center border-t border-b border-slate-300 py-1.5 my-6">
                <span className="text-xs font-bold text-[#113a70]">
                  {countries.map(c => c.name).join(" / ") || "No Country"} — Combined Overview | {countries.map(c => c.nameAr || c.name).join(" / ") || "لا توجد دول"}
                </span>
              </div>

              {/* Combined Overview Table */}
              <table className="w-full border-collapse border border-[#A0ABBA] text-xs mb-8" id="combined-preview-table">
                <thead>
                  <tr className="bg-[#113a70] text-white">
                    <th className="border border-[#113a70] py-2 px-3 text-center font-bold w-1/2">Total Daily Damage</th>
                    <th className="border border-[#113a70] py-2 px-3 text-center font-bold w-1/2">Players Pilled/WAR</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="border border-[#A0ABBA] py-3 px-3 text-center text-slate-800 font-mono font-black text-sm">{combinedStats.formattedDamage}</td>
                    <td className="border border-[#A0ABBA] py-3 px-3 text-center text-slate-800 font-mono font-black text-sm">{combinedStats.pilled}/{combinedStats.war}</td>
                  </tr>
                </tbody>
              </table>

              {/* MU REPORT Title */}
              <div className="text-center mt-6 mb-6">
                <h1 className="text-2xl font-black text-[#113a70] tracking-wider">MU REPORT</h1>
                <p className="text-[11px] italic text-slate-500">Military Unit Performance Breakdown</p>
              </div>

              {/* MU Table */}
              <table className="w-full border-collapse border border-[#A0ABBA] text-xs mb-10" id="mus-preview-table">
                <thead>
                  <tr className="bg-[#113a70] text-white">
                    <th className="border border-[#113a70] py-2 px-3 text-center font-bold w-1/4">MU Name</th>
                    <th className="border border-[#113a70] py-2 px-3 text-center font-bold w-1/4">Daily Damage</th>
                    <th className="border border-[#113a70] py-2 px-3 text-center font-bold w-1/4">Top Daily Damage</th>
                    <th className="border border-[#113a70] py-2 px-3 text-center font-bold w-1/4">Players Pilled/WAR</th>
                  </tr>
                </thead>
                <tbody>
                  {mus.map((m) => (
                    <tr key={m.id} className="hover:bg-slate-50 transition-colors">
                      <td className="border border-[#A0ABBA] py-2 px-3 text-center text-slate-800 font-medium">{m.name}</td>
                      <td className="border border-[#A0ABBA] py-2 px-3 text-center text-slate-800 font-mono font-medium">{m.dailyDamage}</td>
                      <td className="border border-[#A0ABBA] py-2 px-3 text-center text-slate-800 font-mono font-medium">{m.topDailyDamage}</td>
                      <td className="border border-[#A0ABBA] py-2 px-3 text-center text-slate-800 font-mono font-medium">{m.pilledPlayers}/{m.warPlayers}</td>
                    </tr>
                  ))}
                  {mus.length === 0 && (
                    <tr>
                      <td colSpan={4} className="border border-[#A0ABBA] py-6 text-center text-slate-400 italic">لا توجد بيانات وحدات عسكرية.</td>
                    </tr>
                  )}
                </tbody>
              </table>

              {/* Confidential Footer mimicking bottom perfectly */}
              <div className="border-t border-slate-300 pt-3 mt-auto flex justify-center text-[10px] text-slate-400">
                <span>Confidential • Page 1 of 1</span>
              </div>
            </div>
          </div>

          {/* Hidden spacer to offset zoomed element in flow */}
          <div style={{ height: `${(previewZoom / 100 - 1) * 850}px` }} className="hidden lg:block pointer-events-none" />

          {/* AI Brief Response Display */}
          <AnimatePresence>
            {aiAnalysis && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-[#16191e] rounded border border-[#2d3139] shadow-2xl overflow-hidden mt-4"
                id="ai-analysis-brief"
              >
                <div className="bg-[#1c1f26] border-b border-[#2d3139] px-5 py-4 flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-[#e63946]" />
                    <span className="text-xs font-bold uppercase tracking-widest text-[#a8b2bd]">التقرير والتحليل الاستراتيجي للاستخبارات العسكرية</span>
                  </div>
                  <button
                    onClick={() => setAiAnalysis("")}
                    className="text-[#6c757d] hover:text-white text-[10px] uppercase font-mono px-2 py-1 rounded bg-[#0f1115] hover:bg-[#e63946] hover:text-white cursor-pointer transition-all duration-150"
                  >
                    CLOSE BRIEFING
                  </button>
                </div>
                <div className="p-5 text-right font-sans text-[#e0e0e0] text-sm leading-relaxed whitespace-pre-wrap select-text selection:bg-[#e63946] selection:text-white" dir="rtl">
                  {aiAnalysis}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

        </section>

      </main>

      <footer className="mt-auto flex flex-col sm:flex-row justify-between items-center text-[10px] text-[#6c757d] font-mono border-t border-[#2d3139] pt-4 gap-2">
        <div>SECURE ARCHIVE: WE-DAILY-OPS-99</div>
        <div>AUTO-SYNC: {new Date().toISOString().replace('T', ' ').substring(0, 19)} UTC</div>
        <div>POWERED BY WAR ERA INTEL V3.0</div>
      </footer>
    </div>
  );
}
