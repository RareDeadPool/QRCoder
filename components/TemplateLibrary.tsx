"use client";

import React, { useState, useEffect, useMemo, useRef } from "react";
import { 
  Search, 
  Heart, 
  Sparkles, 
  SlidersHorizontal, 
  ArrowRight, 
  Eye, 
  Check, 
  Clock, 
  Flame, 
  X,
  Layers,
  ChevronRight
} from "lucide-react";
import { QRTemplate, QRCategory } from "@/types/qr-template";
import { QR_CATEGORIES, QR_TEMPLATES } from "@/lib/templates-data";
import { renderQRToCanvas } from "@/lib/qr-renderer";

interface TemplateLibraryProps {
  onSelectTemplate: (template: QRTemplate) => void;
  activeTemplateId?: string;
  sampleUrl?: string;
}

// Mini template preview card canvas
const MiniTemplateCard: React.FC<{
  template: QRTemplate;
  sampleUrl: string;
  isFavorite: boolean;
  onToggleFavorite: (id: string) => void;
  onSelect: () => void;
  onPreview: () => void;
  isSelected?: boolean;
}> = ({
  template,
  sampleUrl,
  isFavorite,
  onToggleFavorite,
  onSelect,
  onPreview,
  isSelected,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (canvasRef.current) {
      renderQRToCanvas(canvasRef.current, sampleUrl || "https://qrcoder.io", template, {
        width: 320,
      });
    }
  }, [template, sampleUrl]);

  return (
    <div
      className={`group relative rounded-2xl p-4 flex flex-col justify-between transition-all duration-300 border ${
        isSelected
          ? "bg-purple-950/30 border-purple-500 shadow-lg shadow-purple-500/20 ring-2 ring-purple-500/50"
          : "bg-[#10121A]/80 hover:bg-[#151824] border-white/[0.08] hover:border-purple-500/40 hover:shadow-xl hover:shadow-purple-950/30 hover:-translate-y-1"
      }`}
    >
      {/* Top badges */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <span className="text-[11px] font-semibold text-slate-400 bg-white/[0.04] px-2.5 py-0.5 rounded-full border border-white/[0.06] truncate">
          {template.category}
        </span>
        <div className="flex items-center gap-1.5">
          {template.isPopular && (
            <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-amber-300 bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded-full">
              <Flame className="w-2.5 h-2.5" /> Popular
            </span>
          )}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite(template.id);
            }}
            className={`p-1.5 rounded-full transition-colors ${
              isFavorite
                ? "text-rose-400 bg-rose-500/10"
                : "text-slate-500 hover:text-rose-400 hover:bg-white/[0.05]"
            }`}
            title={isFavorite ? "Remove from favorites" : "Add to favorites"}
            aria-label="Favorite template"
          >
            <Heart className={`w-4 h-4 ${isFavorite ? "fill-rose-400" : ""}`} />
          </button>
        </div>
      </div>

      {/* QR Canvas Preview Frame */}
      <div
        onClick={onPreview}
        className="relative aspect-square w-full rounded-xl bg-[#090A0F] p-3 flex items-center justify-center cursor-pointer overflow-hidden group-hover:scale-[1.02] transition-transform duration-300"
      >
        <canvas
          ref={canvasRef}
          className="w-full h-full object-contain rounded-lg shadow-md"
        />

        {/* Hover overlay with Quick Preview button */}
        <div className="absolute inset-0 bg-black/60 backdrop-blur-[2px] opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center gap-2 p-2">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onPreview();
            }}
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-white bg-white/20 hover:bg-white/30 backdrop-blur-md transition-all"
          >
            <Eye className="w-3.5 h-3.5" /> Preview
          </button>
        </div>
      </div>

      {/* Footer Info & Actions */}
      <div className="mt-3.5 pt-2 flex flex-col gap-2">
        <div>
          <h4 className="text-sm font-bold text-slate-100 truncate group-hover:text-purple-300 transition-colors">
            {template.name}
          </h4>
          <p className="text-[11px] text-slate-400 line-clamp-1">
            {template.description}
          </p>
        </div>

        <button
          type="button"
          onClick={onSelect}
          className={`w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-semibold transition-all ${
            isSelected
              ? "bg-purple-600 text-white shadow-md shadow-purple-600/30"
              : "bg-white/[0.05] hover:bg-purple-600 text-slate-200 hover:text-white border border-white/[0.08] hover:border-transparent"
          }`}
        >
          {isSelected ? (
            <>
              <Check className="w-3.5 h-3.5" /> Selected
            </>
          ) : (
            <>
              <span>Use Template</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </>
          )}
        </button>
      </div>
    </div>
  );
};

export const TemplateLibrary: React.FC<TemplateLibraryProps> = ({
  onSelectTemplate,
  activeTemplateId,
  sampleUrl = "https://qrcoder.io",
}) => {
  const [selectedCategory, setSelectedCategory] = useState<QRCategory>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<"featured" | "name" | "popular">("featured");
  const [favorites, setFavorites] = useState<string[]>([]);
  const [recentlyUsed, setRecentlyUsed] = useState<string[]>([]);
  const [previewModalTemplate, setPreviewModalTemplate] = useState<QRTemplate | null>(null);
  const [showOnlyFavorites, setShowOnlyFavorites] = useState(false);

  // Load favorites & recently used from localStorage
  useEffect(() => {
    try {
      const savedFavs = localStorage.getItem("qrcoder_favorites");
      if (savedFavs) setFavorites(JSON.parse(savedFavs));

      const savedRecent = localStorage.getItem("qrcoder_recently_used");
      if (savedRecent) setRecentlyUsed(JSON.parse(savedRecent));
    } catch {
      // safe fallback
    }
  }, []);

  // Toggle Favorite
  const handleToggleFavorite = (id: string) => {
    setFavorites((prev) => {
      const updated = prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id];
      try {
        localStorage.setItem("qrcoder_favorites", JSON.stringify(updated));
      } catch {
        // safe fallback
      }
      return updated;
    });
  };

  // Select Template & Record Recently Used
  const handleSelect = (template: QRTemplate) => {
    setRecentlyUsed((prev) => {
      const updated = [template.id, ...prev.filter((id) => id !== template.id)].slice(0, 8);
      try {
        localStorage.setItem("qrcoder_recently_used", JSON.stringify(updated));
      } catch {
        // safe fallback
      }
      return updated;
    });

    onSelectTemplate(template);

    // Scroll smoothly to generator / studio if needed
    const studioElement = document.getElementById("generator") || document.getElementById("studio");
    if (studioElement) {
      studioElement.scrollIntoView({ behavior: "smooth" });
    }
  };

  // Filtered & Sorted templates
  const filteredTemplates = useMemo(() => {
    return QR_TEMPLATES.filter((tpl) => {
      // Favorites filter
      if (showOnlyFavorites && !favorites.includes(tpl.id)) {
        return false;
      }

      // Category filter
      if (selectedCategory !== "All" && tpl.category !== selectedCategory) {
        return false;
      }

      // Search query
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchesName = tpl.name.toLowerCase().includes(query);
        const matchesCat = tpl.category.toLowerCase().includes(query);
        const matchesTags = tpl.tags.some((tag) => tag.toLowerCase().includes(query));
        const matchesDesc = tpl.description.toLowerCase().includes(query);
        if (!matchesName && !matchesCat && !matchesTags && !matchesDesc) {
          return false;
        }
      }

      return true;
    }).sort((a, b) => {
      if (sortBy === "name") return a.name.localeCompare(b.name);
      if (sortBy === "popular") return (b.isPopular ? 1 : 0) - (a.isPopular ? 1 : 0);
      return 0; // featured default order
    });
  }, [selectedCategory, searchQuery, sortBy, showOnlyFavorites, favorites]);

  // Recently used templates objects
  const recentTemplateItems = useMemo(() => {
    return recentlyUsed
      .map((id) => QR_TEMPLATES.find((t) => t.id === id))
      .filter((t): t is QRTemplate => !!t);
  }, [recentlyUsed]);

  return (
    <section id="templates" className="py-16 px-4 max-w-7xl mx-auto w-full">
      {/* Section Header */}
      <div className="text-center max-w-3xl mx-auto mb-10 space-y-3">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-300 text-xs font-semibold uppercase tracking-wider">
          <Sparkles className="w-3.5 h-3.5" />
          <span>100+ Curated Designer Styles</span>
        </div>
        <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-white">
          QR Templates
        </h2>
        <p className="text-base sm:text-lg text-slate-400">
          Start with a design. Customize it your way.
        </p>
      </div>

      {/* Recently Used Row (if available) */}
      {recentTemplateItems.length > 0 && !showOnlyFavorites && selectedCategory === "All" && !searchQuery && (
        <div className="mb-10 p-5 rounded-2xl bg-white/[0.02] border border-white/[0.06]">
          <div className="flex items-center gap-2 mb-3 text-xs font-semibold text-slate-300 uppercase tracking-wider">
            <Clock className="w-3.5 h-3.5 text-purple-400" />
            <span>Recently Used</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-3">
            {recentTemplateItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item)}
                className={`p-2.5 rounded-xl border text-left flex flex-col items-center gap-1.5 transition-all ${
                  activeTemplateId === item.id
                    ? "bg-purple-600/20 border-purple-500 text-white"
                    : "bg-white/[0.02] border-white/[0.06] hover:border-purple-500/40 text-slate-300 hover:text-white"
                }`}
              >
                <div
                  className="w-7 h-7 rounded-lg border border-white/20 flex items-center justify-center font-bold text-xs"
                  style={{ backgroundColor: item.foregroundColor, color: item.backgroundColor }}
                >
                  QR
                </div>
                <span className="text-[11px] font-medium truncate w-full text-center">
                  {item.name}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Search, Filter & Controls Bar */}
      <div className="space-y-4 mb-8">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
          
          {/* Search Input */}
          <div className="relative flex-1 max-w-md">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <Search className="w-4 h-4" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search templates (e.g. Modern, Gold, Neon, Restaurant)..."
              className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-[#10121A] border border-white/[0.08] text-sm text-slate-100 placeholder-slate-500 outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Right Toolbar (Favorites Toggle & Sort) */}
          <div className="flex items-center gap-2.5 flex-wrap">
            {/* My Favorites Toggle */}
            <button
              type="button"
              onClick={() => setShowOnlyFavorites(!showOnlyFavorites)}
              className={`flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold border transition-all ${
                showOnlyFavorites
                  ? "bg-rose-500/20 border-rose-500/60 text-rose-300"
                  : "bg-[#10121A] border-white/[0.08] text-slate-300 hover:text-white hover:border-white/[0.15]"
              }`}
            >
              <Heart className={`w-3.5 h-3.5 ${showOnlyFavorites ? "fill-rose-400 text-rose-400" : ""}`} />
              <span>My Favorites ({favorites.length})</span>
            </button>

            {/* Sort Dropdown */}
            <div className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#10121A] border border-white/[0.08] text-xs text-slate-300">
              <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="bg-transparent text-slate-200 outline-none cursor-pointer"
              >
                <option value="featured" className="bg-[#10121A] text-slate-200">
                  Featured
                </option>
                <option value="popular" className="bg-[#10121A] text-slate-200">
                  Most Popular
                </option>
                <option value="name" className="bg-[#10121A] text-slate-200">
                  Name (A-Z)
                </option>
              </select>
            </div>
          </div>
        </div>

        {/* Categories Horizontal Scrolling Pill Bar (20 categories) */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 pt-1 no-scrollbar">
          {QR_CATEGORIES.map((cat) => {
            const count =
              cat.id === "All"
                ? QR_TEMPLATES.length
                : QR_TEMPLATES.filter((t) => t.category === cat.id).length;

            const isSelected = selectedCategory === cat.id && !showOnlyFavorites;

            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setSelectedCategory(cat.id);
                  setShowOnlyFavorites(false);
                }}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                  isSelected
                    ? "bg-purple-600 text-white shadow-md shadow-purple-600/30 scale-105"
                    : "bg-white/[0.04] hover:bg-white/[0.08] text-slate-400 hover:text-white border border-white/[0.06]"
                }`}
              >
                <span>{cat.icon}</span>
                <span>{cat.label}</span>
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                  isSelected ? "bg-white/20 text-white" : "bg-white/[0.06] text-slate-400"
                }`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Template Grid */}
      {filteredTemplates.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {filteredTemplates.map((template) => (
            <MiniTemplateCard
              key={template.id}
              template={template}
              sampleUrl={sampleUrl}
              isFavorite={favorites.includes(template.id)}
              onToggleFavorite={handleToggleFavorite}
              onSelect={() => handleSelect(template)}
              onPreview={() => setPreviewModalTemplate(template)}
              isSelected={activeTemplateId === template.id}
            />
          ))}
        </div>
      ) : (
        /* Empty State */
        <div className="p-12 rounded-3xl bg-white/[0.02] border border-white/[0.06] text-center max-w-md mx-auto space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center mx-auto text-purple-400">
            <Search className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-white">No templates found</h3>
          <p className="text-xs text-slate-400">
            We couldn't find any templates matching your filters. Try clearing your search or switching categories.
          </p>
          <button
            onClick={() => {
              setSearchQuery("");
              setSelectedCategory("All");
              setShowOnlyFavorites(false);
            }}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-purple-600 hover:bg-purple-500 transition-colors"
          >
            Reset Filters
          </button>
        </div>
      )}

      {/* Quick Inspect Preview Modal */}
      {previewModalTemplate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className="relative w-full max-w-lg rounded-3xl bg-[#0E1017] border border-white/[0.12] p-6 shadow-2xl text-slate-100">
            <div className="flex items-center justify-between pb-4 border-b border-white/[0.08]">
              <div>
                <span className="text-[11px] font-semibold text-purple-400 bg-purple-500/10 px-2.5 py-0.5 rounded-full border border-purple-500/20">
                  {previewModalTemplate.category}
                </span>
                <h3 className="text-lg font-bold text-white mt-1">
                  {previewModalTemplate.name}
                </h3>
              </div>
              <button
                onClick={() => setPreviewModalTemplate(null)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-white/[0.08]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="my-6 flex flex-col items-center justify-center p-4 bg-black/40 rounded-2xl border border-white/[0.06]">
              <div className="w-56 h-56 rounded-2xl overflow-hidden shadow-2xl p-2 bg-white/5">
                <canvas
                  ref={(canvas) => {
                    if (canvas && previewModalTemplate) {
                      renderQRToCanvas(canvas, sampleUrl, previewModalTemplate, { width: 512 });
                    }
                  }}
                  className="w-full h-full object-contain rounded-xl"
                />
              </div>
            </div>

            <p className="text-xs text-slate-400 mb-6 text-center">
              {previewModalTemplate.description}
            </p>

            <div className="flex items-center justify-end gap-3">
              <button
                onClick={() => setPreviewModalTemplate(null)}
                className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-300 hover:text-white bg-white/[0.05] border border-white/[0.08]"
              >
                Close
              </button>
              <button
                onClick={() => {
                  handleSelect(previewModalTemplate);
                  setPreviewModalTemplate(null);
                }}
                className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-semibold text-white glow-button"
              >
                <span>Use This Template</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
